import { OpenAPIHono, z } from "@hono/zod-openapi";
import { eq } from "drizzle-orm";
import type { AppContext } from "@/types";
import { getDb } from "@/db";
import { defineRoute } from "@/lib/route-builder";
import { storefrontClientIp } from "@/lib/storefront-client-ip";
import { sendCapiEvent } from "@/lib/capi";
import { sendTikTokEvent } from "@/events/consumers/tiktok-capi";
import {
  abandonedCheckouts,
  adChannelConfigs,
  stores,
  templateFunnelEvents,
} from "../../../../cod-shared/db/schema";
import {
  checkoutLeadSchema,
  funnelEventSchema,
} from "../../../../cod-shared/ab-testing/funnel";
import { normalizeAlgerianPhone } from "../../../../cod-shared/phone/algeria";
import { capiRelayEventSchema } from "../../../../cod-shared/tracking/capi-events";
import { resolveTrackingConfig } from "../../../../cod-shared/queries/tracking-config";

const jsonContent = <T extends z.ZodType>(schema: T) => ({
  "application/json": { schema },
});

async function resolveDefaultStoreId(db: ReturnType<typeof getDb>, provided?: string | null): Promise<string> {
  if (provided && provided.trim()) return provided.trim();
  const store = await db.select({ id: stores.id }).from(stores).limit(1).get();
  return store?.id ?? "default";
}

const checkoutLeadRoute = defineRoute({
  method: "post",
  path: "/checkout-lead",
  auth: "public",
  tags: ["Public"],
  summary: "Capture abandoned checkout lead on valid Algerian phone entry",
  operationId: "capturePublicCheckoutLead",
  body: checkoutLeadSchema,
  responses: {
    201: {
      description: "Lead captured",
      content: jsonContent(z.object({ success: z.boolean(), id: z.string() })),
    },
  },
  handler: async (c) => {
    const db = getDb(c.env.DB);
    const body = (c.req as unknown as { valid: (t: "json") => z.infer<typeof checkoutLeadSchema> }).valid("json");
    const storeId = await resolveDefaultStoreId(db, body.store_id);
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    await db.insert(abandonedCheckouts).values({
      id,
      storeId,
      productId: body.product_id ?? null,
      landingPageSlug: body.landing_page_slug ?? null,
      templateVariant: body.template_variant ?? null,
      customerName: body.customer_name ?? null,
      customerPhone: normalizeAlgerianPhone(body.customer_phone),
      wilayaCode: body.wilaya_code ?? null,
      deliveryMode: body.delivery_mode ?? null,
      totalDzd: body.total_dzd ?? null,
      recoveredAt: null,
      createdAt: now,
    });

    return c.json({ success: true, id }, 201);
  },
});

const funnelEventRoute = defineRoute({
  method: "post",
  path: "/funnel-event",
  auth: "public",
  tags: ["Public"],
  summary: "Record template A/B split-test funnel telemetry event",
  operationId: "recordPublicFunnelEvent",
  body: funnelEventSchema,
  responses: {
    201: {
      description: "Funnel event recorded",
      content: jsonContent(z.object({ success: z.boolean(), id: z.string() })),
    },
  },
  handler: async (c) => {
    const db = getDb(c.env.DB);
    const body = (c.req as unknown as { valid: (t: "json") => z.infer<typeof funnelEventSchema> }).valid("json");
    const storeId = await resolveDefaultStoreId(db, body.store_id);
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    await db.insert(templateFunnelEvents).values({
      id,
      storeId,
      abTestId: body.ab_test_id ?? null,
      templateVariant: body.template_variant,
      eventType: body.event_type,
      createdAt: now,
    });

    return c.json({ success: true, id }, 201);
  },
});

const capiRelayRoute = defineRoute({
  method: "post",
  path: "/capi-event",
  auth: "public",
  tags: ["Public"],
  summary: "Relay browser pixel event_id to Meta & TikTok CAPI for deduplication",
  operationId: "relayPublicCapiEvent",
  body: capiRelayEventSchema,
  responses: {
    200: {
      description: "CAPI dispatch status",
      content: jsonContent(
        z.object({
          success: z.boolean(),
          event_id: z.string(),
          dispatched: z.object({ meta: z.boolean(), tiktok: z.boolean() }),
        }),
      ),
    },
  },
  handler: async (c) => {
    const db = getDb(c.env.DB);
    const body = (c.req as unknown as { valid: (t: "json") => z.infer<typeof capiRelayEventSchema> }).valid("json");
    const store = await db.select({ id: stores.id }).from(stores).limit(1).get();
    const ipAddress = storefrontClientIp(c) ?? null;
    const userAgent = c.req.header("User-Agent") ?? null;
    const eventTime = Math.floor(Date.now() / 1000);

    let metaSent = false;
    let tiktokSent = false;

    if (store) {
      const tracking = await resolveTrackingConfig(db, {
        storeId: store.id,
        landingPageId: body.landing_page_id ?? null,
      }).catch(() => null);

      if (tracking?.pixelId && tracking?.accessToken) {
        const metaRes = await sendCapiEvent(tracking.pixelId, tracking.accessToken, {
          eventName: body.event_name,
          eventId: body.event_id,
          eventTime,
          eventSourceUrl: body.event_source_url,
          value: body.value,
          currency: body.currency,
          contentIds: body.content_ids,
          testEventCode: tracking.testEventCode,
          userData: {
            phone: body.phone ?? null,
            email: body.email ?? null,
            fbc: body.fbc ?? null,
            fbp: body.fbp ?? null,
            clientIpAddress: ipAddress,
            clientUserAgent: userAgent,
          },
        }).catch(() => ({ success: false }));
        metaSent = Boolean(metaRes.success);
      }
    }

    const tiktokCfg = await db
      .select()
      .from(adChannelConfigs)
      .where(eq(adChannelConfigs.channel, "tiktok"))
      .get()
      .catch(() => null);

    if (tiktokCfg?.enabled && tiktokCfg.pixelId && tiktokCfg.accessToken) {
      const tiktokEventName =
        body.event_name === "Purchase" ? "CompletePayment" : body.event_name;
      const ttRes = await sendTikTokEvent(fetch, {
        pixelId: tiktokCfg.pixelId,
        accessToken: tiktokCfg.accessToken,
        testEventCode: tiktokCfg.testEventCode,
        eventId: body.event_id,
        eventName: tiktokEventName,
        eventSourceUrl: body.event_source_url,
        eventTimeSec: eventTime,
        phone: body.phone ?? null,
        value: body.value ?? 0,
        ip: ipAddress,
        userAgent,
        ttclid: body.ttclid ?? null,
      }).catch(() => ({ ok: false }));
      tiktokSent = Boolean(ttRes.ok);
    }

    return c.json(
      {
        success: true,
        event_id: body.event_id,
        dispatched: { meta: metaSent, tiktok: tiktokSent },
      },
      200,
    );
  },
});

const publicRouter = new OpenAPIHono<AppContext>();
publicRouter.openapi(checkoutLeadRoute.route, checkoutLeadRoute.handler);
publicRouter.openapi(funnelEventRoute.route, funnelEventRoute.handler);
publicRouter.openapi(capiRelayRoute.route, capiRelayRoute.handler);

export default publicRouter;
