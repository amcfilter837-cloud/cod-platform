import { OpenAPIHono, z } from "@hono/zod-openapi";
import { and, eq } from "drizzle-orm";
import type { AppContext } from "@/types";
import { getDb } from "@/db";
import { defineRoute } from "@/lib/route-builder";
import { NotFoundError } from "@/lib/errors/classes";
import { stores, storeThemeSettings } from "../../../../cod-shared/db/schema";
import {
  DASHBOARD_LAYOUT_THEME_KEY,
  DEFAULT_DASHBOARD_LAYOUT,
  dashboardLayoutPayloadSchema,
  normalizeDashboardLayout,
} from "../../../../cod-shared/stores/dashboard-layout";

const jsonContent = <T extends z.ZodType>(schema: T) => ({
  "application/json": { schema },
});

const getDashboardLayoutRoute = defineRoute({
  method: "get",
  path: "/dashboard-layout",
  auth: "admin",
  tags: ["Store Settings"],
  summary: "Get per-tenant dashboard layout mode (classic | shopify)",
  operationId: "getDashboardLayout",
  responses: {
    200: {
      description: "Dashboard layout mode",
      content: jsonContent(z.object({ success: z.boolean(), data: dashboardLayoutPayloadSchema })),
    },
  },
  handler: async (c) => {
    const db = getDb(c.env.DB);
    const [store] = await db.select({ id: stores.id }).from(stores).limit(1);
    if (!store) throw new NotFoundError("Store");

    const [row] = await db
      .select({ values: storeThemeSettings.values })
      .from(storeThemeSettings)
      .where(
        and(
          eq(storeThemeSettings.storeId, store.id),
          eq(storeThemeSettings.themeKey, DASHBOARD_LAYOUT_THEME_KEY),
        ),
      )
      .limit(1);

    if (!row) {
      return c.json({ success: true, data: { layout: DEFAULT_DASHBOARD_LAYOUT } }, 200);
    }

    let layout = DEFAULT_DASHBOARD_LAYOUT;
    try {
      const parsed = JSON.parse(row.values) as { layout?: unknown };
      layout = normalizeDashboardLayout(parsed?.layout);
    } catch {
      layout = DEFAULT_DASHBOARD_LAYOUT;
    }

    return c.json({ success: true, data: { layout } }, 200);
  },
});

const updateDashboardLayoutRoute = defineRoute({
  method: "put",
  path: "/dashboard-layout",
  auth: "admin",
  tags: ["Store Settings"],
  summary: "Update per-tenant dashboard layout mode (classic | shopify)",
  operationId: "updateDashboardLayout",
  body: dashboardLayoutPayloadSchema,
  responses: {
    200: {
      description: "Updated dashboard layout mode",
      content: jsonContent(z.object({ success: z.boolean(), data: dashboardLayoutPayloadSchema })),
    },
  },
  handler: async (c) => {
    const db = getDb(c.env.DB);
    const [store] = await db.select({ id: stores.id }).from(stores).limit(1);
    if (!store) throw new NotFoundError("Store");

    const body = (c.req as unknown as { valid: (t: "json") => z.infer<typeof dashboardLayoutPayloadSchema> }).valid("json");
    const layout = normalizeDashboardLayout(body.layout);
    const now = new Date().toISOString();
    const serialized = JSON.stringify({ layout });

    const [existing] = await db
      .select({ storeId: storeThemeSettings.storeId })
      .from(storeThemeSettings)
      .where(
        and(
          eq(storeThemeSettings.storeId, store.id),
          eq(storeThemeSettings.themeKey, DASHBOARD_LAYOUT_THEME_KEY),
        ),
      )
      .limit(1);

    if (!existing) {
      await db.insert(storeThemeSettings).values({
        storeId: store.id,
        themeKey: DASHBOARD_LAYOUT_THEME_KEY,
        values: serialized,
        updatedAt: now,
      });
    } else {
      await db
        .update(storeThemeSettings)
        .set({ values: serialized, updatedAt: now })
        .where(
          and(
            eq(storeThemeSettings.storeId, store.id),
            eq(storeThemeSettings.themeKey, DASHBOARD_LAYOUT_THEME_KEY),
          ),
        );
    }

    return c.json({ success: true, data: { layout } }, 200);
  },
});

export const settingsDashboardLayoutRoutes = new OpenAPIHono<AppContext>();
settingsDashboardLayoutRoutes.openapi(getDashboardLayoutRoute.route, getDashboardLayoutRoute.handler);
settingsDashboardLayoutRoutes.openapi(updateDashboardLayoutRoute.route, updateDashboardLayoutRoute.handler);
