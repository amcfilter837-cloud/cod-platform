import { describe, expect, it } from "vitest";
import { createTestD1 } from "@/test-utils/d1";
import { customers, orders, orderProducts, products, productVariants } from "../../../cod-shared/db/schema";
import { formatOrderItemVariantLabel } from "../../../cod-shared/products/variant-modes";
import {
  getProductVariantMode,
  setProductVariantMode,
  validateOrderLineVariantMode,
} from "@/services/variant-modes";
import {
  confirmDispatchStock,
  reserveOrderStock,
  restoreRetourStock,
} from "@/services/inventory";

describe("Dynamic Per-Product Variant Modes", () => {
  it("formats order & WhatsApp labels cleanly across all 4 variant modes", () => {
    expect(
      formatOrderItemVariantLabel({
        productName: "حذاء",
        variantMode: "colors_and_sizes",
        colorName: "أسود",
        sizeLabel: "43",
      })
    ).toBe("حذاء — اللون: أسود • المقاس: 43");

    expect(
      formatOrderItemVariantLabel({
        productName: "حقيبة",
        variantMode: "colors_only",
        colorName: "بني",
      })
    ).toBe("حقيبة — اللون: بني");

    expect(
      formatOrderItemVariantLabel({
        productName: "عطر",
        variantMode: "sizes_only",
        sizeLabel: "100ml",
      })
    ).toBe("عطر — المقاس: 100ml");

    expect(
      formatOrderItemVariantLabel({
        productName: "ساعة ذكية",
        variantMode: "none",
      })
    ).toBe("ساعة ذكية");
  });

  it("validates orders and syncs inventory for none and colors_and_sizes modes in D1", async () => {
    const { db } = await createTestD1();
    const now = new Date().toISOString();

    await db.insert(products).values({
      id: "prod_simple",
      name: "ساعة ذكية",
      handle: "smart-watch",
      price: 4500,
      hasVariants: false,
      inventory: 10,
      trackInventory: true,
      createdAt: now,
      updatedAt: now,
    });

    await setProductVariantMode(db, "prod_simple", "none");
    expect(await getProductVariantMode(db, "prod_simple")).toBe("none");
    expect(await validateOrderLineVariantMode(db, { productId: "prod_simple", variantId: null })).toEqual({
      ok: true,
      mode: "none",
    });

    // Reserve -> Deduct -> Restock on simple product (variantId = null)
    await db.insert(customers).values({
      id: "cust_1",
      name: "Test",
      phone: "0550000000",
      wilayaId: 16,
      wilaya: "Alger",
      createdAt: now,
    });
    await db.insert(orders).values({
      id: "ord_1",
      orderNumber: "ORD-TEST-1",
      customerId: "cust_1",
      customerName: "Test",
      phone: "0550000000",
      wilayaId: 16,
      price: 4500,
      deliveryFee: 500,
      codAmount: 5000,
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(orderProducts).values({
      id: "item_1",
      orderId: "ord_1",
      productId: "prod_simple",
      productName: "ساعة ذكية",
      variantId: null,
      quantity: 2,
      pricePerUnit: 4500,
      lineTotal: 9000,
      createdAt: now,
    });
    const items = [{ itemId: "item_1", productId: "prod_simple", variantId: null, quantity: 2 }];
    await reserveOrderStock(db, { orderId: "ord_1", items });
    await confirmDispatchStock(db, { orderId: "ord_1", items });
    await restoreRetourStock(db, { orderId: "ord_1", items });

    await db.insert(products).values({
      id: "prod_shoes",
      name: "حذاء",
      handle: "shoes-pro",
      price: 5200,
      hasVariants: true,
      inventory: 0,
      trackInventory: true,
      createdAt: now,
      updatedAt: now,
    });
    await setProductVariantMode(db, "prod_shoes", "colors_and_sizes");

    await db.insert(productVariants).values({
      id: "var_43",
      productId: "prod_shoes",
      variations: JSON.stringify({ Color: "أسود", Size: "43" }),
      price: 5200,
      sku: "SHOE-BLK-43",
      inventory: 5,
      createdAt: now,
      updatedAt: now,
    });

    expect(await validateOrderLineVariantMode(db, { productId: "prod_shoes", variantId: null })).toEqual({
      ok: false,
      reason: "variant_required",
    });
    expect(await validateOrderLineVariantMode(db, { productId: "prod_shoes", variantId: "var_43" })).toEqual({
      ok: true,
      mode: "colors_and_sizes",
    });
  }, 60_000);
});
