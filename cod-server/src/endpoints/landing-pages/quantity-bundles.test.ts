import { describe, it, expect } from "vitest";
import { landingBuilderConfigSchema, quantityBundlesConfigSchema } from "./validation";
import {
  priceCartLines,
  settleDelivery,
  type CatalogSnapshot,
} from "../../../../cod-shared/queries/catalog-snapshot";
import {
  computeQuantityBundleTierPrice,
  matchQuantityBundleTier,
  normalizeQuantityBundlesConfig,
} from "../../../../cod-shared/landing-pages/builder";

const snapshot: CatalogSnapshot = {
  products: new Map([
    [
      "prod_1",
      {
        id: "prod_1",
        name: "Serum",
        price: 3000,
        sku: "SER-1",
        trackInventory: false,
        inventory: 100,
        status: "ACTIVE",
        visibility: true,
        showInStore: true,
        variantOptions: null,
        purchasePriceDzd: 1000,
        packagingCostDzd: 100,
      },
    ],
    [
      "prod_2",
      {
        id: "prod_2",
        name: "Cream",
        price: 2000,
        sku: "CRM-1",
        trackInventory: false,
        inventory: 100,
        status: "ACTIVE",
        visibility: true,
        showInStore: true,
        variantOptions: null,
        purchasePriceDzd: 800,
        packagingCostDzd: 50,
      },
    ],
  ]),
  variants: new Map(),
  offers: [],
};

