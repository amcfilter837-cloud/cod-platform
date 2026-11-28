import { OpenAPIHono, z } from "@hono/zod-openapi";
import { eq } from "drizzle-orm";
import type { Context } from "hono";
import type { AppContext } from "@/types";
import { defineRoute } from "@/lib/route-builder";
import { maskApiKey } from "@/lib/mask";
import { SCOPES } from "../../../../cod-shared/rbac/scopes";
import { adChannelConfigs, AD_TRIGGER_STAGES, type AdChannel } from "../../../../cod-shared/db/schema";
import { sendTikTokEvent } from "@/events/consumers/tiktok-capi";
import { sendSnapchatEvent } from "@/events/consumers/snapchat-capi";
import { bodyOf, jsonContent, storeOf } from "./shared";

const adChannelSetupSchema = z.object({
  pixelId: z.string().trim().min(1),
  accessToken: z.string().default(""),
  testEventCode: z.string().trim().nullable().optional(),
  triggerOn: z.enum(AD_TRIGGER_STAGES).default("order_created"),
  enabled: z.boolean().default(true),
});

function view(row: typeof adChannelConfigs.$inferSelect) {
  return {
    id: row.id,
    channel: row.channel,
    pixelId: row.pixelId,
    accessTokenMasked: maskApiKey(row.accessToken),
    testEventCode: row.testEventCode,
    triggerOn: row.triggerOn,
    enabled: row.enabled,
    updatedAt: row.updatedAt,
  };
}

function makeChannelRoutes(channel: AdChannel, label: string) {
  const getRoute = defineRoute({
    method: "get",
    path: `/${channel}`,
    auth: { scope: SCOPES.META_READ },
    tags: ["Apps"],
    summary: `Get ${label} App configuration`,
    operationId: `get${label}App`,
    responses: {
      200: { description: `${label} configuration`, content: jsonContent(z.any()) },
    },
    handler: async (c: Context<AppContext>) => {
      const { db } = await storeOf(c);
      const row = await db.select().from(adChannelConfigs).where(eq(adChannelConfigs.channel, channel)).get();
      return c.json({ success: true, data: row ? view(row) : null }, 200);
    },
  });

  const saveRoute = defineRoute({
    method: "put",
    path: `/${channel}`,
    auth: { scope: SCOPES.META_MANAGE },
    tags: ["Apps"],
    summary: `Save ${label} App configuration`,
    operationId: `save${label}App`,
    body: adChannelSetupSchema,
    responses: {
      200: { description: `${label} configuration saved`, content: jsonContent(z.any()) },
    },
    handler: async (c: Context<AppContext>) => {
      const { db } = await storeOf(c);
      const input = bodyOf<typeof adChannelSetupSchema>(c);
      const existing = await db.select().from(adChannelConfigs).where(eq(adChannelConfigs.channel, channel)).get();
      const now = new Date().toISOString();
      const nextToken = input.accessToken.trim() || existing?.accessToken || "";

      if (existing) {
        await db
          .update(adChannelConfigs)
          .set({
            pixelId: input.pixelId,
            accessToken: nextToken,
            testEventCode: input.testEventCode ?? null,
            triggerOn: input.triggerOn,
            enabled: input.enabled,
            updatedAt: now,
          })
          .where(eq(adChannelConfigs.id, existing.id));
      } else {
        await db.insert(adChannelConfigs).values({
          id: channel,
          channel,
          pixelId: input.pixelId,
          accessToken: nextToken,
          testEventCode: input.testEventCode ?? null,
          triggerOn: input.triggerOn,
          enabled: input.enabled,
          updatedAt: now,
        });
      }

      const saved = await db.select().from(adChannelConfigs).where(eq(adChannelConfigs.channel, channel)).get();
      return c.json({ success: true, data: saved ? view(saved) : null }, 200);
    },
  });

  const testRoute = defineRoute({
    method: "post",
    path: `/${channel}/test`,
    auth: { scope: SCOPES.META_MANAGE },
    tags: ["Apps"],
    summary: `Send a test server-side event to ${label}`,
    operationId: `test${label}App`,
    responses: {
      200: { description: "Test event result", content: jsonContent(z.any()) },
    },
    handler: async (c: Context<AppContext>) => {
      const { db } = await storeOf(c);
      const row = await db.select().from(adChannelConfigs).where(eq(adChannelConfigs.channel, channel)).get();
      if (!row || !row.pixelId || !row.accessToken) {
        return c.json({ success: false, error: `${label} is not configured yet` }, 400);
      }

      const eventId = `test-${channel}-${Date.now()}`;
      const nowSec = Math.floor(Date.now() / 1000);
      const res =
        channel === "tiktok"
          ? await sendTikTokEvent(fetch, {
              pixelId: row.pixelId,
              accessToken: row.accessToken,
              testEventCode: row.testEventCode,
              eventId,
              eventTimeSec: nowSec,
              phone: "0550000000",
              customerName: "Wocart Test",
              value: 2500,
            })
          : await sendSnapchatEvent(fetch, {
              pixelId: row.pixelId,
              accessToken: row.accessToken,
              eventId,
              eventTimeSec: nowSec,
              phone: "0550000000",
              value: 2500,
            });

      return c.json({ success: res.ok, status: res.status, details: res.body.slice(0, 300) }, res.ok ? 200 : 400);
    },
  });

  return [getRoute, saveRoute, testRoute];
}

const router = new OpenAPIHono<AppContext>();
for (const r of [...makeChannelRoutes("tiktok", "TikTok"), ...makeChannelRoutes("snapchat", "Snapchat")]) {
  router.openapi(r.route, r.handler);
}

export default router;
