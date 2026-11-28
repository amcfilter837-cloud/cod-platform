import { describe, expect, it, vi, beforeEach } from "vitest";
import { eq } from "drizzle-orm";
import { createTestD1, type TestD1 } from "@/test-utils/d1";
import {
  customers,
  deliveryCompanies,
  orderProducts,
  orders,
  products,
  productVariants,
  rmaRequests,
  shipments,
} from "../../../../cod-shared/db/schema";
import publicRmaRouter from "./public";
import adminRmaRouter from "./admin";
import { Hono } from "hono";
import type { AppContext } from "@/types";
import { errorHandler } from "@/middleware/error";

import { COMMUNES } from "../../../../cod-shared/places";

const TEST_COMMUNE_ID = COMMUNES.find((c) => c.wilayaId === 16)?.id ?? COMMUNES[0]!.id;

// Mock connectedCarrier so we don't make real HTTP calls during unit/integration tests
vi.mock("@/endpoints/shipments/carrier-handoff", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/endpoints/shipments/carrier-handoff")>();
  return {
    ...actual,
    connectedCarrier: vi.fn(async () => ({
      capabilities: { homeDelivery: true, stopDesk: true, parcelFields: { weight: false, fragile: false, remarks: true }, limits: { maxAmount: null, maxDescription: null } },
      createShipment: vi.fn(async (input: { isExchange?: boolean; reference: string }) => {
        expect(input.isExchange).toBe(true);
        return {
          carrierParcelId: "yal-ex-123",
          trackingNumber: "yal-ex-123",
          carrierData: {},
          labelUrl: null,
        };
      }),
    })),
    placeRefusal: vi.fn(() => null),
  };
});

vi.mock("../../../../cod-shared/carriers/places", () => ({
  carrierPlacesOf: vi.fn(async (_db: unknown, _cid: unknown, ids: string[]) => new Map(ids.map((id) => [id, { wilaya: { ref: "16", number: 16, name: "Alger" }, commune: { ref: id, name: "Alger Centre" }, home: true, rate: { home: 500, stopDesk: 300, homeReturn: 200, stopDeskReturn: 150 } }]))),
}));

