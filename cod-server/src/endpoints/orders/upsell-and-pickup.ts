/**
 * Stop-Desk Auto-Pickup WhatsApp Reminder, 1-Click Post-Purchase Upsell,
 * and Duplicate-Phone Pixel Guard.
 */
import { z } from "@hono/zod-openapi";
import { and, eq, gte } from "drizzle-orm";
import type { Context } from "hono";
import type { AppContext } from "@/types";
import { getDb, type AppDb } from "@/db";
import {
  orderProducts,
  orders,
  pickupReminders,
  products,
  productUpsells,
  shipments,
} from "@/db/schema";
import { defineRoute } from "@/lib/route-builder";
import { NotFoundError, ValidationError } from "@/lib/errors/classes";
import { SCOPES } from "../../../../cod-shared/rbac/scopes";
import { normalizeAlgerianPhone } from "../../../../cod-shared/phone/algeria";
import { reserveOrderStock } from "@/services/inventory";

export async function signUpsellToken(
  secret: string,
  orderId: string,
  ttlSeconds = 600,
): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = btoa(JSON.stringify({ orderId, exp }));
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sigBuf = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payload),
  );
  const sig = btoa(String.fromCharCode(...new Uint8Array(sigBuf)));
  return `${payload}.${sig}`;
}

export async function verifyUpsellToken(
  secret: string,
  token: string,
  expectedOrderId: string,
): Promise<boolean> {
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"],
  );
  let sigBytes: Uint8Array;
  try {
    sigBytes = Uint8Array.from(atob(sig), (ch) => ch.charCodeAt(0));
  } catch {
    return false;
  }
  const valid = await crypto.subtle.verify(
    "HMAC",
    key,
    sigBytes,
    new TextEncoder().encode(payload),
  );
  if (!valid) return false;

  try {
    const data = JSON.parse(atob(payload)) as { orderId?: string; exp?: number };
    return (
      data.orderId === expectedOrderId &&
      typeof data.exp === "number" &&
      data.exp >= Math.floor(Date.now() / 1000)
    );
  } catch {
    return false;
  }
}

export async function detectDuplicateSuspect(
  db: AppDb,
  params: { phone: string; windowHours?: number },
): Promise<{ isDuplicateSuspect: boolean; suppressAdPixel: boolean }> {
  const normalized = normalizeAlgerianPhone(params.phone);
  const hours = params.windowHours ?? 24;
  const since = new Date(Date.now() - hours * 3600 * 1000).toISOString();

  const recent = await db
    .select({ id: orders.id })
    .from(orders)
    .where(and(eq(orders.phone, normalized), gte(orders.createdAt, since)))
    .get();

  if (recent) {
    return { isDuplicateSuspect: true, suppressAdPixel: true };
  }
  return { isDuplicateSuspect: false, suppressAdPixel: false };
}

export async function sendIdempotentPickupReminder(
  db: AppDb,
  params: {
    orderId: string;
    trackingNumber?: string | null;
    deskLocation?: string | null;
  },
): Promise<{ sent: boolean; mapsUrl: string; message: string }> {
  const idempotencyKey = `pickup_reminder:${params.orderId}`;
  const existing = await db
    .select({ id: pickupReminders.id })
    .from(pickupReminders)
    .where(eq(pickupReminders.idempotencyKey, idempotencyKey))
    .get();

  const order = await db
    .select()
    .from(orders)
    .where(eq(orders.id, params.orderId))
    .get();
  if (!order) throw new NotFoundError("Order", params.orderId);

  const location =
    params.deskLocation?.trim() || order.city || order.address || "Algeria";
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
  const tracking = params.trackingNumber?.trim() || order.orderNumber;
  const message = `مرحباً ${order.customerName}، طردك رقم ${tracking} وصل إلى مكتب التوصيل (${location}). يمكنك استلامه الآن. الموقع على الخريطة: ${mapsUrl}`;

  if (existing) {
    return { sent: false, mapsUrl, message };
  }

  await db
    .insert(pickupReminders)
    .values({
      id: `prem_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`,
      orderId: params.orderId,
      idempotencyKey,
      trackingNumber: tracking,
      deskLocation: location,
      sentAt: new Date().toISOString(),
    })
    .run();

  return { sent: true, mapsUrl, message };
}

