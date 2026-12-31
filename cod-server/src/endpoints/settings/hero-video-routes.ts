import { OpenAPIHono, z } from "@hono/zod-openapi";
import { and, eq } from "drizzle-orm";
import type { AppContext } from "@/types";
import { getDb, type AppDb } from "@/db";
import { defineRoute } from "@/lib/route-builder";
import { NotFoundError, ValidationError } from "@/lib/errors/classes";
import { stores, storeThemeSettings } from "../../../../cod-shared/db/schema";
import {
  DEFAULT_HERO_VIDEO_CONFIG,
  HERO_VIDEO_THEME_KEY,
  heroVideoConfigSchema,
  normalizeHeroVideoConfig,
  tenantHeroVideoPrefix,
  validateHeroPosterUpload,
  validateHeroVideoUpload,
} from "../../../../cod-shared/stores/hero-video";

const jsonContent = <T extends z.ZodType>(schema: T) => ({
  "application/json": { schema },
});

async function resolveStoreId(db: AppDb): Promise<string> {
  const [store] = await db.select({ id: stores.id }).from(stores).limit(1);
  if (!store) throw new NotFoundError("Store");
  return store.id;
}

async function readHeroVideo(db: AppDb, storeId: string) {
  const [row] = await db
    .select({ values: storeThemeSettings.values })
    .from(storeThemeSettings)
    .where(
      and(
        eq(storeThemeSettings.storeId, storeId),
        eq(storeThemeSettings.themeKey, HERO_VIDEO_THEME_KEY),
      ),
    )
    .limit(1);

  if (!row) return { ...DEFAULT_HERO_VIDEO_CONFIG };
  try {
    return normalizeHeroVideoConfig(JSON.parse(row.values));
  } catch {
    return { ...DEFAULT_HERO_VIDEO_CONFIG };
  }
}

async function writeHeroVideo(db: AppDb, storeId: string, config: z.infer<typeof heroVideoConfigSchema>) {
  const normalized = normalizeHeroVideoConfig(config);
  const now = new Date().toISOString();
  const serialized = JSON.stringify(normalized);

  const [existing] = await db
    .select({ storeId: storeThemeSettings.storeId })
    .from(storeThemeSettings)
    .where(
      and(
        eq(storeThemeSettings.storeId, storeId),
        eq(storeThemeSettings.themeKey, HERO_VIDEO_THEME_KEY),
      ),
    )
    .limit(1);

  if (!existing) {
    await db.insert(storeThemeSettings).values({
      storeId,
      themeKey: HERO_VIDEO_THEME_KEY,
      values: serialized,
      updatedAt: now,
    });
  } else {
    await db
      .update(storeThemeSettings)
      .set({ values: serialized, updatedAt: now })
      .where(
        and(
          eq(storeThemeSettings.storeId, storeId),
          eq(storeThemeSettings.themeKey, HERO_VIDEO_THEME_KEY),
        ),
      );
  }
  return normalized;
}

const getHeroVideoAdminRoute = defineRoute({
  method: "get",
  path: "/hero-video",
  auth: "admin",
  tags: ["Store Settings"],
  summary: "Get per-tenant hero promotional video settings",
  operationId: "getHeroVideo",
  responses: {
    200: {
      description: "Hero video settings",
      content: jsonContent(z.object({ success: z.boolean(), data: heroVideoConfigSchema })),
    },
  },
  handler: async (c) => {
    const db = getDb(c.env.DB);
    const storeId = await resolveStoreId(db);
    const data = await readHeroVideo(db, storeId);
    return c.json({ success: true, data }, 200);
  },
});

const updateHeroVideoAdminRoute = defineRoute({
  method: "put",
  path: "/hero-video",
  auth: "admin",
  tags: ["Store Settings"],
  summary: "Update per-tenant hero promotional video settings",
  operationId: "updateHeroVideo",
  body: heroVideoConfigSchema,
  responses: {
    200: {
      description: "Updated hero video settings",
      content: jsonContent(z.object({ success: z.boolean(), data: heroVideoConfigSchema })),
    },
  },
  handler: async (c) => {
    const db = getDb(c.env.DB);
    const storeId = await resolveStoreId(db);
    const body = (c.req as unknown as { valid: (t: "json") => z.infer<typeof heroVideoConfigSchema> }).valid("json");
    const data = await writeHeroVideo(db, storeId, body);
    return c.json({ success: true, data }, 200);
  },
});

