/**
 * WhatsApp Automation & Event Consumer E2E Tests:
 * Verifies provider settings, masking, test message dispatch, event notifications
 * (order.created & shipment.dispatched), and abandoned cart recovery sweep.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";
import { OpenAPIHono } from "@hono/zod-openapi";
import { eq } from "drizzle-orm";
import { createTestD1, type TestD1 } from "@/test-utils/d1";
import { TEST_MEDIA_VARS } from "@/test-utils/media";
import { signIn } from "@/test-utils/sign-in";
import { errorHandler } from "@/middleware/error";
import { openApiValidationHook } from "@/openapi/validation-hook";
import type { AppContext, Env } from "@/types";
import * as schema from "@/db/schema";
import appsRouter from "./routes";
import { WHATSAPP_CONSUMER_ID } from "../../../../cod-shared/whatsapp-automation/model";
import { drain } from "@/events/drain";
import { sampleOrder } from "@/test-utils/events";
import { recordEvent } from "../../../../cod-shared/events/record";
import { sweepAbandonedWhatsAppRecovery } from "../../../../cod-shared/queries/abandoned-orders";

let harness: TestD1;
let app: OpenAPIHono<AppContext>;
const STORE_ID = "store_wa_auto_test";
const NOW = () => new Date().toISOString();

const sentRequests: Array<{ url: string; body: any; headers: any }> = [];

function staff(scopes: string[]) {
  return {
    id: "staff_wa_01",
    email: "staff@example.com",
    name: "Staff User",
    role: "staff",
    status: "active",
    apiKey: "cod_staff_key",
    scopes,
  } as never;
}

function mountWith(scopes: string[]) {
  const instance = new OpenAPIHono<AppContext>({ defaultHook: openApiValidationHook });
  instance.use("*", async (c, next) => {
    c.env = { DB: harness.raw, ...TEST_MEDIA_VARS } as never;
    signIn(c, staff(scopes));
    await next();
  });
  instance.onError(errorHandler);
  instance.route("/api/apps", appsRouter);
  return instance;
}

beforeAll(async () => {
  harness = await createTestD1();
  app = mountWith(["whatsapp-button:read", "whatsapp-button:manage"]);
}, 120_000);

afterAll(async () => {
  await harness?.dispose();
});

beforeEach(async () => {
  for (const table of [
    schema.storeWhatsappAutomationConfig,
    schema.abandonedOrders,
    schema.eventDeliveryAttempts,
    schema.eventDeliveries,
    schema.eventConsumers,
    schema.businessEvents,
    schema.stores,
  ]) {
    await harness.db.delete(table);
  }

  await harness.db.insert(schema.stores).values({
    id: STORE_ID,
    name: "Algeria COD Shop",
    lang: "ar",
    createdAt: NOW(),
    updatedAt: NOW(),
  });

  await harness.db.insert(schema.eventConsumers).values({
    id: WHATSAPP_CONSUMER_ID,
    kind: "whatsapp",
    name: "WhatsApp Automated Notifications",
    enabled: true,
    subscription: JSON.stringify([
      "order.created",
      "shipment.handed_off",
      "shipment.out_for_delivery",
      "shipment.dispatched",
    ]),
    settings: "{}",
    createdAt: NOW(),
    updatedAt: NOW(),
  });

  sentRequests.length = 0;
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    sentRequests.push({
      url,
      body: init?.body ? JSON.parse(String(init.body)) : null,
      headers: init?.headers,
    });
    return Response.json({ id: "mock_msg_123", success: true });
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("GET /api/apps/whatsapp-button/automation", () => {
  it("returns default provider settings and localized templates when none configured", async () => {
    const res = await app.request("/api/apps/whatsapp-button/automation");
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.provider).toBe("meta");
    expect(body.data.orderCreatedEnabled).toBe(true);
    expect(body.data.templates.order_created.ar).toContain("{{order_number}}");
    expect(body.data.templates.abandoned_recovery.ar).toContain("{{recovery_link}}");
  });
});

describe("PUT /api/apps/whatsapp-button/automation", () => {
  it("saves provider settings, masks token in response, and updates consumer state", async () => {
    const res = await app.request("/api/apps/whatsapp-button/automation", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        provider: "green_api",
        instanceId: "1101823920",
        accessToken: "my_super_secret_token_xyz123",
        orderCreatedEnabled: true,
        shipmentDispatchedEnabled: true,
        abandonedRecoveryEnabled: true,
        templates: {
          order_created: {
            ar: "شكرا لطلبك رقم {{order_number}} من {{store_name}}",
            fr: "Merci pour votre commande {{order_number}}",
            en: "Thank you for your order {{order_number}}",
          },
          shipment_dispatched: {
            ar: "تم شحن طلبيتك {{order_number}}! التتبع: {{tracking_url}}",
            fr: "Votre colis {{order_number}} est en route: {{tracking_url}}",
            en: "Your package {{order_number}} has been dispatched: {{tracking_url}}",
          },
          abandoned_recovery: {
            ar: "مرحبا {{customer_name}}، أكمل طلبك من هنا: {{recovery_link}}",
            fr: "Bonjour {{customer_name}}, complétez ici: {{recovery_link}}",
            en: "Hello {{customer_name}}, complete here: {{recovery_link}}",
          },
        },
      }),
    });

    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.provider).toBe("green_api");
    expect(body.data.instanceId).toBe("1101823920");
    expect(body.data.accessToken).toBeUndefined(); // Plaintext token never exposed
    expect(body.data.accessTokenMasked).toBe("••••z123");
    expect(body.data.orderCreatedEnabled).toBe(true);

    // Verify plaintext token is safely in D1
    const stored = await harness.db
      .select()
      .from(schema.storeWhatsappAutomationConfig)
      .where(eq(schema.storeWhatsappAutomationConfig.id, "default"))
      .get();

    expect(stored?.accessToken).toBe("my_super_secret_token_xyz123");
    expect(stored?.orderCreatedEnabled).toBe(true);

    // Verify event_consumers row was enabled
    const consumer = await harness.db
      .select()
      .from(schema.eventConsumers)
      .where(eq(schema.eventConsumers.id, WHATSAPP_CONSUMER_ID))
      .get();
    expect(consumer?.enabled).toBe(true);
  });
});

describe("POST /api/apps/whatsapp-button/test", () => {
  it("sends a test message with interpolated sample variables to the specified phone", async () => {
    // Configure provider first
    await harness.db.insert(schema.storeWhatsappAutomationConfig).values({
      id: "default",
      provider: "green_api",
      instanceId: "1101823920",
      accessToken: "token_abc_123",
      orderCreatedEnabled: true,
      shipmentDispatchedEnabled: true,
      abandonedRecoveryEnabled: true,
      templatesJson: JSON.stringify({
        order_created: {
          ar: "رسالة تجريبية للطلب {{order_number}} بمبلغ {{total_price}}",
          fr: "Test {{order_number}}",
          en: "Test {{order_number}}",
        },
        shipment_dispatched: { ar: "Test", fr: "Test", en: "Test" },
        abandoned_recovery: { ar: "Test", fr: "Test", en: "Test" },
      }),
      createdAt: NOW(),
      updatedAt: NOW(),
    });

    const res = await app.request("/api/apps/whatsapp-button/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        toPhone: "0550123456",
        notificationType: "order_created",
        language: "ar",
      }),
    });

    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.recipient).toBe("213550123456");
    expect(body.data.message).toContain("3500");
    expect(body.data.message).toContain("1088");

    expect(sentRequests.length).toBe(1);
    expect(sentRequests[0].url).toContain("1101823920/sendMessage/token_abc_123");
    expect(sentRequests[0].body.chatId).toBe("213550123456@c.us");
    expect(sentRequests[0].body.message).toContain("3500");
  });
});

describe("WhatsApp Event Consumer (drain)", () => {
  it("automatically dispatches WhatsApp message on order.created event", async () => {
    await harness.db.insert(schema.storeWhatsappAutomationConfig).values({
      id: "default",
      provider: "green_api",
      instanceId: "1101823920",
      accessToken: "token_abc_123",
      orderCreatedEnabled: true,
      shipmentDispatchedEnabled: false,
      abandonedRecoveryEnabled: false,
      templatesJson: JSON.stringify({
        order_created: {
          ar: "مرحبا {{customer_name}}، طلبك {{order_number}} بمبلغ {{total_price}} مسجل!",
          fr: "Test",
          en: "Test",
        },
        shipment_dispatched: { ar: "Test", fr: "Test", en: "Test" },
        abandoned_recovery: { ar: "Test", fr: "Test", en: "Test" },
      }),
      createdAt: NOW(),
      updatedAt: NOW(),
    });

    // Record an order.created event
    await harness.db.batch([
      recordEvent(harness.db, {
        type: "order.created",
        subjectId: "ord_101",
        orderId: "ord_101",
        occurredAt: NOW(),
        actor: { kind: "shopper", id: null, name: null },
        origin: "storefront",
        data: {
          order: {
            ...sampleOrder,
            id: "ord_101",
            number: "DZ-101",
            customer: { id: "c1", name: "سفيان بن عيسى", phone: "0661998877", email: null },
            total: { amount: "6500.00", currency: "DZD" },
            lines: [
              {
                id: "l1",
                productId: "p1",
                variantId: null,
                name: "عطر فاخر",
                variantLabel: null,
                sku: null,
                quantity: 1,
                unitPrice: { amount: "6500.00", currency: "DZD" },
                discount: { amount: "0.00", currency: "DZD" },
                total: { amount: "6500.00", currency: "DZD" },
                gift: false,
                offer: null,
                returnedQuantity: 0,
              },
            ],
          },
        },
      }),
    ]);

    const env = { DB: harness.raw } as Env;
    await drain(env);

    expect(sentRequests.length).toBe(1);
    expect(sentRequests[0].body.chatId).toBe("213661998877@c.us");
    expect(sentRequests[0].body.message).toContain("سفيان بن عيسى");
    expect(sentRequests[0].body.message).toContain("DZ-101");
    expect(sentRequests[0].body.message).toContain("6500");
  });
});

describe("sweepAbandonedWhatsAppRecovery", () => {
  it("dispatches recovery WhatsApp messages for 30m+ abandoned carts and marks recovery_sent_at", async () => {
    await harness.db.insert(schema.storeWhatsappAutomationConfig).values({
      id: "default",
      provider: "green_api",
      instanceId: "1101823920",
      accessToken: "token_abc_123",
      orderCreatedEnabled: false,
      shipmentDispatchedEnabled: false,
      abandonedRecoveryEnabled: true,
      templatesJson: JSON.stringify({
        order_created: { ar: "Test", fr: "Test", en: "Test" },
        shipment_dispatched: { ar: "Test", fr: "Test", en: "Test" },
        abandoned_recovery: {
          ar: "سلام {{customer_name}}، لاحظنا أنك نسيت {{product_name}}. أكمل طلبك هنا: {{recovery_link}}",
          fr: "Test",
          en: "Test",
        },
      }),
      createdAt: NOW(),
      updatedAt: NOW(),
    });

    const oldTimestamp = new Date(Date.now() - 45 * 60 * 1000).toISOString(); // 45 mins ago

    await harness.db.insert(schema.abandonedOrders).values({
      id: "ab_cart_1",
      sessionId: "sess_cart_abc",
      customerName: "كريم بلحاج",
      phone: "0770554433",
      productName: "ساعة يد ذكية",
      price: 5200,
      createdAt: oldTimestamp,
      updatedAt: oldTimestamp,
      recoverySentAt: null,
      recoveryAttempts: 0,
    });

    // Run sweep
    const count = await sweepAbandonedWhatsAppRecovery(
      harness.db,
      "https://mystore.dz",
      fetch,
    );

    expect(count).toBe(1);
    expect(sentRequests.length).toBe(1);
    expect(sentRequests[0].body.chatId).toBe("213770554433@c.us");
    expect(sentRequests[0].body.message).toContain("كريم بلحاج");
    expect(sentRequests[0].body.message).toContain("ساعة يد ذكية");
    expect(sentRequests[0].body.message).toContain("https://mystore.dz/checkout?session=sess_cart_abc");

    // Verify row marked
    const updated = await harness.db
      .select()
      .from(schema.abandonedOrders)
      .where(eq(schema.abandonedOrders.id, "ab_cart_1"))
      .get();

    expect(updated?.recoverySentAt).not.toBeNull();
    expect(updated?.recoveryAttempts).toBe(1);

    // Second run should skip already sent cart (deduplication)
    const secondCount = await sweepAbandonedWhatsAppRecovery(
      harness.db,
      "https://mystore.dz",
      fetch,
    );
    expect(secondCount).toBe(0);
    expect(sentRequests.length).toBe(1);
  });
});
