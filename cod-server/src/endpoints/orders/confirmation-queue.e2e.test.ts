import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import type { OpenAPIHono } from "@hono/zod-openapi";
import type { AppContext } from "@/types";
import { eq } from "drizzle-orm";
import { createTestD1, type TestD1 } from "@/test-utils/d1";
import * as schema from "@/db/schema";
import ordersRouter from "./routes";
import { jsonRequest, shipmentsApp, T0 } from "@/endpoints/shipments/test/harness";

const dbModule = vi.hoisted(() => ({ getDb: vi.fn() }));
vi.mock("@/db", () => dbModule);

let d1: TestD1;
let app: OpenAPIHono<AppContext>;
let scopes: string[] = [];

beforeAll(async () => {
  d1 = await createTestD1();
  app = shipmentsApp(d1, () => scopes, { "/api/orders": ordersRouter });
}, 120_000);

afterAll(async () => {
  await d1?.dispose();
});

beforeEach(async () => {
  dbModule.getDb.mockReturnValue(d1.db);
  scopes = ["orders:read", "orders:create", "orders:update", "orders:delete"];

  // Clear tables
  for (const table of [
    schema.businessEvents,
    schema.shipments,
    schema.orderProducts,
    schema.orders,
    schema.customers,
    schema.users,
  ]) {
    await d1.db.delete(table);
  }

  // Seed confirmation agent user with commission
  await d1.db.insert(schema.users).values({
    id: "staff_1", // Matches shipmentsApp authenticated user
    name: "Amina Confirmation",
    email: "amina@example.com",
    role: "staff",
    status: "active",
    commissionPerConfirmed: 100,
    commissionPerDelivered: 150,
  });

  // Seed a customer
  await d1.db.insert(schema.customers).values({
    id: "cust-1",
    name: "Karim Meziani",
    phone: "0555123456",
    wilaya: "Alger",
    createdAt: T0,
  });
});

describe("Confirmation Queue API", () => {
  it("leases next uncalled order and prevents another agent from picking it up", async () => {
    // Insert 2 new orders
    await d1.db.insert(schema.orders).values([
      {
        id: "ord-new-1",
        orderNumber: "ORD-001",
        customerId: "cust-1",
        customerName: "Karim Meziani",
        phone: "0555123456",
        price: 3500,
        status: "new",
        callAttemptsCount: 0,
        createdAt: "2026-10-20T10:00:00.000Z",
        updatedAt: "2026-10-20T10:00:00.000Z",
      },
      {
        id: "ord-new-2",
        orderNumber: "ORD-002",
        customerId: "cust-1",
        customerName: "Karim Meziani",
        phone: "0555123456",
        price: 4200,
        status: "new",
        callAttemptsCount: 0,
        createdAt: "2026-10-20T11:00:00.000Z",
        updatedAt: "2026-10-20T11:00:00.000Z",
      },
    ]);

    // 1. Fetch next queue order as user-123
    const res = await app.request("/api/orders/confirm-queue/next");
    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.success).toBe(true);
    expect(body.data.id).toBe("ord-new-1"); // Oldest first
    expect(body.data.customerTrust).toBeDefined();
    expect(body.data.customerTrust.trustScore).toBe("normal");

    // Check database has locked it to staff_1
    const locked = await d1.db.select().from(schema.orders).where(eq(schema.orders.id, "ord-new-1")).get();
    expect(locked?.lockedByAgentId).toBe("staff_1");
    expect(locked?.lockedAt).toBeDefined();

    // 2. A second request by the SAME agent returns the same locked order
    const res2 = await app.request("/api/orders/confirm-queue/next");
    const body2: any = await res2.json();
    expect(body2.data.id).toBe("ord-new-1");
  });

  it("submits callback_scheduled outcome and updates order details", async () => {
    await d1.db.insert(schema.orders).values({
      id: "ord-callback",
      orderNumber: "ORD-CB",
      customerId: "cust-1",
      customerName: "Karim Meziani",
      phone: "0555123456",
      price: 3500,
      status: "new",
      callAttemptsCount: 0,
      lockedByAgentId: "staff_1",
      lockedAt: new Date().toISOString(),
      createdAt: T0,
      updatedAt: T0,
    });

    const callbackTime = new Date(Date.now() + 3600_000).toISOString();
    const res = await jsonRequest(app, "POST", "/api/orders/confirm-queue/ord-callback/outcome", {
      outcome: "callback_scheduled",
      nextCallbackAt: callbackTime,
      notes: "Client asked to call after 5 PM",
    });

    expect(res.status).toBe(200);
    const body: any = await res.json();
    expect(body.success).toBe(true);

    const updated = await d1.db.select().from(schema.orders).where(eq(schema.orders.id, "ord-callback")).get();
    expect(updated?.callAttemptsCount).toBe(1);
    expect(updated?.lastCallOutcome).toBe("callback_scheduled");
    expect(updated?.nextCallbackAt).toBe(callbackTime);
    expect(updated?.notes).toBe("Client asked to call after 5 PM");
    expect(updated?.lockedByAgentId).toBeNull(); // lock released
  });

  it("submits confirmed outcome, advances status to confirmed, and records agent commission", async () => {
    await d1.db.insert(schema.orders).values({
      id: "ord-confirm",
      orderNumber: "ORD-CONF",
      customerId: "cust-1",
      customerName: "Karim Meziani",
      phone: "0555123456",
      price: 5000,
      status: "new",
      callAttemptsCount: 0,
      lockedByAgentId: "staff_1",
      lockedAt: new Date().toISOString(),
      createdAt: T0,
      updatedAt: T0,
    });

    const res = await jsonRequest(app, "POST", "/api/orders/confirm-queue/ord-confirm/outcome", {
      outcome: "confirmed",
      notes: "Confirmed by Karim on mobile",
      address: "Rue Didouche Mourad 12",
    });

    expect(res.status).toBe(200);

    const updated = await d1.db.select().from(schema.orders).where(eq(schema.orders.id, "ord-confirm")).get();
    expect(updated?.status).toBe("confirmed");
    expect(updated?.callAttemptsCount).toBe(1);
    expect(updated?.lastCallOutcome).toBe("confirmed");
    expect(updated?.assignedAgentId).toBe("staff_1");
    expect(updated?.address).toBe("Rue Didouche Mourad 12");
    expect(updated?.lockedByAgentId).toBeNull();

    // Check stats endpoint reflects confirmed order & 100 DZD commission
    const statsRes = await app.request("/api/orders/confirm-queue/stats");
    expect(statsRes.status).toBe(200);
    const statsBody: any = await statsRes.json();
    expect(statsBody.data.today.confirmedCount).toBe(1);
    expect(statsBody.data.today.earnedCommission).toBe(100);
  });

  it("releases agent lock on order", async () => {
    await d1.db.insert(schema.orders).values({
      id: "ord-lock-test",
      orderNumber: "ORD-LCK",
      customerId: "cust-1",
      customerName: "Karim Meziani",
      phone: "0555123456",
      price: 2000,
      status: "new",
      lockedByAgentId: "staff_1",
      lockedAt: new Date().toISOString(),
      createdAt: T0,
      updatedAt: T0,
    });

    const res = await jsonRequest(app, "POST", "/api/orders/confirm-queue/ord-lock-test/release", {});
    expect(res.status).toBe(200);

    const updated = await d1.db.select().from(schema.orders).where(eq(schema.orders.id, "ord-lock-test")).get();
    expect(updated?.lockedByAgentId).toBeNull();
    expect(updated?.lockedAt).toBeNull();
  });
});