const deleteHeroVideoAdminRoute = defineRoute({
  method: "delete",
  path: "/hero-video",
  auth: "admin",
  tags: ["Store Settings"],
  summary: "Clear per-tenant hero promotional video settings",
  operationId: "deleteHeroVideo",
  responses: {
    200: {
      description: "Cleared hero video settings",
      content: jsonContent(z.object({ success: z.boolean(), data: heroVideoConfigSchema })),
    },
  },
  handler: async (c) => {
    const db = getDb(c.env.DB);
    const storeId = await resolveStoreId(db);
    const data = await writeHeroVideo(db, storeId, DEFAULT_HERO_VIDEO_CONFIG);
    return c.json({ success: true, data }, 200);
  },
});

const uploadHeroVideoAdminRoute = defineRoute({
  method: "post",
  path: "/hero-video/upload",
  auth: "admin",
  tags: ["Store Settings"],
  summary: "Upload a hero promotional video (MP4/WebM) or poster image to R2",
  operationId: "uploadHeroVideo",
  responses: {
    200: {
      description: "Uploaded asset URL",
      content: jsonContent(
        z.object({
          success: z.boolean(),
          data: z.object({ url: z.string(), key: z.string(), kind: z.enum(["video", "poster"]) }),
        }),
      ),
    },
  },
  handler: async (c) => {
    const db = getDb(c.env.DB);
    const storeId = await resolveStoreId(db);
    const formData = await c.req.formData();
    const kind = String(formData.get("kind") ?? "video") === "poster" ? "poster" : "video";
    const file = formData.get("file");
    if (!(file instanceof File)) {
      throw new ValidationError("Missing file upload field");
    }

    const prefix = tenantHeroVideoPrefix(storeId);
    const objectId = crypto.randomUUID();
    let r2Key: string;
    if (kind === "poster") {
      const check = validateHeroPosterUpload({ mimeType: file.type, sizeBytes: file.size });
      if (!check.ok) throw new ValidationError(check.reason);
      r2Key = `${prefix}poster-${objectId}.${check.ext}`;
    } else {
      const check = validateHeroVideoUpload({ mimeType: file.type, sizeBytes: file.size });
      if (!check.ok) throw new ValidationError(check.reason);
      r2Key = `${prefix}hero-${objectId}.${check.ext}`;
    }

    const bytes = await file.arrayBuffer();
    await c.env.MEDIA_BUCKET.put(r2Key, bytes, {
      httpMetadata: {
        contentType: file.type || (kind === "poster" ? "image/webp" : "video/mp4"),
        cacheControl: "public, max-age=31536000, immutable",
      },
    });

    return c.json({ success: true, data: { url: `/media/${r2Key}`, key: r2Key, kind } }, 200);
  },
});

const getHeroVideoPublicRoute = defineRoute({
  method: "get",
  path: "/hero-video",
  auth: "public",
  tags: ["Storefront"],
  summary: "Public per-tenant hero promotional video configuration",
  operationId: "getPublicHeroVideo",
  responses: {
    200: {
      description: "Public hero video config",
      content: jsonContent(z.object({ success: z.boolean(), data: heroVideoConfigSchema })),
    },
  },
  handler: async (c) => {
    const db = getDb(c.env.DB);
    const [store] = await db.select({ id: stores.id }).from(stores).limit(1);
    if (!store) {
      return c.json({ success: true, data: { ...DEFAULT_HERO_VIDEO_CONFIG } }, 200);
    }
    const data = await readHeroVideo(db, store.id);
    return c.json({ success: true, data }, 200);
  },
});

export const settingsHeroVideoRoutes = new OpenAPIHono<AppContext>();
settingsHeroVideoRoutes.openapi(getHeroVideoAdminRoute.route, getHeroVideoAdminRoute.handler);
settingsHeroVideoRoutes.openapi(updateHeroVideoAdminRoute.route, updateHeroVideoAdminRoute.handler);
settingsHeroVideoRoutes.openapi(deleteHeroVideoAdminRoute.route, deleteHeroVideoAdminRoute.handler);
settingsHeroVideoRoutes.openapi(uploadHeroVideoAdminRoute.route, uploadHeroVideoAdminRoute.handler);

export const storeHeroVideoRoutes = new OpenAPIHono<AppContext>();
storeHeroVideoRoutes.openapi(getHeroVideoPublicRoute.route, getHeroVideoPublicRoute.handler);
