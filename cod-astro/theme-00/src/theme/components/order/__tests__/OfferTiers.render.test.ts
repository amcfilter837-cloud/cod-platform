// @vitest-environment node
/**
 * What the offer tiles say. Every tile states how many pieces it sells, read
 * from the data and never from the offer's name, and a free reward of more than
 * one unit says so. Arabic uses the language's own plural forms.
 */
/// <reference types="vitest/globals" />

import { TEST_CONFIG, testLocals } from "../../../__tests__/support/locals";
import { Window } from "happy-dom";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { OfferSchema, type Offer } from "@wocart/storefront";
import { productFixture as product } from "../../../__tests__/support/product";
import OfferTiers from "../OfferTiers.astro";
import { resolveEffectiveQuantityBundles } from "@/theme/utils/quantity-bundles";
import { en } from "@/theme/content/en";
import { ar } from "@/theme/content/ar";

/** Built through the SDK's own schema, so the fixture cannot drift from the storefront contract. */
function offer(overrides: Partial<Offer> = {}): Offer {
  return OfferSchema.parse({
    id: "offer_1",
    name: "عرض",
    discountType: "free",
    triggerQuantity: 3,
    triggerVariantId: null,
    rewardQuantity: 1,
    rewardProductId: "prod_1",
    rewardProductName: "Casque Bluetooth",
    rewardVariantId: null,
    rewardVariantLabel: null,
    rewardUnitPrice: 4500,
    ...overrides,
  });
}

async function render(
  props: Record<string, unknown>,
  locale: "en" | "ar" = "en",
  storeConfigOverrides: Record<string, unknown> = {},
) {
  const container = await AstroContainer.create();
  const config = { ...TEST_CONFIG, ...storeConfigOverrides };
  const html = await container.renderToString(OfferTiers, {
    locals: testLocals(
      locale === "ar"
        ? { locale, isRTL: true, routing: { primary: "ar", published: ["ar"] }, content: ar, config }
        : { config },
    ),
    props: {
      product: product(),
      offers: [],
      basePrice: 4500,
      comparePrice: null,
      cur: "DA",
      isRTL: locale === "ar",
      content: locale === "ar" ? ar : en,
      defaultVariantId: null,
      ...props,
    },
  });
  const document = new Window().document;
  document.body.innerHTML = html;
  return document;
}

const text = (element: { textContent: string | null } | null) => element?.textContent?.replace(/\s+/g, " ").trim() ?? "";

describe("an offer tile", () => {
  it("states the pieces it sells from the trigger quantity, whatever the offer is named", async () => {
    const doc = await render({ offers: [offer({ triggerQuantity: 3, name: "عرض" })] });
    expect(text(doc.querySelector("#tier-card-offer_1 .tier-qty"))).toBe("3 pieces");
  });

  it("says how many units a free reward gives when that is more than one", async () => {
    const doc = await render({ offers: [offer({ triggerQuantity: 3, rewardQuantity: 2, rewardProductName: "Logitech" })] });
    expect(text(doc.querySelector("#tier-card-offer_1 .tier-reward"))).toBe("2 × Logitech · Free");
  });

  it("names a single free unit without a count", async () => {
    const doc = await render({ offers: [offer({ rewardQuantity: 1, rewardProductName: "Casque" })] });
    expect(text(doc.querySelector("#tier-card-offer_1 .tier-reward"))).toBe("Casque · Free");
  });

  it("gives the base tile its one piece", async () => {
    const doc = await render({ offers: [offer()] });
    expect(text(doc.querySelector("#tier-card-base .tier-qty"))).toBe("1 piece");
  });
});

describe("a quantity tier", () => {
  it("states its pieces beside its per-unit price", async () => {
    const doc = await render({
      product: product({
        quantityPricing: {
          offerId: "qp_1",
          name: "Bundle",
          triggerVariantId: null,
          tiers: [
            { quantity: 2, price: 8000, freeShipping: false },
            { quantity: 3, price: 11000, freeShipping: true },
          ],
        },
      }),
    });
    const tiles = [...doc.querySelectorAll(".qty-tier")];
    expect(tiles.map((tile) => text(tile.querySelector(".tier-qty")))).toEqual(["1 piece", "2 pieces", "3 pieces"]);
    expect(tiles[2]!.textContent).toContain("Free Shipping");
  });
});

describe("the same tiles in Arabic", () => {
  it("uses the language's own forms for two pieces and for a few", async () => {
    const doc = await render({ offers: [offer({ triggerQuantity: 2 }), offer({ id: "offer_2", triggerQuantity: 3 })] }, "ar");
    expect(text(doc.querySelector("#tier-card-offer_1 .tier-qty"))).toBe("قطعتان");
    expect(text(doc.querySelector("#tier-card-offer_2 .tier-qty"))).toBe("3 قطع");
  });
});

