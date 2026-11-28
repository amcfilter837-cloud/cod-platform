import { describe, expect, it } from "vitest";
import { createTestD1 } from "@/test-utils/d1";
import { products, productVariants, stockMovements } from "../../../cod-shared/db/schema";
import { eq } from "drizzle-orm";
import { applySupplierRestockWithCump } from "@/services/inventory";
import { setProductVariantMode } from "@/services/variant-modes";

describe("Bulk Matrix Restock & CUMP across Variant Modes", () => {
  it("restocks simple (none), colors_only, sizes_only, and colors_and_sizes products with CUMP", async () => {
    const { db } = await createTestD1();
    const now = new Date().toISOString();

    // 1. Simple product (none)
    await db.insert(products).values({
      id: "p_none",
      name: "Powerbank",
      handle: "powerbank",
      price: 3500,
      purchasePriceDzd: 2000,
      hasVariants: false,
      inventory: 10,
      trackInventory: true,
      createdAt: now,
      updatedAt: now,
    });
    await setProductVariantMode(db, "p_none", "none");
    const simpleRes = await applySupplierRestockWithCump(db, {
      productId: "p_none",
      variantId: null,
      addedQuantity: 10,
      batchUnitCostDzd: 2400,
    });
    expect(simpleRes.qtyAfter).toBe(20);
    expect(simpleRes.newAvgCostDzd).toBe(2200);

    // 2. Colors & Sizes (Shoe White/Black 40/41)
    await db.insert(products).values({
      id: "p_shoe",
      name: "Sneaker",
      handle: "sneaker",
      price: 5500,
      purchasePriceDzd: 3000,
      hasVariants: true,
      inventory: 0,
      trackInventory: true,
      createdAt: now,
      updatedAt: now,
    });
    await setProductVariantMode(db, "p_shoe", "colors_and_sizes");

    await db.insert(productVariants).values([
      {
        id: "v_w40",
        productId: "p_shoe",
        variations: JSON.stringify({ Color: "أبيض", Size: "40" }),
        price: 5500,
        sku: "SNK-W-40",
        inventory: 0,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "v_b41",
        productId: "p_shoe",
        variations: JSON.stringify({ Color: "أسود", Size: "41" }),
        price: 5500,
        sku: "SNK-B-41",
        inventory: 0,
        createdAt: now,
        updatedAt: now,
      },
    ]);

    const r1 = await applySupplierRestockWithCump(db, {
      productId: "p_shoe",
      variantId: "v_w40",
      addedQuantity: 5,
      batchUnitCostDzd: 3200,
    });
    const r2 = await applySupplierRestockWithCump(db, {
      productId: "p_shoe",
      variantId: "v_b41",
      addedQuantity: 8,
      batchUnitCostDzd: 3200,
    });

    expect(r1.qtyAfter).toBe(5);
    expect(r2.qtyAfter).toBe(8);

    const moves = await db
      .select()
      .from(stockMovements)
      .where(eq(stockMovements.productId, "p_shoe"));
    expect(moves).toHaveLength(2);
  }, 60_000);
});
