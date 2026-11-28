import { OpenAPIHono, z } from "@hono/zod-openapi";
import { eq } from "drizzle-orm";
import type { AppContext } from "@/types";
import { getDb } from "@/db";
import { defineRoute } from "@/lib/route-builder";
import { SCOPES } from "../../../../cod-shared/rbac/scopes";
import { pushSubscriptions } from "../../../../cod-shared/db/schema";

const jsonContent = <T extends z.ZodType>(schema: T) => ({ "application/json": { schema } });

const subscribeSchema = z.object({
  endpoint: z.string().url(),
  keys: z.object({
    p256dh: z.string().min(1),
    auth: z.string().min(1),
  }),
  deviceName: z.string().max(120).optional().nullable(),
  notifyNewOrder: z.boolean().optional().default(true),
  notifyDelivered: z.boolean().optional().default(true),
});

const unsubscribeSchema = z.object({
  endpoint: z.string().url(),
});

const vapidKeyRoute = defineRoute({
  method: "get",
  path: "/vapid-key",
  auth: { scope: SCOPES.ORDERS_READ },
  tags: ["Push"],
  summary: "Get public VAPID key for PWA Web Push subscription",
  operationId: "getVapidPublicKey",
  responses: {
    200: { description: "VAPID public key", content: jsonContent(z.any()) },
  },
  handler: async (c) => {
    const publicKey = c.env.VAPID_PUBLIC_KEY ?? null;
    return c.json({ success: true, data: { publicKey, configured: Boolean(publicKey && c.env.VAPID_PRIVATE_KEY) } }, 200);
  },
});

const subscribeRoute = defineRoute({
  method: "post",
  path: "/subscribe",
  auth: { scope: SCOPES.ORDERS_READ },
  tags: ["Push"],
  summary: "Save or update a browser Web Push subscription",
  operationId: "subscribeWebPush",
  body: subscribeSchema,
  responses: {
    201: { description: "Subscription saved", content: jsonContent(z.any()) },
  },
  handler: async (c) => {
    const body = (c.req as unknown as { valid: (target: "json") => z.infer<typeof subscribeSchema> }).valid("json");
    const db = getDb(c.env.DB);
    const userId = c.get("user").id;
    const now = new Date().toISOString();

    const existing = await db
      .select({ id: pushSubscriptions.id })
      .from(pushSubscriptions)
      .where(eq(pushSubscriptions.endpoint, body.endpoint))
      .get();

    if (existing) {
      await db
        .update(pushSubscriptions)
        .set({
          userId,
          p256dh: body.keys.p256dh,
          auth: body.keys.auth,
          deviceName: body.deviceName ?? null,
          notifyNewOrder: body.notifyNewOrder,
          notifyDelivered: body.notifyDelivered,
        })
        .where(eq(pushSubscriptions.id, existing.id));
      return c.json({ success: true, data: { id: existing.id } }, 201);
    }

    const id = `psub_${crypto.randomUUID()}`;
    await db.insert(pushSubscriptions).values({
      id,
      userId,
      endpoint: body.endpoint,
      p256dh: body.keys.p256dh,
      auth: body.keys.auth,
      deviceName: body.deviceName ?? null,
      notifyNewOrder: body.notifyNewOrder,
      notifyDelivered: body.notifyDelivered,
      createdAt: now,
    });

    return c.json({ success: true, data: { id } }, 201);
  },
});

const unsubscribeRoute = defineRoute({
  method: "delete",
  path: "/subscribe",
  auth: { scope: SCOPES.ORDERS_READ },
  tags: ["Push"],
  summary: "Remove a browser Web Push subscription",
  operationId: "unsubscribeWebPush",
  body: unsubscribeSchema,
  responses: {
    200: { description: "Subscription removed", content: jsonContent(z.any()) },
  },
  handler: async (c) => {
    const body = (c.req as unknown as { valid: (target: "json") => z.infer<typeof unsubscribeSchema> }).valid("json");
    const db = getDb(c.env.DB);
    await db.delete(pushSubscriptions).where(eq(pushSubscriptions.endpoint, body.endpoint));
    return c.json({ success: true }, 200);
  },
});

const router = new OpenAPIHono<AppContext>();
router.openapi(vapidKeyRoute.route, vapidKeyRoute.handler);
router.openapi(subscribeRoute.route, subscribeRoute.handler);
router.openapi(unsubscribeRoute.route, unsubscribeRoute.handler);

export default router;
