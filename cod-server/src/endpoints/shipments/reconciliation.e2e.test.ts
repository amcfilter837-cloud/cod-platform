import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import type { OpenAPIHono } from "@hono/zod-openapi";
import type { AppContext } from "@/types";
import { createTestD1, type TestD1 } from "@/test-utils/d1";
import * as schema from "@/db/schema";
import shipmentsRouter from "./routes";
import { jsonRequest, seedOrder, seedStore, shipmentsApp, T0 } from "./test/harness";
import { createEcotrackMockServer, type EcotrackMockServer } from "@/carriers/ecotrack/test/mock-server";

const dbModule = vi.hoisted(() => ({ getDb: vi.fn() }));
vi.mock("@/db", () => dbModule);

let d1: TestD1;
let app: OpenAPIHono<AppContext>;
let server: EcotrackMockServer;
let commune16: string;
let companyId: string;
let scopes: string[] = [];

beforeAll(async () => {
  d1 = await createTestD1();
  app = shipmentsApp(d1, () => scopes, { "/api/shipments": shipmentsRouter });
}, 120_000);

afterAll(async () => {
  await d1?.dispose();
});

beforeEach(async () => {
  dbModule.getDb.mockReturnValue(d1.db);
  scopes = ["delivery:read", "delivery:manage", "delivery:dispatch", "orders:read"];
  server = createEcotrackMockServer();
  globalThis.fetch = ((url: string | URL, init?: RequestInit) => server.fetch(url, init)) as typeof fetch;
  commune16 = await seedStore(d1.db, server);
  companyId = "yal";

  // 1. Seed a delivered order + shipment
  await seedOrder(d1.db, commune16, {
    id: "ord_del_1",
    price: 6000,
    deliveryFee: 500,
  });
  await d1.db.insert(schema.shipments).values({
    id: "sh_del_1",
    orderId: "ord_del_1",
    kind: "carrier",
    companyId,
    handoffState: "accepted",
    trackingNumber: "YAL-1001",
    carrierParcelId: "YAL-1001",
    deliveryType: "home",
    codAmount: 6500,
    shippingCost: 600,
    returnFee: 200,
    deliveredAt: new Date(Date.now() - 10 * 86_400_000).toISOString(), // 10 days ago (overdue7)
    revision: "rev1",
    createdAt: T0,
    updatedAt: T0,
  });

  // 2. Seed a returned order + shipment
  await seedOrder(d1.db, commune16, {
    id: "ord_ret_1",
    price: 4000,
    deliveryFee: 500,
  });
  await d1.db.insert(schema.shipments).values({
    id: "sh_ret_1",
    orderId: "ord_ret_1",
    kind: "carrier",
    companyId,
    handoffState: "accepted",
    trackingNumber: "YAL-1002",
    carrierParcelId: "YAL-1002",
    deliveryType: "home",
    codAmount: 4500,
    shippingCost: 600,
    returnFee: 250,
    returnedAt: new Date(Date.now() - 2 * 86_400_000).toISOString(), // 2 days ago (current)
    revision: "rev2",
    createdAt: T0,
    updatedAt: T0,
  });
});

describe("Carrier Reconciliation & Net Profit Ledger", () => {
  it("calculates pending remittances with aging, COD, fees and net profit", async () => {
    // Call GET /api/shipments/reconciliation/pending
    const res = await jsonRequest(app, "GET", "/api/shipments/reconciliation/pending");
    expect(res.status).toBe(200);

    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.summary.totalPendingShipments).toBeGreaterThanOrEqual(2);
    expect(body.data.summary.totalPendingCod).toBeGreaterThanOrEqual(6500);

    const yalidine = body.data.carriers.find((c: any) => c.companyId === companyId);
    expect(yalidine).toBeDefined();
    expect(yalidine.deliveredCount).toBe(1);
    expect(yalidine.returnedCount).toBe(1);
    expect(yalidine.totalCodAmount).toBe(6500);
    expect(yalidine.totalShippingFees).toBe(600);
    expect(yalidine.totalReturnFees).toBe(250);
    // Expected net payout: 6500 (delivered COD) - 600 (shipping cost) - 250 (return fee) = 5650
    expect(yalidine.expectedNetPayout).toBe(5650);

    // Aging check: YAL-1001 is in overdue7 (10 days old)
    expect(yalidine.aging.overdue7.count).toBe(1);
    // YAL-1002 is in current (2 days old)
    expect(yalidine.aging.current.count).toBe(1);
  });

  it("creates a settlement batch, auto-matching tracking numbers and flagging discrepancies", async () => {
    // Call POST /api/shipments/reconciliation/settlements
    const batchPayload = {
      companyId,
      reference: "YAL-PAYOUT-NOV-01",
      carrierFeePercent: 1, // 1% COD fee
      items: [
        {
          trackingNumber: "YAL-1001",
          status: "delivered",
          settledCodAmount: 6000, // Discrepancy! Expected 6500, settled 6000
          shippingFee: 600,
        },
        {
          trackingNumber: "YAL-1002",
          status: "returned",
          returnFee: 250,
        },
        {
          trackingNumber: "YAL-UNKNOWN-999", // Unknown tracking number
          status: "delivered",
          settledCodAmount: 3000,
          shippingFee: 500,
        },
      ],
    };

    const res = await jsonRequest(app, "POST", "/api/shipments/reconciliation/settlements", batchPayload);
    expect(res.status).toBe(201);

    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.settlement.reference).toBe("YAL-PAYOUT-NOV-01");
    expect(body.data.settlement.discrepancyCount).toBe(2); // YAL-1001 (amount mismatch) and YAL-UNKNOWN-999 (not found)
    expect(body.data.settlement.status).toBe("disputed");

    // Check items detail
    const items = body.data.items;
    expect(items.length).toBe(3);

    const item1 = items.find((i: any) => i.trackingNumber === "YAL-1001");
    expect(item1.discrepancyType).toBe("amount_mismatch");
    expect(item1.discrepancy).toBe(500);

    const itemUnknown = items.find((i: any) => i.trackingNumber === "YAL-UNKNOWN-999");
    expect(itemUnknown.discrepancyType).toBe("not_found");

    // Check GET /api/shipments/reconciliation/settlements
    const listRes = await jsonRequest(app, "GET", "/api/shipments/reconciliation/settlements");
    expect(listRes.status).toBe(200);
    const listBody = (await listRes.json()) as any;
    expect(listBody.data.settlements.length).toBeGreaterThanOrEqual(1);
    expect(listBody.data.kpis.totalBatches).toBeGreaterThanOrEqual(1);
  });
});
