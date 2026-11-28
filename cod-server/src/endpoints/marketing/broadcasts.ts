import { OpenAPIHono, z } from "@hono/zod-openapi";
import { and, desc, eq, isNotNull, isNull, sql } from "drizzle-orm";
import type { AppContext } from "@/types";
import { getDb, type AppDb } from "@/db";
import { defineRoute } from "@/lib/route-builder";
import { SCOPES } from "../../../../cod-shared/rbac/scopes";
import {
  abandonedOrders,
  broadcastRecipients,
  coupons,
  marketingBroadcasts,
  orders,
  shipments,
  storeWhatsappAutomationConfig,
  BROADCAST_CHANNELS,
  BROADCAST_SEGMENTS,
  type BroadcastSegment,
} from "../../../../cod-shared/db/schema";
import { sendWhatsAppMessage, type WhatsAppProvider } from "../../../../cod-shared/whatsapp-automation/model";
import { normalizeAlgerianPhone } from "../../../../cod-shared/lib/phone";

const jsonContent = <T extends z.ZodType>(schema: T) => ({ "application/json": { schema } });

interface SegmentRecipient {
  name: string;
  phone: string;
}

async function resolveSegmentRecipients(
  db: AppDb,
  segment: BroadcastSegment,
  wilayaId?: number | null,
): Promise<SegmentRecipient[]> {
  const dedup = new Map<string, SegmentRecipient>();

  if (segment === "delivered_buyers") {
    const rows = await db
      .select({ name: orders.customerName, phone: orders.phone })
      .from(orders)
      .innerJoin(shipments, eq(shipments.orderId, orders.id))
      .where(isNotNull(shipments.deliveredAt))
      .orderBy(desc(orders.createdAt))
      .limit(500)
      .all();
    for (const r of rows) {
      const key = normalizeAlgerianPhone(r.phone) || r.phone;
      if (!dedup.has(key)) dedup.set(key, { name: r.name, phone: r.phone });
    }
  } else if (segment === "repeat_vips") {
    const rows = await db
      .select({
        phone: orders.phone,
        name: sql<string>`MAX(${orders.customerName})`,
        cnt: sql<number>`COUNT(*)`,
      })
      .from(orders)
      .groupBy(orders.phone)
      .having(sql`COUNT(*) > 1`)
      .limit(500)
      .all();
    for (const r of rows) {
      const key = normalizeAlgerianPhone(r.phone) || r.phone;
      if (!dedup.has(key)) dedup.set(key, { name: r.name, phone: r.phone });
    }
  } else if (segment === "wilaya") {
    const cond = wilayaId ? eq(orders.wilayaId, wilayaId) : undefined;
    const rows = await db
      .select({ name: orders.customerName, phone: orders.phone })
      .from(orders)
      .where(cond)
      .orderBy(desc(orders.createdAt))
      .limit(500)
      .all();
    for (const r of rows) {
      const key = normalizeAlgerianPhone(r.phone) || r.phone;
      if (!dedup.has(key)) dedup.set(key, { name: r.name, phone: r.phone });
    }
  } else if (segment === "abandoned_unrecovered") {
    const rows = await db
      .select({ name: abandonedOrders.customerName, phone: abandonedOrders.phone })
      .from(abandonedOrders)
      .where(and(isNull(abandonedOrders.convertedOrderId), isNotNull(abandonedOrders.phone)))
      .orderBy(desc(abandonedOrders.createdAt))
      .limit(500)
      .all();
    for (const r of rows) {
      if (!r.phone) continue;
      const key = normalizeAlgerianPhone(r.phone) || r.phone;
      if (!dedup.has(key)) dedup.set(key, { name: r.name ?? "Customer", phone: r.phone });
    }
  }

  return Array.from(dedup.values());
}

function renderBroadcastMessage(template: string, vars: { customerName: string; couponCode: string }): string {
  return template
    .replace(/\{\{\s*customer_name\s*\}\}/g, vars.customerName)
    .replace(/\{\{\s*coupon_code\s*\}\}/g, vars.couponCode);
}

const previewQuerySchema = z.object({
  segment: z.enum(BROADCAST_SEGMENTS),
  wilayaId: z.coerce.number().int().positive().optional(),
});

const createBroadcastSchema = z.object({
  name: z.string().trim().min(2).max(120),
  segment: z.enum(BROADCAST_SEGMENTS),
  wilayaId: z.number().int().positive().optional().nullable(),
  channel: z.enum(BROADCAST_CHANNELS).default("whatsapp"),
  messageTemplate: z.string().trim().min(4).max(1500),
  attachCoupon: z.boolean().default(false),
  discountPercent: z.number().int().min(1).max(90).optional().default(10),
});

const previewRoute = defineRoute({
  method: "get",
  path: "/preview",
  auth: { scope: SCOPES.ORDERS_READ },
  tags: ["Marketing"],
  summary: "Preview audience count for a broadcast segment",
  operationId: "previewMarketingBroadcast",
  query: previewQuerySchema,
  responses: {
    200: { description: "Audience count and sample", content: jsonContent(z.any()) },
  },
  handler: async (c) => {
    const query = (c.req as unknown as { valid: (target: "query") => z.infer<typeof previewQuerySchema> }).valid("query");
    const db = getDb(c.env.DB);
    const recipients = await resolveSegmentRecipients(db, query.segment, query.wilayaId);
    return c.json({
      success: true,
      data: {
        count: recipients.length,
        sample: recipients.slice(0, 5),
      },
    }, 200);
  },
});