describe("controllable quantity bundles", () => {
  it("renders percent, fixed DZD, custom price, badge/label, and freeShipping when enabled", async () => {
    const doc = await render({
      basePrice: 2000,
      quantityBundles: {
        enabled: true,
        tiers: [
          { qty: 1, label: "Single" },
          { qty: 2, label: "Duo Pack", badge: "Popular", discountType: "percent", discountValue: 10 },
          { qty: 3, label: "Family Pack", discountType: "fixed", discountValue: 1000, freeShipping: true },
          { qty: 4, label: "Wholesale", discountType: "price", discountValue: 6500, freeShipping: true },
        ],
      },
    });
    const tiles = [...doc.querySelectorAll('.qty-tier[data-bundle-tier="1"]')];
    expect(tiles).toHaveLength(4);
    expect(text(tiles[1]!.querySelector(".tier-best"))).toBe("Popular");
    expect(text(tiles[1]!.querySelector(".tier-price"))).toContain("3");
    expect(text(tiles[2]!.querySelector(".tier-name"))).toBe("Family Pack");
    expect(tiles[2]!.getAttribute("data-free-shipping")).toBe("1");
    expect(tiles[2]!.textContent).toContain("Free Shipping");
    expect(text(tiles[3]!.querySelector(".tier-price"))).toContain("6");
  });

  it("hides bundle UI and falls back to standalone quantity stepper when enabled is false", async () => {
    const doc = await render({
      basePrice: 2000,
      quantityBundles: {
        enabled: false,
        tiers: [
          { qty: 2, label: "Duo Pack", discountType: "percent", discountValue: 10, freeShipping: true },
        ],
      },
    });
    expect(doc.querySelectorAll(".qty-tier")).toHaveLength(0);
    expect(doc.querySelector("#offer-bundle-section")).toBeNull();
    expect(doc.querySelector("#qty-minus")).not.toBeNull();
    expect(doc.querySelector("#qty-plus")).not.toBeNull();
  });
});

describe("per-product bundle resolution (disabled, custom, inherit)", () => {
  const landingBundles = {
    enabled: true,
    tiers: [
      { qty: 1, label: "Landing 1" },
      { qty: 2, label: "Landing Duo", badge: "Landing Best", discountType: "percent" as const, discountValue: 15 },
    ],
  };
  const storeBundles = {
    enabled: true,
    tiers: [
      { qty: 1, label: "Store 1" },
      { qty: 3, label: "Store Trio", discountType: "fixed" as const, discountValue: 500, freeShipping: true },
    ],
  };

  it("hides bundles completely when product.bundleMode is 'disabled' even if landing and store have bundles", async () => {
    const doc = await render(
      {
        basePrice: 2000,
        product: { ...product(), bundleMode: "disabled" },
        quantityBundles: landingBundles,
      },
      "en",
      { themeSettings: { ...TEST_CONFIG.themeSettings, quantityBundles: storeBundles } },
    );
    expect(doc.querySelectorAll(".qty-tier")).toHaveLength(0);
    expect(doc.querySelector("#offer-bundle-section")).toBeNull();
    expect(doc.querySelector("#qty-minus")).not.toBeNull();
    expect(doc.querySelector("#qty-plus")).not.toBeNull();
    expect(resolveEffectiveQuantityBundles({ bundleMode: "disabled" }, landingBundles, storeBundles)).toEqual({
      enabled: false,
      tiers: [],
    });
  });

  it("uses product.quantityBundles when product.bundleMode is 'custom'", async () => {
    const customBundles = {
      enabled: true,
      tiers: [
        { qty: 2, label: "Custom Duo", badge: "VIP", discountType: "price" as const, discountValue: 3500, freeShipping: true },
      ],
    };
    const doc = await render(
      {
        basePrice: 2000,
        product: { ...product(), bundleMode: "custom", quantityBundles: customBundles },
        quantityBundles: landingBundles,
      },
      "en",
      { themeSettings: { ...TEST_CONFIG.themeSettings, quantityBundles: storeBundles } },
    );
    const tiles = [...doc.querySelectorAll('.qty-tier[data-bundle-tier="1"]')];
    expect(tiles).toHaveLength(2); // auto-prepended qty=1 + custom qty=2
    expect(text(tiles[1]!.querySelector(".tier-best"))).toBe("VIP");
    expect(text(tiles[1]!.querySelector(".tier-name"))).toBe("Custom Duo");
    expect(tiles[1]!.getAttribute("data-free-shipping")).toBe("1");
    expect(text(tiles[1]!.querySelector(".tier-price"))).toContain("3");
  });

  it("falls back to landingBundles then storeBundles when product.bundleMode is 'inherit' or undefined", async () => {
    const docLanding = await render(
      {
        basePrice: 2000,
        product: { ...product(), bundleMode: "inherit" },
        quantityBundles: landingBundles,
      },
      "en",
      { themeSettings: { ...TEST_CONFIG.themeSettings, quantityBundles: storeBundles } },
    );
    const landingTiles = [...docLanding.querySelectorAll('.qty-tier[data-bundle-tier="1"]')];
    expect(text(landingTiles[1]!.querySelector(".tier-name"))).toBe("Landing Duo");

    const docStore = await render(
      {
        basePrice: 2000,
        product: product(),
        quantityBundles: null,
      },
      "en",
      { themeSettings: { ...TEST_CONFIG.themeSettings, quantityBundles: storeBundles } },
    );
    const storeTiles = [...docStore.querySelectorAll('.qty-tier[data-bundle-tier="1"]')];
    expect(text(storeTiles[1]!.querySelector(".tier-name"))).toBe("Store Trio");
    expect(storeTiles[1]!.getAttribute("data-free-shipping")).toBe("1");
  });
});
