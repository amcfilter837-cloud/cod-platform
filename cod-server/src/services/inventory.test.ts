import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { createTestD1 } from "@/test-utils/d1";
import * as schema from "@/db/schema";
import {
  applySupplierRestockWithCump,
  computeWeightedAverageCost,
  confirmDispatchStock,
  releaseCancelledReservation,
  reserveOrderStock,
  restoreRetourStock,
} from "./inventory";

const T0 = "2026-11-24T12:00:00.000Z";

describe("Idempotent 3-stage stock engine (Reserve -> Ecotrack Dispatch -> Retour)", () => {
  let d1: Awaited<ReturnType<typeof createTestD1>>;

  beforeAll(async () => {
    d1 = await createTestD1();
  }, 120_000);

  beforeEach(async () => {
    await d1.db.delete(schema.stockMovements).run();
    await d1.db.delete(schema.products).run();
    await d1.db.insert(schema.products).values({
      id: "prod_1",
      name: "Sneakers",
      handle: "sneakers",
      price: 3900,
      inventory: 10,
      reservedQuantity: 0,
      trackInventory: true,
      hasVariants: false,
      createdAt: T0,
      updatedAt: T0,
    });
  });

  it("reserves on purchase, deducts once on dispatch, and restocks once on retour", async () => {
    const line = { itemId: "item_1", productId: "prod_1", variantId: null, quantity: 2 };

    // 1. Purchase reserves 2 units without altering physical inventory
    const r1 = await reserveOrderStock(d1.db, { orderId: "ord_1", items: [line] });
    expect(r1).toEqual({ applied: 1, insufficient: [] });
    let prod = await d1.db.select().from(schema.products).where(eq(schema.products.id, "prod_1")).get();
    expect(prod?.inventory).toBe(10);
    expect(prod?.reservedQuantity).toBe(2);

    // Duplicate reserve is idempotent
    const rDup = await reserveOrderStock(d1.db, { orderId: "ord_1", items: [line] });
    expect(rDup.applied).toBe(0);

    // 2. Ecotrack dispatch deducts physical stock (10 -> 8) and releases reservation (2 -> 0)
    const d1Res = await confirmDispatchStock(d1.db, {
      orderId: "ord_1",
      carrier: "ecotrack",
      trackingId: "ECO-123",
      items: [line],
    });
    expect(d1Res.applied).toBe(1);
    prod = await d1.db.select().from(schema.products).where(eq(schema.products.id, "prod_1")).get();
    expect(prod?.inventory).toBe(8);
    expect(prod?.reservedQuantity).toBe(0);

    // Duplicate dispatch is idempotent
    const dDup = await confirmDispatchStock(d1.db, {
      orderId: "ord_1",
      carrier: "ecotrack",
      trackingId: "ECO-123",
      items: [line],
    });
    expect(dDup.applied).toBe(0);

    // 3. Retour webhook restocks physical stock (8 -> 10)
    const ret1 = await restoreRetourStock(d1.db, {
      orderId: "ord_1",
      carrier: "ecotrack",
      trackingId: "ECO-123",
      items: [line],
    });
    expect(ret1.applied).toBe(1);
    prod = await d1.db.select().from(schema.products).where(eq(schema.products.id, "prod_1")).get();
    expect(prod?.inventory).toBe(10);

    // Duplicate retour webhook is ignored (idempotency lock)
    const retDup = await restoreRetourStock(d1.db, {
      orderId: "ord_1",
      carrier: "ecotrack",
      trackingId: "ECO-123",
      items: [line],
    });
    expect(retDup.applied).toBe(0);
    prod = await d1.db.select().from(schema.products).where(eq(schema.products.id, "prod_1")).get();
    expect(prod?.inventory).toBe(10);
  });

  it("releases reservation when cancelled before dispatch without altering physical stock", async () => {
    const line = { itemId: "item_2", productId: "prod_1", variantId: null, quantity: 3 };
    await reserveOrderStock(d1.db, { orderId: "ord_2", items: [line] });
    await releaseCancelledReservation(d1.db, { orderId: "ord_2", items: [line] });

    const prod = await d1.db.select().from(schema.products).where(eq(schema.products.id, "prod_1")).get();
    expect(prod?.inventory).toBe(10);
    expect(prod?.reservedQuantity).toBe(0);
  });

  it("recalculates Weighted Average Purchase Cost (CUMP) across multiple batches", async () => {
    // 1. Zero initial stock: 20 units @ 1000 DZD -> avg = 1000
    await d1.db.update(schema.products).set({ inventory: 0, purchasePriceDzd: 0 }).where(eq(schema.products.id, "prod_1")).run();
    const b1 = await applySupplierRestockWithCump(d1.db, {
      productId: "prod_1",
      addedQuantity: 20,
      batchUnitCostDzd: 1000,
      supplierName: "El Eulma Wholesale",
    });
    expect(b1.newAvgCostDzd).toBe(1000);

    // 2. Second batch: 20 units @ 1400 DZD -> ((20*1000) + (20*1400)) / 40 = 1200
    const b2 = await applySupplierRestockWithCump(d1.db, {
      productId: "prod_1",
      addedQuantity: 20,
      batchUnitCostDzd: 1400,
    });
    expect(b2.previousAvgCostDzd).toBe(1000);
    expect(b2.newAvgCostDzd).toBe(1200);
    expect(b2.totalBatchCostDzd).toBe(28000);

    const prod = await d1.db.select().from(schema.products).where(eq(schema.products.id, "prod_1")).get();
    expect(prod?.inventory).toBe(40);
    expect(prod?.purchasePriceDzd).toBe(1200);

    // 3. Opt-out of average cost update keeps 1200
    const b3 = await applySupplierRestockWithCump(d1.db, {
      productId: "prod_1",
      addedQuantity: 10,
      batchUnitCostDzd: 2000,
      updateAverageCost: false,
    });
    expect(b3.newAvgCostDzd).toBe(1200);
    expect(computeWeightedAverageCost({ currentStock: 10, currentUnitCostDzd: 1200, addedQuantity: 10, batchUnitCostDzd: 1500 })).toBe(1350);
  });
});