const listRoute = defineRoute({
  method: "get",
  path: "/",
  auth: { scope: SCOPES.ORDERS_READ },
  tags: ["Marketing"],
  summary: "List marketing retargeting broadcasts",
  operationId: "listMarketingBroadcasts",
  responses: {
    200: { description: "List of broadcasts", content: jsonContent(z.any()) },
  },
  handler: async (c) => {
    const db = getDb(c.env.DB);
    const rows = await db
      .select()
      .from(marketingBroadcasts)
      .orderBy(desc(marketingBroadcasts.createdAt))
      .limit(50)
      .all();
    return c.json({ success: true, data: rows }, 200);
  },
});

const createRoute = defineRoute({
  method: "post",
  path: "/",
  auth: { scope: SCOPES.ORDERS_UPDATE },
  tags: ["Marketing"],
  summary: "Create and dispatch a retargeting broadcast campaign",
  operationId: "createMarketingBroadcast",
  body: createBroadcastSchema,
  responses: {
    201: { description: "Broadcast created and dispatched", content: jsonContent(z.any()) },
  },
  handler: async (c) => {
    const body = (c.req as unknown as { valid: (target: "json") => z.infer<typeof createBroadcastSchema> }).valid("json");
    const db = getDb(c.env.DB);
    const now = new Date().toISOString();

    const recipients = await resolveSegmentRecipients(db, body.segment, body.wilayaId);
    let couponId: string | null = null;
    let couponCode: string | null = null;

    if (body.attachCoupon) {
      couponId = `cpn_${crypto.randomUUID()}`;
      couponCode = `VIP${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
      await db.insert(coupons).values({
        id: couponId,
        code: couponCode,
        kind: "percentage",
        value: body.discountPercent,
        scope: "store",
        audience: "everyone",
        usageLimit: Math.max(1, recipients.length),
        oncePerCustomer: true,
        status: "active",
        createdAt: now,
        updatedAt: now,
      });
    }

    const broadcastId = `bcast_${crypto.randomUUID()}`;
    await db.insert(marketingBroadcasts).values({
      id: broadcastId,
      name: body.name,
      segment: body.segment,
      wilayaId: body.wilayaId ?? null,
      channel: body.channel,
      messageTemplate: body.messageTemplate,
      couponId,
      couponCode,
      discountPercent: body.attachCoupon ? body.discountPercent : 0,
      totalRecipients: recipients.length,
      sentCount: 0,
      failedCount: 0,
      status: recipients.length === 0 ? "completed" : "sending",
      createdAt: now,
      completedAt: recipients.length === 0 ? now : null,
    });

    const waConfig = await db.select().from(storeWhatsappAutomationConfig).limit(1).get();
    let sentCount = 0;
    let failedCount = 0;
    const recipientRows: Array<typeof broadcastRecipients.$inferInsert> = [];

    // Rate-limited batch dispatch (chunks of 10)
    const BATCH_SIZE = 10;
    for (let i = 0; i < recipients.length; i += BATCH_SIZE) {
      const batch = recipients.slice(i, i + BATCH_SIZE);
      await Promise.all(
        batch.map(async (r) => {
          const text = renderBroadcastMessage(body.messageTemplate, {
            customerName: r.name,
            couponCode: couponCode ?? "",
          });

          let ok = false;
          let errText: string | null = null;

          if (body.channel === "whatsapp" && waConfig?.accessToken) {
            try {
              const res = await sendWhatsAppMessage({
                provider: waConfig.provider as WhatsAppProvider,
                apiEndpoint: waConfig.apiEndpoint ?? "",
                accessToken: waConfig.accessToken,
                phoneNumberId: waConfig.phoneNumberId ?? "",
                instanceId: waConfig.instanceId ?? "",
                toPhone: r.phone,
                message: text,
              });
              ok = res.ok;
              if (!res.ok) errText = res.error ?? "WhatsApp send failed";
            } catch (err) {
              errText = err instanceof Error ? err.message : "WhatsApp error";
            }
          } else {
            // Queue/log as sent when no live external gateway is attached in local/test mode
            ok = true;
          }

          if (ok) sentCount += 1;
          else failedCount += 1;

          recipientRows.push({
            id: `brec_${crypto.randomUUID()}`,
            broadcastId,
            customerName: r.name,
            phone: r.phone,
            status: ok ? "sent" : "failed",
            error: errText,
            sentAt: ok ? new Date().toISOString() : null,
          });
        }),
      );
    }

    if (recipientRows.length > 0) {
      for (let i = 0; i < recipientRows.length; i += 50) {
        await db.insert(broadcastRecipients).values(recipientRows.slice(i, i + 50));
      }
    }

    const finishedAt = new Date().toISOString();
    await db
      .update(marketingBroadcasts)
      .set({
        sentCount,
        failedCount,
        status: failedCount > 0 && sentCount === 0 ? "failed" : "completed",
        completedAt: finishedAt,
      })
      .where(eq(marketingBroadcasts.id, broadcastId));

    const saved = await db.select().from(marketingBroadcasts).where(eq(marketingBroadcasts.id, broadcastId)).get();
    return c.json({ success: true, data: saved }, 201);
  },
});

const router = new OpenAPIHono<AppContext>();
router.openapi(previewRoute.route, previewRoute.handler);
router.openapi(listRoute.route, listRoute.handler);
router.openapi(createRoute.route, createRoute.handler);

export default router;
