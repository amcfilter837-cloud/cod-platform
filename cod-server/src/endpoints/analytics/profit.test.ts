/**
 * Unit & Integration tests for Profit Analytics and Ad Spend.
 */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createTestD1, type TestD1 } from "@/test-utils/d1";
import * as schema from "@/db/schema";
import { getProfitAnalytics, createAdSpend, listAdSpend, deleteAdSpend } from "./profit";

describe("Profit & Margins Analytics", () => {
  let d1: TestD1;
  const NOW = "2026-10-24T12:00:00.000Z";
  const TODAY = "2026-10-24";

  beforeAll(async () => {
    d1 = await createTestD1();

    // Seed delivery company
    await d1.db.insert(schema.deliveryCompanies).values({
      id: "comp_profit_1",
      name: "Yalidine Express",
      nameAr: "ياليدين إكسبريس",
      code: "yalidine-01",
      provider: "yalidine",
      active: true,
      createdAt: NOW,
      updatedAt: NOW,
    });

    // Seed customer
    await d1.db.insert(schema.customers).values({
      id: "cust_profit_1",
      name: "Karim Belkacem",
      phone: "0550123456",
      wilayaId: 16,
      wilaya: "Alger",
      createdAt: NOW,
    });

    // Seed product
    await d1.db.insert(schema.products).values({
      id: "prod_smartwatch",
      name: "Smartwatch Ultra",
      handle: "smartwatch-ultra",
      price: 6000,
      currency: "DZD",
      inventory: 50,
      purchasePriceDzd: 2500,
      packagingCostDzd: 200,
      estimatedAdCostDzd: 800,
      createdAt: NOW,
      updatedAt: NOW,
    });
  }, 120_000);

  afterAll(async () => {
    await d1?.dispose();
  });

  it("calculates gross revenue, COGS, packaging cost, and net profit for delivered orders", async () => {
    const orderId = "ord_delivered_1";
    await d1.db.insert(schema.orders).values({
      id: orderId,
      orderNumber: "ORD-PROF-101",
      customerId: "cust_profit_1",
      customerName: "Karim Belkacem",
      phone: "0550123456",
      wilayaId: 16,
      price: 12000,
      deliveryFee: 500,
      codAmount: 12500,
      status: "ready",
      createdAt: NOW,
      updatedAt: NOW,
    });

    await d1.db.insert(schema.orderProducts).values({
      id: "line_deliv_1",
      orderId,
      productId: "prod_smartwatch",
      productName: "Smartwatch Ultra",
      quantity: 2,
      returnedQuantity: 0,
      pricePerUnit: 6000,
      lineTotal: 12000,
      unitPurchasePriceDzd: 2500,
      unitPackagingCostDzd: 200,
      createdAt: NOW,
    });

    await d1.db.insert(schema.shipments).values({
      id: "ship_deliv_1",
      orderId,
      kind: "carrier",
      companyId: "comp_profit_1",
      carrierParcelId: "parcel_101",
      trackingNumber: "TRK101",
      handoffState: "accepted",
      deliveryType: "home",
      codAmount: 12500,
      shippingCost: 500,
      deliveredAt: NOW,
      revision: "rev_1",
      createdAt: NOW,
      updatedAt: NOW,
    });

    const res = await getProfitAnalytics(d1.db, { from: "2026-10-01", to: "2026-10-31" });

    expect(res.deliveredOrdersCount).toBe(1);
    expect(res.grossRevenue).toBe(12000);
    // COGS: 2 units * 2500 = 5000
    expect(res.totalCogs).toBe(5000);
    // Packaging: 2 units * 200 = 400
    expect(res.totalPackagingCost).toBe(400);
    // Net profit: 12000 - 5400 = 6600
    expect(res.netProfit).toBe(6600);
    expect(res.netMarginPercent).toBe(55.0);
    expect(res.deliveryRatePercent).toBe(100);

    const prodStat = res.productBreakdown.find((p) => p.productId === "prod_smartwatch");
    expect(prodStat).toBeDefined();
    expect(prodStat?.unitsDelivered).toBe(2);
    expect(prodStat?.revenueDzd).toBe(12000);
    expect(prodStat?.cogsDzd).toBe(5000);
    expect(prodStat?.packagingDzd).toBe(400);
    expect(prodStat?.netProfitDzd).toBe(6600);
  });

  it("factors in returned orders with packaging cost and return shipping loss", async () => {
    const orderId = "ord_returned_1";
    await d1.db.insert(schema.orders).values({
      id: orderId,
      orderNumber: "ORD-PROF-102",
      customerId: "cust_profit_1",
      customerName: "Karim Belkacem",
      phone: "0550123456",
      wilayaId: 16,
      price: 6000,
      deliveryFee: 500,
      codAmount: 6500,
      status: "ready",
      createdAt: NOW,
      updatedAt: NOW,
    });

    await d1.db.insert(schema.orderProducts).values({
      id: "line_ret_1",
      orderId,
      productId: "prod_smartwatch",
      productName: "Smartwatch Ultra",
      quantity: 1,
      returnedQuantity: 1,
      pricePerUnit: 6000,
      lineTotal: 6000,
      unitPurchasePriceDzd: 2500,
      unitPackagingCostDzd: 200,
      createdAt: NOW,
    });

    await d1.db.insert(schema.shipments).values({
      id: "ship_ret_1",
      orderId,
      kind: "carrier",
      companyId: "comp_profit_1",
      carrierParcelId: "parcel_102",
      trackingNumber: "TRK102",
      handoffState: "accepted",
      deliveryType: "home",
      codAmount: 6500,
      shippingCost: 500,
      returnFee: 400,
      returnedAt: NOW,
      revision: "rev_2",
      createdAt: NOW,
      updatedAt: NOW,
    });

    const res = await getProfitAnalytics(d1.db, { from: "2026-10-01", to: "2026-10-31" });

    expect(res.deliveredOrdersCount).toBe(1);
    expect(res.returnedOrdersCount).toBe(1);
    expect(res.totalShippedCount).toBe(2);
    expect(res.deliveryRatePercent).toBe(50);

    // Revenue stays 12000 from delivered
    expect(res.grossRevenue).toBe(12000);
    // COGS: 5000 (returned unit was not sold)
    expect(res.totalCogs).toBe(5000);
    // Packaging: 400 (delivered) + 200 (returned packaging lost) = 600
    expect(res.totalPackagingCost).toBe(600);
    // Return losses: 400
    expect(res.totalReturnLosses).toBe(400);
    // Net profit: 12000 - (5000 + 600 + 400) = 6000
    expect(res.netProfit).toBe(6000);
  });

  it("manages ad spend entries and deducts ad spend from net profit", async () => {
    const created = await createAdSpend(d1.db, {
      date: TODAY,
      platform: "facebook",
      productId: "prod_smartwatch",
      amountDzd: 1500,
      notes: "Scaling campaign",
    });

    expect(created.id).toBeDefined();
    expect(created.amountDzd).toBe(1500);
    expect(created.platform).toBe("facebook");

    const entries = await listAdSpend(d1.db, { from: "2026-10-01", to: "2026-10-31" });
    expect(entries.length).toBeGreaterThanOrEqual(1);

    const res = await getProfitAnalytics(d1.db, { from: "2026-10-01", to: "2026-10-31" });
    expect(res.totalAdSpend).toBe(1500);
    // Net profit: 6000 - 1500 = 4500
    expect(res.netProfit).toBe(4500);

    // Delete ad spend
    const deleted = await deleteAdSpend(d1.db, created.id);
    expect(deleted).toBe(true);

    const afterDelete = await listAdSpend(d1.db, { from: "2026-10-01", to: "2026-10-31" });
    expect(afterDelete.some((e) => e.id === created.id)).toBe(false);
  });
});
