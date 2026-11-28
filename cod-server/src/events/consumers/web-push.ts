/**
 * Web Push Event Consumer (`web_push`).
 * Sends native push notifications to subscribed merchant/staff devices
 * when `order.created` or `shipment.delivered` fires.
 */
import { eq } from "drizzle-orm";
import { orders, pushSubscriptions } from "@/db/schema";
import { sendWebPush } from "@/lib/web-push";
import type { ConsumerKind } from "./kind";

export const WEB_PUSH_KIND = "web_push";

export const webPushConsumer: ConsumerKind = {
  kind: WEB_PUSH_KIND,
  cost: { external: 5, services: 4 },

  async deliver({ event, db, fetch, env }) {
    if (!env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_KEY) {
      return { kind: "skipped", reason: "VAPID keys are not configured" };
    }
    if (event.type !== "order.created" && event.type !== "shipment.delivered") {
      return { kind: "skipped", reason: `Unsupported event ${event.type}` };
    }
    if (!("order" in event.data)) {
      return { kind: "skipped", reason: "Missing order payload" };
    }

    const isNewOrder = event.type === "order.created";
    const subs = await db
      .select()
      .from(pushSubscriptions)
      .where(isNewOrder ? eq(pushSubscriptions.notifyNewOrder, true) : eq(pushSubscriptions.notifyDelivered, true))
      .all();

    if (subs.length === 0) {
      return { kind: "skipped", reason: "No subscribed devices" };
    }

    const order = event.data.order;
    const orderRow = await db.select({ codAmount: orders.codAmount }).from(orders).where(eq(orders.id, order.id)).get();
    const formattedAmount = new Intl.NumberFormat("fr-DZ").format(orderRow?.codAmount ?? 0);
    const wilayaName = order.destination?.wilaya?.name ?? "";

    const payload = isNewOrder
      ? {
          title: `طلب جديد #${order.number}`,
          body: `${formattedAmount} د.ج${wilayaName ? ` (${wilayaName})` : ""}`,
          url: "/orders",
          tag: `order-${order.id}`,
        }
      : {
          title: `تم تسليم الطلب #${order.number}`,
          body: `${formattedAmount} د.ج${wilayaName ? ` (${wilayaName})` : ""}`,
          url: "/orders",
          tag: `delivered-${order.id}`,
        };

    const vapid = {
      publicKey: env.VAPID_PUBLIC_KEY,
      privateKey: env.VAPID_PRIVATE_KEY,
      subject: env.VAPID_SUBJECT ?? "mailto:notifications@wocart.dz",
    };

    let deliveredAny = false;
    for (const sub of subs) {
      const res = await sendWebPush(fetch, sub, payload, vapid).catch(() => ({
        ok: false,
        status: 500,
        gone: false,
      }));
      if (res.ok) {
        deliveredAny = true;
      } else if (res.gone) {
        await db.delete(pushSubscriptions).where(eq(pushSubscriptions.id, sub.id));
      }
    }

    return deliveredAny ? { kind: "delivered" } : { kind: "retry", error: "All push deliveries failed" };
  },
};