describe("Self-Service RMA & Exchange Portal", () => {
  let d1: TestD1;
  let app: Hono<AppContext>;

  beforeEach(async () => {
    d1 = await createTestD1();
    app = new Hono<AppContext>();
    app.onError(errorHandler);
    app.use("*", async (c, next) => {
      (c as unknown as { env: Record<string, unknown> }).env = {
        DB: d1.raw,
        ENVIRONMENT: "test",
      };
      c.set("user", {
        id: "usr_admin",
        email: "admin@test.dz",
        name: "Admin",
        role: "admin",
        scopes: ["*"],
      } as never);
      await next();
    });
    app.route("/store/rma", publicRmaRouter);
    app.route("/api/rma", adminRmaRouter);

    const now = new Date().toISOString();
    await d1.db.insert(deliveryCompanies).values({
      id: "comp_yal",
      name: "Yalidine",
      nameAr: "ياليدين",
      code: "yalidine",
      active: true,
      apiToken: "tok",
      apiEndpoint: "https://api.yalidine.app/v1",
      supportsHomeDelivery: true,
      supportsStopDesk: true,
      createdAt: now,
      updatedAt: now,
    });

    await d1.db.insert(products).values({
      id: "prod_1",
      name: "Sneakers",
      handle: "sneakers",
      price: 5000,
      hasVariants: true,
      inventory: 20,
      trackInventory: true,
      createdAt: now,
      updatedAt: now,
    });

    await d1.db.insert(productVariants).values([
      {
        id: "var_41",
        productId: "prod_1",
        variations: JSON.stringify({ Size: "41" }),
        price: 5000,
        sku: "SNK-41",
        inventory: 5,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "var_42",
        productId: "prod_1",
        variations: JSON.stringify({ Size: "42" }),
        price: 5500,
        sku: "SNK-42",
        inventory: 10,
        createdAt: now,
        updatedAt: now,
      },
    ]);

    await d1.db.insert(customers).values({
      id: "cust_1",
      name: "Amine",
      phone: "0550123456",
      wilayaId: 16,
      wilaya: "Alger",
      createdAt: now,
    });

    await d1.db.insert(orders).values({
      id: "ord_1",
      orderNumber: "ORD-1001",
      customerId: "cust_1",
      customerName: "Amine",
      phone: "0550123456",
      address: "Rue Didouche",
      wilayaId: 16,
      communeId: TEST_COMMUNE_ID,
      deliveryType: "home",
      status: "ready",
      price: 5000,
      deliveryFee: 500,
      codAmount: 5500,
      createdAt: now,
      updatedAt: now,
    });

    await d1.db.insert(orderProducts).values({
      id: "op_1",
      orderId: "ord_1",
      productId: "prod_1",
      productName: "Sneakers",
      variantId: "var_41",
      variantLabel: "41",
      sku: "SNK-41",
      quantity: 1,
      pricePerUnit: 5000,
      lineTotal: 5000,
      createdAt: now,
    });

    await d1.db.insert(shipments).values({
      id: "ship_1",
      orderId: "ord_1",
      kind: "carrier",
      companyId: "comp_yal",
      carrierParcelId: "yal-111",
      trackingNumber: "yal-111",
      deliveryType: "home",
      codAmount: 5500,
      handoffState: "accepted",
      deliveredAt: now,
      createdAt: now,
      updatedAt: now,
      ...({ revision: 1 } as Record<string, unknown>),
    } as never);
  }, 90_000);

  it("looks up delivered order items and submits an exchange request with price difference", async () => {
    const lookupRes = await app.request("/store/rma/lookup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber: "ORD-1001", phone: "0550123456" }),
    });
    expect(lookupRes.status).toBe(200);
    const lookupJson = (await lookupRes.json()) as { success: boolean; data: { eligible: boolean; items: Array<{ availableVariants: unknown[] }> } };
    expect(lookupJson.success).toBe(true);
    expect(lookupJson.data.eligible).toBe(true);
    expect(lookupJson.data.items[0].availableVariants.length).toBe(2);

    const submitRes = await app.request("/store/rma/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderNumber: "ORD-1001",
        phone: "0550123456",
        type: "exchange",
        reason: "Size too small",
        photoUrls: ["/media/rma/test.jpg"],
        items: [{ orderItemId: "op_1", newVariantId: "var_42", quantity: 1 }],
      }),
    });
    expect(submitRes.status).toBe(201);
    const submitJson = (await submitRes.json()) as { success: boolean; data: { id: string; priceDifferenceDzd: number; exchangeShippingFeeDzd: number } };
    expect(submitJson.data.priceDifferenceDzd).toBe(500);
    expect(submitJson.data.exchangeShippingFeeDzd).toBe(500);

    // Admin dispatches courier exchange and completes RMA -> stock adjusts
    const dispatchRes = await app.request(`/api/rma/${submitJson.data.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ createCourierExchange: true }),
    });
    expect(dispatchRes.status).toBe(200);
    const dispatchJson = (await dispatchRes.json()) as { data: { status: string; newTrackingId: string } };
    expect(dispatchJson.data.status).toBe("carrier_dispatched");
    expect(dispatchJson.data.newTrackingId).toBe("yal-ex-123");

    const completeRes = await app.request(`/api/rma/${submitJson.data.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "completed" }),
    });
    expect(completeRes.status).toBe(200);

    const v41 = await d1.db.select().from(productVariants).where(eq(productVariants.id, "var_41")).get();
    const v42 = await d1.db.select().from(productVariants).where(eq(productVariants.id, "var_42")).get();
    expect(v41?.inventory).toBe(6);
    expect(v42?.inventory).toBe(9);

    const saved = await d1.db.select().from(rmaRequests).where(eq(rmaRequests.id, submitJson.data.id)).get();
    expect(saved?.status).toBe("completed");
  });
});
