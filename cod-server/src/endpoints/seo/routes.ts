import { OpenAPIHono, z } from "@hono/zod-openapi";
import type { AppContext } from "@/types";
import { getDb } from "@/db";
import { defineRoute } from "@/lib/route-builder";
import { NotFoundError } from "@/lib/errors/classes";
import { generateBilingualAlgerianSeo } from "../../../../cod-shared/seo/analyzer";
import {
  deleteSlugRedirect,
  getStoreSeoConfig,
  listSlugRedirects,
  recordSlugRedirect,
  updateStoreSeoConfig,
} from "@/services/seo-engine";

const jsonContent = <T extends z.ZodType>(schema: T) => ({
  "application/json": { schema },
});

const aiGenerateSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().nullish(),
  priceDzd: z.number().nonnegative().nullish(),
});

const createRedirectSchema = z.object({
  oldPath: z.string().trim().min(1).max(300),
  newPath: z.string().trim().min(1).max(300),
  entityType: z.enum(["product", "category", "landing_page"]).default("product"),
});

const updateSeoSettingsSchema = z.object({
  siteMetaTitle: z.string().max(200).nullable().optional(),
  siteMetaDescription: z.string().max(500).nullable().optional(),
  googleSiteVerification: z.string().max(200).nullable().optional(),
  defaultOgImageUrl: z.string().max(500).nullable().optional(),
  autoFaqSchemaEnabled: z.boolean().optional(),
});

const aiGenerateSeoRoute = defineRoute({
  method: "post",
  path: "/ai-generate",
  auth: "api-key",
  tags: ["SEO"],
  summary: "Generate bilingual AR/FR SEO metadata and FAQs",
  operationId: "aiGenerateSeo",
  body: aiGenerateSchema,
  responses: {
    200: { description: "Generated SEO metadata", content: jsonContent(z.object({ success: z.boolean(), data: z.any() })) },
  },
  handler: async (c) => {
    const db = getDb(c.env.DB);
    const config = await getStoreSeoConfig(db);
    const body = (c.req as unknown as { valid: (t: "json") => z.infer<typeof aiGenerateSchema> }).valid("json");
    const generated = generateBilingualAlgerianSeo({
      title: body.title,
      description: body.description,
      priceDzd: body.priceDzd,
      storeName: config?.storeName ?? null,
    });
    return c.json({ success: true, data: generated }, 200);
  },
});

const listRedirectsRoute = defineRoute({
  method: "get",
  path: "/redirects",
  auth: "admin",
  tags: ["SEO"],
  summary: "List 301 SEO slug redirects",
  operationId: "listSeoRedirects",
  responses: {
    200: { description: "List of redirects", content: jsonContent(z.object({ success: z.boolean(), data: z.array(z.any()) })) },
  },
  handler: async (c) => {
    const data = await listSlugRedirects(getDb(c.env.DB));
    return c.json({ success: true, data }, 200);
  },
});

const createRedirectRoute = defineRoute({
  method: "post",
  path: "/redirects",
  auth: "admin",
  tags: ["SEO"],
  summary: "Create a 301 SEO slug redirect",
  operationId: "createSeoRedirect",
  body: createRedirectSchema,
  responses: {
    201: { description: "Created redirect", content: jsonContent(z.object({ success: z.boolean(), data: z.any() })) },
  },
  handler: async (c) => {
    const body = (c.req as unknown as { valid: (t: "json") => z.infer<typeof createRedirectSchema> }).valid("json");
    const data = await recordSlugRedirect(getDb(c.env.DB), body);
    return c.json({ success: true, data }, 201);
  },
});

const deleteRedirectRoute = defineRoute({
  method: "delete",
  path: "/redirects/{id}",
  auth: "admin",
  tags: ["SEO"],
  summary: "Delete a 301 SEO slug redirect",
  operationId: "deleteSeoRedirect",
  params: z.object({ id: z.string().min(1) }),
  responses: {
    200: { description: "Deleted", content: jsonContent(z.object({ success: z.boolean() })) },
  },
  handler: async (c) => {
    const id = c.req.param("id")!;
    const ok = await deleteSlugRedirect(getDb(c.env.DB), id);
    if (!ok) throw new NotFoundError("SeoRedirect", id);
    return c.json({ success: true }, 200);
  },
});

const getSeoSettingsRoute = defineRoute({
  method: "get",
  path: "/settings",
  auth: "admin",
  tags: ["SEO"],
  summary: "Get global SEO settings",
  operationId: "getGlobalSeoSettings",
  responses: {
    200: { description: "Global SEO settings", content: jsonContent(z.object({ success: z.boolean(), data: z.any() })) },
  },
  handler: async (c) => {
    const data = await getStoreSeoConfig(getDb(c.env.DB));
    if (!data) throw new NotFoundError("Store");
    return c.json({ success: true, data }, 200);
  },
});

const updateSeoSettingsRoute = defineRoute({
  method: "put",
  path: "/settings",
  auth: "admin",
  tags: ["SEO"],
  summary: "Update global SEO settings",
  operationId: "updateGlobalSeoSettings",
  body: updateSeoSettingsSchema,
  responses: {
    200: { description: "Updated global SEO settings", content: jsonContent(z.object({ success: z.boolean(), data: z.any() })) },
  },
  handler: async (c) => {
    const body = (c.req as unknown as { valid: (t: "json") => z.infer<typeof updateSeoSettingsSchema> }).valid("json");
    const data = await updateStoreSeoConfig(getDb(c.env.DB), body);
    if (!data) throw new NotFoundError("Store");
    return c.json({ success: true, data }, 200);
  },
});

const router = new OpenAPIHono<AppContext>();
router.openapi(aiGenerateSeoRoute.route, aiGenerateSeoRoute.handler);
router.openapi(listRedirectsRoute.route, listRedirectsRoute.handler);
router.openapi(createRedirectRoute.route, createRedirectRoute.handler);
router.openapi(deleteRedirectRoute.route, deleteRedirectRoute.handler);
router.openapi(getSeoSettingsRoute.route, getSeoSettingsRoute.handler);
router.openapi(updateSeoSettingsRoute.route, updateSeoSettingsRoute.handler);

export default router;
