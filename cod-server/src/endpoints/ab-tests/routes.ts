import { OpenAPIHono, z } from "@hono/zod-openapi";
import { desc, eq, sql } from "drizzle-orm";
import type { AppContext } from "@/types";
import { getDb } from "@/db";
import { defineRoute } from "@/lib/route-builder";
import { SCOPES } from "../../../../cod-shared/rbac/scopes";
import {
  stores,
  templateAbTests,
  templateFunnelEvents,
} from "../../../../cod-shared/db/schema";
import { createAbTestSchema } from "../../../../cod-shared/ab-testing/funnel";

const jsonContent = <T extends z.ZodType>(schema: T) => ({
  "application/json": { schema },
});

const AbTestItemSchema = z.object({
  id: z.string(),
  store_id: z.string(),
  target_type: z.enum(["storefront", "landing_page"]),
  target_id: z.string().nullable(),
  variant_a_template: z.string(),
  variant_b_template: z.string(),
  traffic_split: z.number().int(),
  status: z.enum(["active", "completed"]),
  winner_template: z.string().nullable(),
  created_at: z.string(),
  metrics: z.record(
    z.string(),
    z.object({
      view: z.number().int(),
      motion_interact: z.number().int(),
      phone_start: z.number().int(),
      purchase: z.number().int(),
    }),
  ),
});

const listAbTestsRoute = defineRoute({
  method: "get",
  path: "/",
  auth: { scope: SCOPES.LANDING_PAGES_READ },
  tags: ["A/B Tests"],
  summary: "List template A/B split tests with funnel metrics",
  operationId: "listTemplateAbTests",
  responses: {
    200: {
      description: "List of template A/B tests",
      content: jsonContent(
        z.object({
          success: z.boolean(),
          data: z.array(AbTestItemSchema),
          count: z.number().int(),
        }),
      ),
    },
  },
  handler: async (c) => {
    const db = getDb(c.env.DB);
    const tests = await db
      .select()
      .from(templateAbTests)
      .orderBy(desc(templateAbTests.createdAt))
      .all();

    const eventCounts = await db
      .select({
        abTestId: templateFunnelEvents.abTestId,
        templateVariant: templateFunnelEvents.templateVariant,
        eventType: templateFunnelEvents.eventType,
        total: sql<number>`COUNT(*)`,
      })
      .from(templateFunnelEvents)
      .groupBy(
        templateFunnelEvents.abTestId,
        templateFunnelEvents.templateVariant,
        templateFunnelEvents.eventType,
      )
      .all();

    const metricsByTest = new Map<
      string,
      Record<string, { view: number; motion_interact: number; phone_start: number; purchase: number }>
    >();

    for (const row of eventCounts) {
      if (!row.abTestId) continue;
      let testMetrics = metricsByTest.get(row.abTestId);
      if (!testMetrics) {
        testMetrics = {};
        metricsByTest.set(row.abTestId, testMetrics);
      }
      if (!testMetrics[row.templateVariant]) {
        testMetrics[row.templateVariant] = {
          view: 0,
          motion_interact: 0,
          phone_start: 0,
          purchase: 0,
        };
      }
      const bucket = testMetrics[row.templateVariant];
      bucket[row.eventType] = Number(row.total ?? 0);
    }

    const data = tests.map((t) => ({
      id: t.id,
      store_id: t.storeId,
      target_type: t.targetType,
      target_id: t.targetId,
      variant_a_template: t.variantATemplate,
      variant_b_template: t.variantBTemplate,
      traffic_split: t.trafficSplit,
      status: t.status,
      winner_template: t.winnerTemplate,
      created_at: t.createdAt,
      metrics: metricsByTest.get(t.id) ?? {},
    }));

    return c.json({ success: true, data, count: data.length }, 200);
  },
});

