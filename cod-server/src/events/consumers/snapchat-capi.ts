/**
 * Snapchat Conversions API (CAPI) Consumer.
 * Fires `PURCHASE` when an order reaches the merchant's configured stage
 * (`order_created` | `order_confirmed` | `order_delivered`).
 */
import { eq } from "drizzle-orm";
import { adChannelConfigs, orders } from "@/db/schema";
import type { BusinessEvent } from "../../../../cod-shared/events/log";
import type { ConsumerKind } from "./kind";

export const SNAPCHAT_CAPI_KIND = "snapchat_capi";
const SNAP_ENDPOINT = "https://tr.snapchat.com/v3/conversion";

async function sha256Hex(raw: string): Promise<string> {
  const normalized = raw.trim().toLowerCase();
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(normalized));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function normaliseDzPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "").replace(/^0+/, "");
  return digits.startsWith("213") ? digits : `213${digits}`;
}

function matchesTrigger(eventType: BusinessEvent["type"], triggerOn: string): boolean {
  if (triggerOn === "order_created") return eventType === "order.created";
  if (triggerOn === "order_confirmed") return eventType === "order.confirmed";
  if (triggerOn === "order_delivered") return eventType === "shipment.delivered";
  return false;
}

export async function sendSnapchatEvent(
  fetchImpl: typeof fetch,
  params: {
    pixelId: string;
    accessToken: string;
    eventId: string;
    eventTimeSec: number;
    phone?: string | null;
    value: number;
    ip?: string | null;
    userAgent?: string | null;
    sccid?: string | null;
  },
): Promise<{ ok: boolean; status: number; body: string }> {
  const hashedPhone = params.phone ? await sha256Hex(normaliseDzPhone(params.phone)) : undefined;

  const payload = {
    data: [
      {
        event_name: "PURCHASE",
        action_source: "WEB",
        event_id: params.eventId,
        event_time: params.eventTimeSec,
        user_data: {
          ...(hashedPhone ? { ph: [hashedPhone] } : {}),
          ...(params.ip ? { client_ip_address: params.ip } : {}),
          ...(params.userAgent ? { client_user_agent: params.userAgent } : {}),
          ...(params.sccid ? { sc_click_id: params.sccid } : {}),
        },
        custom_data: {
          currency: "DZD",
          value: params.value,
        },
      },
    ],
  };

  const url = `${SNAP_ENDPOINT}?pixel_id=${encodeURIComponent(params.pixelId)}`;
  const res = await fetchImpl(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${params.accessToken}`,
    },
    body: JSON.stringify(payload),
  });
  const text = await res.text().catch(() => "");
  return { ok: res.ok, status: res.status, body: text };
}

export const snapchatCapi: ConsumerKind = {
  kind: SNAPCHAT_CAPI_KIND,
  cost: { external: 1, services: 4 },

  async deliver({ deliveryId, event, db, fetch }) {
    if (!("order" in event.data)) {
      return { kind: "skipped", reason: `${event.type} has no order payload` };
    }

    const cfg = await db
      .select()
      .from(adChannelConfigs)
      .where(eq(adChannelConfigs.channel, "snapchat"))
      .get();

    if (!cfg || !cfg.enabled || !cfg.pixelId || !cfg.accessToken) {
      return { kind: "skipped", reason: "Snapchat CAPI is not enabled or configured" };
    }

    if (!matchesTrigger(event.type, cfg.triggerOn)) {
      return { kind: "skipped", reason: `Snapchat trigger is set to ${cfg.triggerOn}` };
    }

    const order = event.data.order;
    const row = await db
      .select({
        phone: orders.phone,
        codAmount: orders.codAmount,
        ipAddress: orders.ipAddress,
        userAgent: orders.userAgent,
        sccid: orders.sccid,
      })
      .from(orders)
      .where(eq(orders.id, order.id))
      .get();

    if (!row) return { kind: "skipped", reason: "Order not found" };

    const res = await sendSnapchatEvent(fetch, {
      pixelId: cfg.pixelId,
      accessToken: cfg.accessToken,
      eventId: `${order.id}-${cfg.triggerOn}-${deliveryId}`,
      eventTimeSec: Math.floor(Date.parse(event.occurredAt) / 1000) || Math.floor(Date.now() / 1000),
      phone: row.phone,
      value: row.codAmount,
      ip: row.ipAddress,
      userAgent: row.userAgent,
      sccid: row.sccid,
    });

    if (res.ok) return { kind: "delivered" };
    if (res.status >= 500 || res.status === 429) {
      return { kind: "retry", error: `Snapchat API HTTP ${res.status}: ${res.body.slice(0, 200)}` };
    }
    return { kind: "reject", error: `Snapchat API HTTP ${res.status}: ${res.body.slice(0, 200)}` };
  },
};