describe("quantityBundles validation & pricing", () => {
  it("validates quantityBundlesConfigSchema and rejects invalid percent > 100 or qty < 1", () => {
    const valid = quantityBundlesConfigSchema.safeParse({
      enabled: true,
      tiers: [
        { qty: 1, label: "Single", discountType: "fixed", discountValue: 0, freeShipping: false },
        { qty: 2, label: "Duo", badge: "Popular", discountType: "percent", discountValue: 15, freeShipping: true },
        { qty: 3, discountType: "price", discountValue: 7000, freeShipping: true },
      ],
    });
    expect(valid.success).toBe(true);

    const badPct = quantityBundlesConfigSchema.safeParse({
      enabled: true,
      tiers: [{ qty: 2, discountType: "percent", discountValue: 120 }],
    });
    expect(badPct.success).toBe(false);

    const badQty = quantityBundlesConfigSchema.safeParse({
      enabled: true,
      tiers: [{ qty: 0, discountType: "fixed", discountValue: 100 }],
    });
    expect(badQty.success).toBe(false);

    const passthrough = landingBuilderConfigSchema.safeParse({
      templateId: "direct-cod",
      quantityBundles: { enabled: false, tiers: [] },
      blocks: [],
    });
    expect(passthrough.success).toBe(true);
  });

  it("computes tier prices and matches highest qualifying tier", () => {
    const cfg = normalizeQuantityBundlesConfig({
      enabled: true,
      tiers: [
        { qty: 2, discountType: "percent", discountValue: 10, freeShipping: false },
        { qty: 3, discountType: "price", discountValue: 7000, freeShipping: true },
      ],
    })!;
    expect(matchQuantityBundleTier(cfg, 1)).toBeNull();
    expect(matchQuantityBundleTier(cfg, 2)?.qty).toBe(2);
    expect(matchQuantityBundleTier(cfg, 3)?.qty).toBe(3);
    expect(computeQuantityBundleTierPrice(3000, 2, cfg.tiers[0]!)).toBe(5400);
    expect(computeQuantityBundleTierPrice(3000, 3, cfg.tiers[1]!)).toBe(7000);
  });

  it("applies bundle discount and free shipping when enabled: true, ignoring client totals", () => {
    const basket = priceCartLines(
      snapshot,
      [{ productId: "prod_1", variantId: null, variantLabel: null, productName: "Serum", quantity: 2 }],
      null,
      {
        landingBundle: {
          productId: "prod_1",
          config: {
            enabled: true,
            tiers: [
              { qty: 2, discountType: "percent", discountValue: 15, freeShipping: true },
            ],
          },
        },
      },
    );
    expect(basket.subtotal).toBe(5100);
    expect(basket.freeShippingByBundle).toBe(true);
    expect(settleDelivery(basket, 600).fee).toBe(0);
  });

  it("ignores bundle tiers when enabled: false", () => {
    const basket = priceCartLines(
      snapshot,
      [{ productId: "prod_1", variantId: null, variantLabel: null, productName: "Serum", quantity: 2 }],
      null,
      {
        landingBundle: {
          productId: "prod_1",
          config: {
            enabled: false,
            tiers: [
              { qty: 2, discountType: "percent", discountValue: 50, freeShipping: true },
            ],
          },
        },
      },
    );
    expect(basket.subtotal).toBe(6000);
    expect(basket.freeShippingByBundle).toBeUndefined();
    expect(settleDelivery(basket, 600).fee).toBe(600);
  });

  it("does not grant bundle free shipping on a mixed-product basket", () => {
    const basket = priceCartLines(
      snapshot,
      [
        { productId: "prod_1", variantId: null, variantLabel: null, productName: "Serum", quantity: 2 },
        { productId: "prod_2", variantId: null, variantLabel: null, productName: "Cream", quantity: 1 },
      ],
      null,
      {
        landingBundle: {
          productId: "prod_1",
          config: {
            enabled: true,
            tiers: [{ qty: 2, discountType: "fixed", discountValue: 500, freeShipping: true }],
          },
        },
      },
    );
    expect(basket.subtotal).toBe(5500 + 2000);
    expect(basket.freeShippingByBundle).toBeUndefined();
    expect(settleDelivery(basket, 600).fee).toBe(600);
  });

  it("enforces disabled -> custom -> inherit (landing -> store) priority", () => {
    const landingCfg = {
      enabled: true,
      tiers: [{ qty: 2, discountType: "percent" as const, discountValue: 20, freeShipping: false }],
    };
    const storeCfg = {
      enabled: true,
      tiers: [{ qty: 2, discountType: "percent" as const, discountValue: 10, freeShipping: true }],
    };
    const customCfg = {
      enabled: true,
      tiers: [{ qty: 2, discountType: "fixed" as const, discountValue: 500, freeShipping: true }],
    };

    const disabledSnap: CatalogSnapshot = {
      ...snapshot,
      products: new Map([
        ["prod_1", { ...snapshot.products.get("prod_1")!, bundleMode: "disabled", quantityBundles: customCfg }],
      ]),
    };
    const disabledBasket = priceCartLines(
      disabledSnap,
      [{ productId: "prod_1", variantId: null, variantLabel: null, productName: "Serum", quantity: 2 }],
      null,
      { landingBundle: { productId: "prod_1", config: landingCfg }, storeBundle: storeCfg },
    );
    expect(disabledBasket.subtotal).toBe(6000);
    expect(disabledBasket.freeShippingByBundle).toBeUndefined();

    const customSnap: CatalogSnapshot = {
      ...snapshot,
      products: new Map([
        ["prod_1", { ...snapshot.products.get("prod_1")!, bundleMode: "custom", quantityBundles: customCfg }],
      ]),
    };
    const customBasket = priceCartLines(
      customSnap,
      [{ productId: "prod_1", variantId: null, variantLabel: null, productName: "Serum", quantity: 2 }],
      null,
      { landingBundle: { productId: "prod_1", config: landingCfg }, storeBundle: storeCfg },
    );
    expect(customBasket.subtotal).toBe(5500);
    expect(customBasket.freeShippingByBundle).toBe(true);

    const inheritStoreBasket = priceCartLines(
      snapshot,
      [{ productId: "prod_1", variantId: null, variantLabel: null, productName: "Serum", quantity: 2 }],
      null,
      { storeBundle: storeCfg },
    );
    expect(inheritStoreBasket.subtotal).toBe(5400);
    expect(inheritStoreBasket.freeShippingByBundle).toBe(true);
  });
});