const createAbTestRoute = defineRoute({
  method: "post",
  path: "/",
  auth: { scope: SCOPES.LANDING_PAGES_MANAGE },
  tags: ["A/B Tests"],
  summary: "Create a template A/B split test",
  operationId: "createTemplateAbTest",
  body: createAbTestSchema,
  responses: {
    201: {
      description: "Created A/B test",
      content: jsonContent(
        z.object({
          success: z.boolean(),
          data: AbTestItemSchema,
        }),
      ),
    },
  },
  handler: async (c) => {
    const db = getDb(c.env.DB);
    const body = (c.req as unknown as { valid: (t: "json") => z.infer<typeof createAbTestSchema> }).valid("json");
    const store = await db.select({ id: stores.id }).from(stores).limit(1).get();
    const storeId = store?.id ?? "default";
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    await db.insert(templateAbTests).values({
      id,
      storeId,
      targetType: body.target_type,
      targetId: body.target_id ?? null,
      variantATemplate: body.variant_a_template,
      variantBTemplate: body.variant_b_template,
      trafficSplit: body.traffic_split,
      status: body.status ?? "active",
      winnerTemplate: body.winner_template ?? null,
      createdAt: now,
    });

    const created = await db
      .select()
      .from(templateAbTests)
      .where(eq(templateAbTests.id, id))
      .get();

    return c.json(
      {
        success: true,
        data: {
          id: created!.id,
          store_id: created!.storeId,
          target_type: created!.targetType,
          target_id: created!.targetId,
          variant_a_template: created!.variantATemplate,
          variant_b_template: created!.variantBTemplate,
          traffic_split: created!.trafficSplit,
          status: created!.status,
          winner_template: created!.winnerTemplate,
          created_at: created!.createdAt,
          metrics: {},
        },
      },
      201,
    );
  },
});

const updateAbTestSchema = z.object({
  status: z.enum(["active", "completed"]).optional(),
  winner_template: z.string().min(1).max(120).nullable().optional(),
  traffic_split: z.number().int().min(1).max(99).optional(),
});

const updateAbTestRoute = defineRoute({
  method: "patch",
  path: "/{id}",
  auth: { scope: SCOPES.LANDING_PAGES_MANAGE },
  tags: ["A/B Tests"],
  summary: "Update or complete a template A/B split test",
  operationId: "updateTemplateAbTest",
  params: z.object({ id: z.string() }),
  body: updateAbTestSchema,
  responses: {
    200: {
      description: "Updated A/B test",
      content: jsonContent(
        z.object({
          success: z.boolean(),
          data: AbTestItemSchema,
        }),
      ),
    },
  },
  handler: async (c) => {
    const db = getDb(c.env.DB);
    const id = c.req.param("id")!;
    const body = (c.req as unknown as { valid: (t: "json") => z.infer<typeof updateAbTestSchema> }).valid("json");

    const patch: Partial<typeof templateAbTests.$inferInsert> = {};
    if (body.status !== undefined) patch.status = body.status;
    if (body.winner_template !== undefined) patch.winnerTemplate = body.winner_template;
    if (body.traffic_split !== undefined) patch.trafficSplit = body.traffic_split;

    if (Object.keys(patch).length > 0) {
      await db.update(templateAbTests).set(patch).where(eq(templateAbTests.id, id));
    }

    const updated = await db
      .select()
      .from(templateAbTests)
      .where(eq(templateAbTests.id, id))
      .get();

    return c.json(
      {
        success: true,
        data: {
          id: updated!.id,
          store_id: updated!.storeId,
          target_type: updated!.targetType,
          target_id: updated!.targetId,
          variant_a_template: updated!.variantATemplate,
          variant_b_template: updated!.variantBTemplate,
          traffic_split: updated!.trafficSplit,
          status: updated!.status,
          winner_template: updated!.winnerTemplate,
          created_at: updated!.createdAt,
          metrics: {},
        },
      },
      200,
    );
  },
});

const abTestsRouter = new OpenAPIHono<AppContext>();
abTestsRouter.openapi(listAbTestsRoute.route, listAbTestsRoute.handler);
abTestsRouter.openapi(createAbTestRoute.route, createAbTestRoute.handler);
abTestsRouter.openapi(updateAbTestRoute.route, updateAbTestRoute.handler);

export default abTestsRouter;
