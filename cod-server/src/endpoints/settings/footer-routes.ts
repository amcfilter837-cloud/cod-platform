import { OpenAPIHono, z } from "@hono/zod-openapi";
import { and, eq } from "drizzle-orm";
import type { AppContext } from "@/types";
import { getDb } from "@/db";
import { defineRoute } from "@/lib/route-builder";
import { NotFoundError } from "@/lib/errors/classes";
import { stores, storeThemeSettings } from "../../../../cod-shared/db/schema";
import {
  DEFAULT_FOOTER_CONFIG,
  FOOTER_THEME_KEY,
  footerConfigSchema,
  normalizeFooterConfig,
} from "../../../../cod-shared/stores/footer";

const jsonContent = <T extends z.ZodType>(schema: T) => ({
  "application/json": { schema },
});

const getFooterConfigRoute = defineRoute({
  method: "get",
  path: "/footer",
  auth: "admin",
  tags: ["Store Settings"],
  summary: "Get customizable per-tenant footer configuration",
  operationId: "getStoreFooterConfig",
  responses: {
    200: {
      description: "Footer configuration",
      content: jsonContent(z.object({ success: z.boolean(), data: footerConfigSchema })),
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
          eq(storeThemeSettings.themeKey, FOOTER_THEME_KEY),
        ),
      )
      .limit(1);

    if (!row) {
      return c.json({ success: true, data: DEFAULT_FOOTER_CONFIG }, 200);
    }

    let parsed: unknown = DEFAULT_FOOTER_CONFIG;
    try {
      parsed = JSON.parse(row.values);
    } catch {
      parsed = DEFAULT_FOOTER_CONFIG;
    }

    return c.json({ success: true, data: normalizeFooterConfig(parsed) }, 200);
  },
});

const updateFooterConfigRoute = defineRoute({
  method: "put",
  path: "/footer",
  auth: "admin",
  tags: ["Store Settings"],
  summary: "Update customizable per-tenant footer configuration",
  operationId: "updateStoreFooterConfig",
  body: footerConfigSchema,
  responses: {
    200: {
      description: "Updated footer configuration",
      content: jsonContent(z.object({ success: z.boolean(), data: footerConfigSchema })),
    },
  },
  handler: async (c) => {
    const db = getDb(c.env.DB);
    const [store] = await db.select({ id: stores.id }).from(stores).limit(1);
    if (!store) throw new NotFoundError("Store");

    const body = (c.req as unknown as { valid: (t: "json") => z.infer<typeof footerConfigSchema> }).valid("json");
    const normalized = normalizeFooterConfig(body);
    const now = new Date().toISOString();
    const serialized = JSON.stringify(normalized);

    const [existing] = await db
      .select({ storeId: storeThemeSettings.storeId })
      .from(storeThemeSettings)
      .where(
        and(
          eq(storeThemeSettings.storeId, store.id),
          eq(storeThemeSettings.themeKey, FOOTER_THEME_KEY),
        ),
      )
      .limit(1);

    if (!existing) {
      await db.insert(storeThemeSettings).values({
        storeId: store.id,
        themeKey: FOOTER_THEME_KEY,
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
            eq(storeThemeSettings.themeKey, FOOTER_THEME_KEY),
          ),
        );
    }

    return c.json({ success: true, data: normalized }, 200);
  },
});

export const settingsFooterRoutes = new OpenAPIHono<AppContext>();
settingsFooterRoutes.openapi(getFooterConfigRoute.route, getFooterConfigRoute.handler);
settingsFooterRoutes.openapi(updateFooterConfigRoute.route, updateFooterConfigRoute.handler);