export async function postPurchaseUpsellHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const orderId = c.req.param("id") ?? "";
  const body = z
    .object({
      upsellToken: z.string().min(1),
      productId: z.string().min(1),
      variantId: z.string().nullable().optional(),
      quantity: z.number().int().min(1).max(10).default(1),
    })
    .parse(await c.req.json());

  const secret = c.env.MCP_LOGIN_TICKET_SECRET ?? "wocart-upsell-secret";
  const ok = await verifyUpsellToken(secret, body.upsellToken, orderId);
  if (!ok) {
    throw new ValidationError("Invalid or expired upsell token");
  }

  const order = await db.select().from(orders).where(eq(orders.id, orderId)).get();
  if (!order) throw new NotFoundError("Order", orderId);

  const upsellProduct = await db
    .select()
    .from(products)
    .where(eq(products.id, body.productId))
    .get();
  if (!upsellProduct) throw new NotFoundError("Product", body.productId);

  const upsellCfg = await db
    .select()
    .from(productUpsells)
    .where(eq(productUpsells.upsellProductId, body.productId))
    .get();

  const unitPrice =
    upsellCfg && upsellCfg.upsellPriceDzd > 0
      ? upsellCfg.upsellPriceDzd
      : upsellProduct.price;
  const lineTotal = unitPrice * body.quantity;
  const itemId = `op_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;

  await db
    .insert(orderProducts)
    .values({
      id: itemId,
      orderId,
      productId: upsellProduct.id,
      productName: upsellProduct.name,
      variantId: body.variantId ?? null,
      variantLabel: null,
      sku: upsellProduct.sku,
      quantity: body.quantity,
      pricePerUnit: unitPrice,
      discount: 0,
      lineTotal,
      createdAt: new Date().toISOString(),
    })
    .run();

  await reserveOrderStock(db, {
    orderId,
    items: [
      {
        itemId,
        productId: upsellProduct.id,
        variantId: body.variantId ?? null,
        quantity: body.quantity,
      },
    ],
  });

  const nextPrice = order.price + lineTotal;
  await db
    .update(orders)
    .set({ price: nextPrice, updatedAt: new Date().toISOString() })
    .where(eq(orders.id, orderId))
    .run();

  return c.json({
    success: true,
    data: {
      orderId,
      addedAmountDzd: lineTotal,
      newTotalDzd: nextPrice,
      suppressAdPixel: order.suppressAdPixel,
    },
  });
}

export async function pickupReminderHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const orderId = c.req.param("id") ?? "";
  const ship = await db
    .select()
    .from(shipments)
    .where(eq(shipments.orderId, orderId))
    .get();

  const result = await sendIdempotentPickupReminder(db, {
    orderId,
    trackingNumber: ship?.carrierParcelId ?? ship?.trackingNumber ?? null,
    deskLocation: ship?.stationCode ?? null,
  });

  return c.json({ success: true, data: result });
}

export const postPurchaseUpsellRoute = defineRoute({
  method: "post",
  path: "/{id}/post-purchase-upsell",
  auth: { scope: SCOPES.ORDERS_UPDATE },
  tags: ["Orders"],
  summary: "Append a 1-click post-purchase upsell item to an order",
  operationId: "applyPostPurchaseUpsell",
  params: z.object({ id: z.string() }),
  responses: {
    200: {
      description: "Upsell item added",
      content: { "application/json": { schema: z.object({ success: z.boolean(), data: z.any() }) } },
    },
  },
  handler: postPurchaseUpsellHandler,
});

export const pickupReminderRoute = defineRoute({
  method: "post",
  path: "/{id}/pickup-reminder",
  auth: { scope: SCOPES.ORDERS_UPDATE },
  tags: ["Orders"],
  summary: "Send idempotent Stop-Desk WhatsApp pickup reminder with Google Maps link",
  operationId: "sendOrderPickupReminder",
  params: z.object({ id: z.string() }),
  responses: {
    200: {
      description: "Reminder recorded/dispatched",
      content: { "application/json": { schema: z.object({ success: z.boolean(), data: z.any() }) } },
    },
  },
  handler: pickupReminderHandler,
});
