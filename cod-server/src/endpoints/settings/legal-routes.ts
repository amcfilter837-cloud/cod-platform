import { OpenAPIHono, z } from "@hono/zod-openapi";
import type { AppContext } from "@/types";
import { getDb } from "@/db";
import { defineRoute } from "@/lib/route-builder";
import { NotFoundError } from "@/lib/errors/classes";
import {
  checkDomainDnsAndSsl,
  generateAlgerianCodPolicies,
  getStoreLegalSettings,
  upsertStoreLegalSettings,
} from "@/services/legal-and-domain";

const jsonContent = <T extends z.ZodType>(schema: T) => ({
  "application/json": { schema },
});

const updateLegalBodySchema = z.object({
  privacyPolicy: z.string().optional(),
  returnExchangePolicy: z.string().optional(),
  termsOfService: z.string().optional(),
  aboutUs: z.string().optional(),
  contactPhone: z.string().max(64).optional(),
  contactEmail: z.string().max(160).optional(),
  businessAddress: z.string().max(300).optional(),
  returnWindowDays: z.number().int().min(1).max(30).optional(),
  customDomain: z.string().max(255).nullable().optional(),
  whatsappNumber: z.string().max(30).optional(),
  facebookUrl: z.string().url().max(500).optional(),
  instagramUrl: z.string().url().max(500).optional(),
  tiktokUrl: z.string().url().max(500).optional(),
  snapchatUrl: z.string().url().max(500).optional(),
  supportPhone: z.string().max(30).optional(),
});

const generateLegalBodySchema = z.object({
  storeName: z.string().optional(),
  contactPhone: z.string().optional(),
  contactEmail: z.string().optional(),
  businessAddress: z.string().optional(),
  returnWindowDays: z.number().int().min(1).max(30).optional(),
});

const getLegalSettingsRoute = defineRoute({
  method: "get",
  path: "/legal",
  auth: "admin",
  tags: ["Store Settings"],
  summary: "Get legal policies and custom domain settings",
  operationId: "getStoreLegalSettings",
  responses: {
    200: { description: "Legal settings", content: jsonContent(z.object({ success: z.boolean(), data: z.any() })) },
  },
  handler: async (c) => {
    const data = await getStoreLegalSettings(getDb(c.env.DB));
    if (!data) throw new NotFoundError("Store");
    return c.json({ success: true, data }, 200);
  },
});

const updateLegalSettingsRoute = defineRoute({
  method: "put",
  path: "/legal",
  auth: "admin",
  tags: ["Store Settings"],
  summary: "Update legal policies and custom domain settings",
  operationId: "updateStoreLegalSettings",
  body: updateLegalBodySchema,
  responses: {
    200: { description: "Updated legal settings", content: jsonContent(z.object({ success: z.boolean(), data: z.any() })) },
  },
  handler: async (c) => {
    const body = (c.req as unknown as { valid: (t: "json") => z.infer<typeof updateLegalBodySchema> }).valid("json");
    const data = await upsertStoreLegalSettings(getDb(c.env.DB), body);
    if (!data) throw new NotFoundError("Store");
    return c.json({ success: true, data }, 200);
  },
});

const generateLegalSettingsRoute = defineRoute({
  method: "post",
  path: "/legal/generate",
  auth: "admin",
  tags: ["Store Settings"],
  summary: "Auto-generate Meta/TikTok-compliant Arabic/French legal policies",
  operationId: "generateStoreLegalSettings",
  body: generateLegalBodySchema,
  responses: {
    200: { description: "Generated legal policies", content: jsonContent(z.object({ success: z.boolean(), data: z.any() })) },
  },
  handler: async (c) => {
    const db = getDb(c.env.DB);
    const current = await getStoreLegalSettings(db);
    if (!current) throw new NotFoundError("Store");
    const body = (c.req as unknown as { valid: (t: "json") => z.infer<typeof generateLegalBodySchema> }).valid("json");

    const generated = generateAlgerianCodPolicies({
      storeName: body.storeName ?? current.storeName,
      contactPhone: body.contactPhone ?? current.contactPhone,
      contactEmail: body.contactEmail ?? current.contactEmail,
      businessAddress: body.businessAddress ?? current.businessAddress,
      returnWindowDays: body.returnWindowDays ?? current.returnWindowDays,
    });

    const data = await upsertStoreLegalSettings(db, {
      ...generated,
      contactPhone: body.contactPhone ?? current.contactPhone,
      contactEmail: body.contactEmail ?? current.contactEmail,
      businessAddress: body.businessAddress ?? current.businessAddress,
      returnWindowDays: body.returnWindowDays ?? current.returnWindowDays,
    });
    return c.json({ success: true, data }, 200);
  },
});

const domainCheckRoute = defineRoute({
  method: "get",
  path: "/domain-check",
  auth: "admin",
  tags: ["Store Settings"],
  summary: "Check custom domain DNS resolution and SSL status",
  operationId: "checkStoreDomain",
  query: z.object({ domain: z.string().optional() }),
  responses: {
    200: { description: "Domain DNS & SSL check result", content: jsonContent(z.object({ success: z.boolean(), data: z.any() })) },
  },
  handler: async (c) => {
    const db = getDb(c.env.DB);
    const current = await getStoreLegalSettings(db);
    if (!current) throw new NotFoundError("Store");
    const domain = c.req.query("domain")?.trim() || current.customDomain || "";
    const result = await checkDomainDnsAndSsl(domain);
    if (domain) {
      await upsertStoreLegalSettings(db, {
        customDomain: result.domain,
        domainStatus: result.status,
      });
    }
    return c.json({ success: true, data: result }, 200);
  },
});

export const settingsLegalRoutes = new OpenAPIHono<AppContext>();
settingsLegalRoutes.openapi(getLegalSettingsRoute.route, getLegalSettingsRoute.handler);
settingsLegalRoutes.openapi(updateLegalSettingsRoute.route, updateLegalSettingsRoute.handler);
settingsLegalRoutes.openapi(generateLegalSettingsRoute.route, generateLegalSettingsRoute.handler);
settingsLegalRoutes.openapi(domainCheckRoute.route, domainCheckRoute.handler);
