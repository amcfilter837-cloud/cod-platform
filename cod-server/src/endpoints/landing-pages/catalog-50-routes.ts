import { z } from "@hono/zod-openapi";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { defineRoute } from "@/lib/route-builder";
import { NotFoundError, ValidationError } from "@/lib/errors/classes";
import { SCOPES } from "../../../../cod-shared/rbac/scopes";
import { landingPages, products } from "../../../../cod-shared/db/schema";
import {
  ECOMMERCE_TEMPLATES_50,
  ECOMMERCE_TEMPLATE_CATEGORIES,
  findTemplate50ById,
  toBuilderDocumentFromTemplate50,
} from "../../../../cod-shared/templates/catalog-50";
import {
  findNicheLandingTheme,
  toBuilderDocumentFromNicheTheme,
} from "../../../../cod-shared/templates/niche-landing-themes-6";
import { sanitizeSeoSlug } from "../../../../cod-shared/seo/analyzer";

const jsonContent = <T extends z.ZodType>(schema: T) => ({
  "application/json": { schema },
});

export const listCatalog50TemplatesRoute = defineRoute({
  method: "get",
  path: "/templates/catalog",
  auth: { scope: SCOPES.LANDING_PAGES_READ },
  tags: ["Landing Pages"],
  summary: "List all 50 conversion-engineered COD templates",
  operationId: "listCatalog50Templates",
  query: z.object({
    category: z.string().optional(),
    q: z.string().optional(),
  }),
  responses: {
    200: {
      description: "50-template catalog and categories",
      content: jsonContent(z.object({ success: z.boolean(), data: z.any(), count: z.number().int() })),
    },
  },
  handler: async (c) => {
    const category = c.req.query("category")?.trim();
    const q = c.req.query("q")?.trim().toLowerCase();

    let filtered = ECOMMERCE_TEMPLATES_50;
    if (category && category !== "all") {
      filtered = filtered.filter((t) => t.category === category);
    }
    if (q) {
      filtered = filtered.filter(
        (t) =>
          t.nameAr.toLowerCase().includes(q) ||
          t.nameFr.toLowerCase().includes(q) ||
          t.badgeAr.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q)
      );
    }

    return c.json(
      {
        success: true,
        data: {
          categories: ECOMMERCE_TEMPLATE_CATEGORIES,
          templates: filtered,
        },
        count: filtered.length,
      },
      200
    );
  },
});

const fromTemplateBodySchema = z.object({
  templateId: z.string().min(1),
  productId: z.string().optional(),
  title: z.string().trim().min(1).max(200).optional(),
  customSlug: z.string().trim().min(2).max(80).optional(),
});

export const createLandingPageFromTemplateRoute = defineRoute({
  method: "post",
  path: "/from-template",
  auth: { scope: SCOPES.LANDING_PAGES_MANAGE },
  tags: ["Landing Pages"],
  summary: "Clone a template from the 50-template catalog into a new landing page",
  operationId: "createLandingPageFromTemplate",
  body: fromTemplateBodySchema,
  responses: {
    201: {
      description: "Created landing page",
      content: jsonContent(z.object({ success: z.boolean(), data: z.any() })),
    },
  },
  handler: async (c) => {
    const db = getDb(c.env.DB);
    const body = (c.req as unknown as { valid: (t: "json") => z.infer<typeof fromTemplateBodySchema> }).valid("json");
    const tpl = findTemplate50ById(body.templateId);
    const nicheTpl = tpl ? undefined : findNicheLandingTheme(body.templateId);
    if (!tpl && !nicheTpl) {
      throw new NotFoundError("Template", body.templateId);
    }

    let resolvedProductId = body.productId?.trim() || "";
    if (!resolvedProductId) {
      const [firstProduct] = await db.select().from(products).limit(1);
      if (!firstProduct) {
        throw new ValidationError("Create at least one product before cloning a template");
      }
      resolvedProductId = firstProduct.id;
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const baseSlug = sanitizeSeoSlug(body.customSlug || tpl?.slug || nicheTpl!.id) || (tpl?.slug ?? nicheTpl!.id);
    const slug = `${baseSlug}-${id.slice(0, 6)}`;
    const name = body.title?.trim() || tpl?.nameAr || nicheTpl!.nameAr;
    const builderDoc = tpl ? toBuilderDocumentFromTemplate50(tpl) : toBuilderDocumentFromNicheTheme(nicheTpl!);

    await db.insert(landingPages).values({
      id,
      productId: resolvedProductId,
      name,
      slug,
      status: "draft",
      builderJson: JSON.stringify(builderDoc),
      createdAt: now,
      updatedAt: now,
    });

    const [created] = await db
      .select()
      .from(landingPages)
      .where(eq(landingPages.id, id))
      .limit(1);

    return c.json({ success: true, data: created }, 201);
  },
});
