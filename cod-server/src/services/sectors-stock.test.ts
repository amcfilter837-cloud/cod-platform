import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { createTestD1 } from "@/test-utils/d1";
import * as schema from "@/db/schema";
import { SECTORS_16 } from "../../../cod-shared/templates/sectors-16";
import {
  approveRfqAndDeductStock,
  evaluateSectorStockPolicy,
} from "./inventory";

const T0 = "2026-11-25T00:00:00.000Z";

describe("16 Sector Themes & Unified Stock Sync Engine", () => {
  let d1: Awaited<ReturnType<typeof createTestD1>>;

  beforeAll(async () => {
    d1 = await createTestD1();
  }, 120_000);

  beforeEach(async () => {
    await d1.db.delete(schema.stockMovements).run();
    await d1.db.delete(schema.productSectorPolicies).run();
    await d1.db.delete(schema.orderProducts).run();
    await d1.db.delete(schema.orders).run();
    await d1.db.delete(schema.customers).run();
    await d1.db.delete(schema.products).run();
  });

  it("defines 16 distinct commercial sectors all standardized to Direct COD and realtime_variant stock sync", () => {
    expect(SECTORS_16).toHaveLength(16);
    const uniqueKeys = new Set(SECTORS_16.map((s) => s.key));
    expect(uniqueKeys.size).toBe(16);
    for (const sector of SECTORS_16) {
      expect(sector.defaultSellingMode).toBe("direct_cod");
      expect(sector.defaultStockSyncPolicy).toBe("realtime_variant");
      expect(sector.minOrderQtyDefault).toBe(1);
    }
  });

  it("enforces realtime_variant Direct COD stock sync across all sectors", async () => {
    await d1.db
      .insert(schema.products)
      .values({
        id: "prod_cod_sector",
        name: "Truck Brake Kit",
        handle: "truck-brake-kit",
        price: 12000,
        trackInventory: true,
        inventory: 10,
        reservedQuantity: 2,
        createdAt: T0,
        updatedAt: T0,
      })
      .run();

    await d1.db
      .insert(schema.productSectorPolicies)
      .values({
        productId: "prod_cod_sector",
        sectorKey: "trucks_moto_parts",
        stockSyncPolicy: "realtime_variant",
        sellingMode: "direct_cod",
        minOrderQty: 1,
        updatedAt: T0,
      })
      .run();

    const okQty = await evaluateSectorStockPolicy(d1.db, {
      productId: "prod_cod_sector",
      quantity: 5,
    });
    expect(okQty.allowed).toBe(true);
    expect(okQty.policy).toBe("realtime_variant");
    expect(okQty.availableQuantity).toBe(8);
    expect(okQty.minOrderQty).toBe(1);

    const tooMany = await evaluateSectorStockPolicy(d1.db, {
      productId: "prod_cod_sector",
      quantity: 9,
    });
    expect(tooMany.allowed).toBe(false);
    expect(tooMany.reason).toBe("insufficient_stock");

    const line = { itemId: "item_cod_1", productId: "prod_cod_sector", variantId: null, quantity: 6 };
    const r1 = await approveRfqAndDeductStock(d1.db, { orderId: "ord_cod_1", items: [line] });
    expect(r1.applied).toBe(1);

    // Duplicate call is idempotent
    const r2 = await approveRfqAndDeductStock(d1.db, { orderId: "ord_cod_1", items: [line] });
    expect(r2.applied).toBe(0);

    const updatedProd = await d1.db
      .select()
      .from(schema.products)
      .where(eq(schema.products.id, "prod_cod_sector"))
      .get();
    expect(updatedProd?.inventory).toBe(4);
  });
});
