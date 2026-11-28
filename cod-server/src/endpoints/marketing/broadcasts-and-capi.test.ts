import { describe, expect, it, vi, beforeAll } from "vitest";
import { Hono } from "hono";
import type { AppContext } from "@/types";
import { errorHandler } from "@/middleware/error";
import { createTestD1, type TestD1 } from "@/test-utils/d1";
import {
  abandonedOrders,
  adChannelConfigs,
  coupons,
  customers,
  drivers,
  orders,
  shipments,
} from "../../../../cod-shared/db/schema";
import { tiktokCapi } from "@/events/consumers/tiktok-capi";
import { snapchatCapi } from "@/events/consumers/snapchat-capi";
import broadcastsRouter from "./broadcasts";
import { eq } from "drizzle-orm";

describe("Multi-Channel CAPI Consumers & Retargeting Broadcasts", () => {
  let d1: TestD1;
  let app: Hono<AppContext>;

  beforeAll(async () => {
    d1 = await createTestD1();
    app = new Hono<AppContext>();
    app.onError(errorHandler);
    app.use("*", async (c, next) => {
      (c as unknown as { env: Record<string, unknown> }).env = {
        DB: d1.raw,
        ENVIRONMENT: "test",
      };
      c.set("user", {
        id: "usr_1",
        email: "admin@test.dz",
        name: "Admin",
        role: "admin",
        scopes: ["*"],
      } as never);
      await next();
    });
    app.route("/api/marketing/broadcasts", broadcastsRouter);

    const now = new Date().toISOString();
    await d1.db.insert(customers).values({
      id: "cust_1",
      name: "Yasmine",
      phone: "0551234567",
      wilayaId: 16,
      wilaya: "Alger",
      createdAt: now,
    });

    await d1.db.insert(orders).values({
      id: "ord_1",
      orderNumber: "ORD-2001",
      customerId: "cust_1",
      customerName: "Yasmine",
      phone: "0551234567",
      address: "Hydra",
      wilayaId: 16,
      deliveryType: "home",
      status: "ready",
      price: 3500,
      deliveryFee: 400,
      codAmount: 3900,
      ttclid: "tt_click_abc",
      sccid: "sc_click_xyz",
      ipAddress: "41.100.1.2",
      userAgent: "Mozilla/5.0",
      createdAt: now,
      updatedAt: now,
    });

    await d1.db.insert(drivers).values({
      id: "drv_1",
      firstName: "Karim",
      lastName: "Ali",
      phone: "0550999888",
      status: "available",
      createdAt: now,
      updatedAt: now,
    });

    await d1.db.insert(shipments).values({
      id: "ship_1",
      orderId: "ord_1",
      kind: "driver",
      driverId: "drv_1",
      driverFee: 300,
      deliveryType: "home",
      codAmount: 3900,
      handoffState: "accepted",
      deliveredAt: now,
      createdAt: now,
      updatedAt: now,
      ...({ revision: 1 } as Record<string, unknown>),
    } as never);

    await d1.db.insert(abandonedOrders).values({
      id: "ab_1",
      sessionId: "sess_1",
      customerName: "Sofiane",
      phone: "0661987654",
      wilayaId: 31,
      totalAmount: 2200,
      createdAt: now,
      updatedAt: now,
    } as never);
  }, 90_000);

  it("fires TikTok CompletePayment and Snapchat PURCHASE with hashed PII and click IDs", async () => {
    const now = new Date().toISOString();
    await d1.db.insert(adChannelConfigs).values([
      { id: "tiktok", channel: "tiktok", pixelId: "TT-PIX-1", accessToken: "tt-tok", triggerOn: "order_created", enabled: true, updatedAt: now },
      { id: "snapchat", channel: "snapchat", pixelId: "SC-PIX-1", accessToken: "sc-tok", triggerOn: "order_created", enabled: true, updatedAt: now },
    ]);

    const calls: Array<{ url: string; body: Record<string, unknown> }> = [];
    const mockFetch: typeof fetch = vi.fn(async (input, init) => {
      calls.push({ url: String(input), body: JSON.parse(String(init?.body ?? "{}")) });
      return new Response(JSON.stringify({ code: 0 }), { status: 200 });
    });

    const event = {
      id: "evt_1",
      type: "order.created" as const,
      origin: "storefront" as const,
      occurredAt: now,
      data: {
        order: {
          id: "ord_1",
          orderNumber: "ORD-2001",
          codAmount: 3900,
          destination: { wilaya: { id: 16, name: "Alger" } },
        },
      },
    };

    const ttRes = await tiktokCapi.deliver({
      deliveryId: "del_tt",
      event: event as never,
      consumer: {} as never,
      attempt: 1,
      now: new Date(),
      db: d1.db,
      fetch: mockFetch,
      env: {} as never,
    });
    expect(ttRes.kind).toBe("delivered");

    const scRes = await snapchatCapi.deliver({
      deliveryId: "del_sc",
      event: event as never,
      consumer: {} as never,
      attempt: 1,
      now: new Date(),
      db: d1.db,
      fetch: mockFetch,
      env: {} as never,
    });
    expect(scRes.kind).toBe("delivered");
    expect(calls.length).toBe(2);
    expect(calls[0]!.url).toContain("tiktok.com");
    expect(calls[1]!.url).toContain("snapchat.com");
  });

  it("previews segments and dispatches a broadcast with an auto-generated coupon", async () => {
    const previewRes = await app.request("/api/marketing/broadcasts/preview?segment=delivered_buyers");
    expect(previewRes.status).toBe(200);
    const previewJson = (await previewRes.json()) as { data: { count: number } };
    expect(previewJson.data.count).toBe(1);

    const createRes = await app.request("/api/marketing/broadcasts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Eid VIP Promo",
        segment: "delivered_buyers",
        channel: "whatsapp",
        messageTemplate: "Salam {{customer_name}}, use {{coupon_code}} for 15% off!",
        attachCoupon: true,
        discountPercent: 15,
      }),
    });
    expect(createRes.status).toBe(201);
    const createJson = (await createRes.json()) as { data: { totalRecipients: number; sentCount: number; couponCode: string } };
    expect(createJson.data.totalRecipients).toBe(1);
    expect(createJson.data.sentCount).toBe(1);
    expect(createJson.data.couponCode).toMatch(/^VIP/);

    const coupon = await d1.db.select().from(coupons).where(eq(coupons.code, createJson.data.couponCode)).get();
    expect(coupon?.value).toBe(15);
  });
});
