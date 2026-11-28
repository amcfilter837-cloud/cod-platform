/**
 * Google Sheets Consumer Integration Tests:
 * Verifies event delivery to Google Sheets webhook, Algerian COD column formatting,
 * retries, and skip conditions.
 */

import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { asc, eq } from "drizzle-orm";
import { createTestD1, type TestD1 } from "@/test-utils/d1";
import { sampleOrder } from "@/test-utils/events";
import * as schema from "@/db/schema";
import type { Env } from "@/types";
import { drain } from "@/events/drain";
import { recordEvent } from "../../../../cod-shared/events/record";
import { googleSheets } from "./google-sheets";
import { GOOGLE_SHEETS_CONSUMER_ID } from "../../../../cod-shared/events/google-sheets";

const T0 = new Date("2026-11-16T10:00:00.000Z");
const OLD = "2026-01-01T00:00:00.000Z";
const WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbx_test/exec";

let d1: TestD1;
let answer: () => Response | Promise<Response>;
const sent: Array<{ url: string; body: any }> = [];

beforeAll(async () => {
  d1 = await createTestD1();
}, 120_000);
afterAll(async () => d1?.dispose());

beforeEach(async () => {
  for (const table of [
    schema.storeGoogleSheetsConfig,
    schema.eventDeliveryAttempts,
    schema.eventDeliveries,
    schema.eventConsumers,
    schema.businessEvents,
    schema.stores,
  ]) {
    await d1.db.delete(table);
  }

  await d1.db.insert(schema.stores).values({
    id: "s1",
    name: "Store",
    lang: "ar",
    createdAt: OLD,
    updatedAt: OLD,
  });

  sent.length = 0;
  answer = () => Response.json({ status: "success" }, { status: 200 });

  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    sent.push({ url, body: JSON.parse(String(init.body)) });
    return answer();
  });

  // Setup Google Sheets consumer and config
  await d1.db.insert(schema.eventConsumers).values({
    id: GOOGLE_SHEETS_CONSUMER_ID,
    kind: "google_sheets",
    name: "Google Sheets",
    enabled: true,
    subscription: '["order.created","order.updated","order.confirmed"]',
    settings: "{}",
    createdAt: OLD,
    updatedAt: OLD,
  });

  await d1.db.insert(schema.storeGoogleSheetsConfig).values({
    consumerId: GOOGLE_SHEETS_CONSUMER_ID,
    webhookUrl: WEBHOOK_URL,
    tabName: "Orders",
    enabled: true,
    syncOnStatusChange: true,
    lastSyncedAt: null,
    createdAt: OLD,
    updatedAt: OLD,
  });
});

afterEach(() => vi.unstubAllGlobals());

const record = (orderId: string, type: "order.created" | "order.confirmed" = "order.created") =>
  d1.db.batch([
    type === "order.created"
      ? recordEvent(d1.db, {
          type,
          subjectId: orderId,
          orderId,
          occurredAt: T0.toISOString(),
          actor: { kind: "shopper", id: null, name: null },
          origin: "storefront",
          data: { order: { ...sampleOrder, id: orderId } },
        })
      : recordEvent(d1.db, {
          type,
          subjectId: orderId,
          orderId,
          occurredAt: T0.toISOString(),
          actor: { kind: "staff", id: "u1", name: "Admin" },
          origin: "dashboard",
          data: { order: { ...sampleOrder, id: orderId, status: "confirmed" }, previousStatus: "new" },
        }),
  ]);

const run = (now: Date) =>
  drain({ DB: d1.raw, EVENTS_QUEUE: { send: async () => {} } } as unknown as Env, {
    now: () => now,
  });

describe("Google Sheets Consumer", () => {
  it("delivers order.created event to Google Sheets webhook with Algerian COD columns", async () => {
    await record("ord_1");
    const report = await run(T0);

    expect(report.fannedOut).toBe(1);
    expect(report.attempts.delivered).toBe(1);
    expect(sent).toHaveLength(1);

    const call = sent[0];
    expect(call.url).toBe(WEBHOOK_URL);
    expect(call.body.action).toBe("sync_order");
    expect(call.body.tabName).toBe("Orders");
    expect(call.body.row.orderNumber).toBe(`#${sampleOrder.number}`);
    expect(call.body.row.customerName).toBe(sampleOrder.customer.name);
    expect(call.body.row.phone).toBe(sampleOrder.customer.phone);
    expect(call.body.row.wilaya).toContain(sampleOrder.destination.wilaya!.name);
    expect(call.body.row.commune).toBe(sampleOrder.destination.commune!.name);
    expect(call.body.row.deliveryType).toBe("Home");
    expect(call.body.values).toHaveLength(12);

    const config = await d1.db
      .select()
      .from(schema.storeGoogleSheetsConfig)
      .where(eq(schema.storeGoogleSheetsConfig.consumerId, GOOGLE_SHEETS_CONSUMER_ID))
      .get();
    expect(config?.lastSyncedAt).toBe(T0.toISOString());
  });

  it("retries on HTTP 500 error from the webhook", async () => {
    answer = () => Response.json({ status: "error", message: "Sheets error" }, { status: 500 });

    await record("ord_2");
    const report = await run(T0);

    expect(report.attempts.retry).toBe(1);

    const deliveries = await d1.db.select().from(schema.eventDeliveries).all();
    expect(deliveries[0].state).toBe("due");
    expect(deliveries[0].attempts).toBe(1);
    expect(deliveries[0].lastError).toContain("500");
  });

  it("skips delivery when Google Sheets integration is disabled", async () => {
    await d1.db
      .update(schema.storeGoogleSheetsConfig)
      .set({ enabled: false })
      .where(eq(schema.storeGoogleSheetsConfig.consumerId, GOOGLE_SHEETS_CONSUMER_ID));

    await record("ord_3");
    const report = await run(T0);

    expect(report.attempts.skipped).toBe(1);
    expect(sent).toHaveLength(0);

    const deliveries = await d1.db.select().from(schema.eventDeliveries).all();
    expect(deliveries[0].state).toBe("skipped");
  });
});
