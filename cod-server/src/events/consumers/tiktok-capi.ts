/**
 * TikTok Events API (Server-Side CAPI) Consumer.
 * Fires `CompletePayment` when an order reaches the merchant's configured stage
 * (`order_created` | `order_confirmed` | `order_delivered`).
 */
import { eq } from "drizzle-orm";
import { adChannelConfigs, orders } from "@/db/schema";
import type { BusinessEvent } from "../../../../cod-shared/events/log";
import type { ConsumerKind } from "./kind";

export const TIKTOK_CAPI_KIND = "tiktok_capi";
const TIKTOK_ENDPOINT = "https://business-api.tiktok.com/open_api/v1.3/event/track/";

async function sha256Hex(raw: string): Promise<string> {
  const normalized = raw.trim().toLowerCase();
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(normalized));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function normaliseDzPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "").replace(/^0+/, "");
  return digits.startsWith("213") ? `+${digits}` : `+213${digits}`;
}

function matchesTrigger(eventType: BusinessEvent["type"], triggerOn: string): boolean {
  if (triggerOn === "order_created") return eventType === "order.created";
  if (triggerOn === "order_confirmed") return eventType === "order.confirmed";
  if (triggerOn === "order_delivered") return eventType === "shipment.delivered";
  return false;
}

export async function sendTikTokEvent(
  fetchImpl: typeof fetch,
  params: {
    pixelId: string;
    accessToken: string;
    testEventCode?: string | null;
    eventId: string;
    eventName?: "CompletePayment" | "ViewContent" | "InitiateCheckout" | "PlaceAnOrder";
    eventSourceUrl?: string | null;
    eventTimeSec: number;
    phone?: string | null;
    customerName?: string | null;
    value: number;
    ip?: string | null;
    userAgent?: string | null;
    ttclid?: string | null;
  },
): Promise<{ ok: boolean; status: number; body: string }> {
  const hashedPhone = params.phone ? await sha256Hex(normaliseDzPhone(params.phone)) : undefined;
  const hashedExternalId = params.customerName ? await sha256Hex(params.customerName) : undefined;

  const payload: Record<string, unknown> = {
    event_source: "web",
    event_source_id: params.pixelId,
    ...(params.testEventCode ? { test_event_code: params.testEventCode } : {}),
    data: [
      {
        event: params.eventName ?? "CompletePayment",
        event_id: params.eventId,
        event_time: params.eventTimeSec,
        ...(params.eventSourceUrl ? { page: { url: params.eventSourceUrl } } : {}),
        user: {
          ...(hashedPhone ? { phone: hashedPhone } : {}),
          ...(hashedExternalId ? { external_id: hashedExternalId } : {}),
          ...(params.ttclid ? { ttclid: params.ttclid } : {}),
          ...(params.ip ? { ip: params.ip } : {}),
          ...(params.userAgent ? { user_agent: params.userAgent } : {}),
        },
        properties: {
          currency: "DZD",
          value: params.value,
        },
      },
    ],
  };

  const res = await fetchImpl(TIKTOK_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Access-Token": params.accessToken,
    },
    body: JSON.stringify(payload),
  });
  const text = await res.text().catch(() => "");
  return { ok: res.ok, status: res.status, body: text };
}

export const tiktokCapi: ConsumerKind = {
  kind: TIKTOK_CAPI_KIND,
  cost: { external: 1, services: 4 },

  async deliver({ deliveryId, event, db, fetch }) {
    if (!("order" in event.data)) {
      return { kind: "skipped", reason: `${event.type} has no order payload` };
    }

    const cfg = await db
      .select()
      .from(adChannelConfigs)
      .where(eq(adChannelConfigs.channel, "tiktok"))
      .get();

    if (!cfg || !cfg.enabled || !cfg.pixelId || !cfg.accessToken) {
      return { kind: "skipped", reason: "TikTok Events API is not enabled or configured" };
    }

    if (!matchesTrigger(event.type, cfg.triggerOn)) {
      return { kind: "skipped", reason: `TikTok trigger is set to ${cfg.triggerOn}` };
    }

    const order = event.data.order;
    const row = await db
      .select({
        phone: orders.phone,
        customerName: orders.customerName,
        codAmount: orders.codAmount,
        ipAddress: orders.ipAddress,
        userAgent: orders.userAgent,
        ttclid: orders.ttclid,
        capiEventId: orders.capiEventId,
      })
      .from(orders)
      .where(eq(orders.id, order.id))
      .get();

    if (!row) return { kind: "skipped", reason: "Order not found" };

    const res = await sendTikTokEvent(fetch, {
      pixelId: cfg.pixelId,
      accessToken: cfg.accessToken,
      testEventCode: cfg.testEventCode,
      eventId: row.capiEventId ?? `${order.id}-${cfg.triggerOn}-${deliveryId}`,
      eventTimeSec: Math.floor(Date.parse(event.occurredAt) / 1000) || Math.floor(Date.now() / 1000),
      phone: row.phone,
      customerName: row.customerName,
      value: row.codAmount,
      ip: row.ipAddress,
      userAgent: row.userAgent,
      ttclid: row.ttclid,
    });

    if (res.ok) return { kind: "delivered" };
    if (res.status >= 500 || res.status === 429) {
      return { kind: "retry", error: `TikTok API HTTP ${res.status}: ${res.body.slice(0, 200)}` };
    }
    return { kind: "reject", error: `TikTok API HTTP ${res.status}: ${res.body.slice(0, 200)}` };
  },
};
