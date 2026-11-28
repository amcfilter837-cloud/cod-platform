import { OpenAPIHono, z } from "@hono/zod-openapi";
import type { AppContext } from "@/types";
import { getDb } from "@/db";
import { defineRoute } from "@/lib/route-builder";
import { SCOPES } from "../../../../cod-shared/rbac/scopes";
import { ConflictError, NotFoundError } from "@/lib/errors/classes";
import { ERROR_CODES } from "../../../../cod-shared/errors/codes";
import {
  createPromoCode,
  deletePromoCode,
  listPromoCodesWithStats,
  updatePromoCode,
  validatePromoCode,
} from "@/services/promo-codes";

const jsonContent = <T extends z.ZodType>(schema: T) => ({
  "application/json": { schema },
});

const promoDiscountTypeSchema = z.enum(["percentage", "fixed_dzd", "free_shipping"]);

const validatePromoBodySchema = z.object({
  code: z.string().trim().min(1).max(64),
  subtotalDzd: z.number().min(0),
  deliveryFee: z.number().min(0).optional().default(0),
});

const createPromoBodySchema = z.object({
  code: z.string().trim().min(2).max(64),
  influencerName: z.string().trim().min(1).max(120),
  discountType: promoDiscountTypeSchema,
  discountValue: z.number().int().min(0).default(0),
  minOrderDzd: z.number().int().min(0).optional().default(0),
  maxUses: z.number().int().positive().nullable().optional(),
  expiresAt: z.string().nullable().optional(),
  isActive: z.boolean().optional().default(true),
});

const updatePromoBodySchema = z.object({
  influencerName: z.string().trim().min(1).max(120).optional(),
  isActive: z.boolean().optional(),
  maxUses: z.number().int().positive().nullable().optional(),
  expiresAt: z.string().nullable().optional(),
});

const idParamsSchema = z.object({
  id: z.string().min(1),
});

const validatePromoRoute = defineRoute({
  method: "post",
  path: "/validate",
  auth: "public",
  tags: ["Promo Codes"],
  summary: "Validate a promo code (public storefront)",
  operationId: "validatePromoCodePublic",
  body: validatePromoBodySchema,
  responses: {
    200: {
      description: "Validation result and computed discount",
      content: jsonContent(z.object({ success: z.boolean(), data: z.any() })),
    },
  },
  handler: async (c) => {
    const db = getDb(c.env.DB);
    const body = (c.req as unknown as { valid: (t: "json") => z.infer<typeof validatePromoBodySchema> }).valid("json");
    const result = await validatePromoCode(db, body);
    if (!result.valid) {
      return c.json(
        {
          success: false,
          data: {
            valid: false,
            reason: result.reason,
            minOrderDzd: result.minOrderDzd ?? null,
          },
        },
        200
      );
    }

    return c.json(
      {
        success: true,
        data: {
          valid: true,
          code: result.promo.code,
          influencerName: result.promo.influencerName,
          discountType: result.promo.discountType,
          discountValue: result.promo.discountValue,
          discountDzd: result.discountDzd,
          freeShipping: result.freeShipping,
          finalSubtotalDzd: result.finalSubtotalDzd,
          finalTotalDzd: result.finalTotalDzd,
        },
      },
      200
    );
  },
});

const listPromoCodesRoute = defineRoute({
  method: "get",
  path: "/",
  auth: { scope: SCOPES.COUPONS_READ },
  tags: ["Promo Codes"],
  summary: "List influencer promo codes with attribution stats",
  operationId: "listPromoCodes",
  responses: {
    200: {
      description: "Promo codes and live stats",
      content: jsonContent(z.object({ success: z.boolean(), data: z.array(z.any()), count: z.number().int() })),
    },
  },
  handler: async (c) => {
    const data = await listPromoCodesWithStats(getDb(c.env.DB));
    return c.json({ success: true, data, count: data.length }, 200);
  },
});

const createPromoCodeRoute = defineRoute({
  method: "post",
  path: "/",
  auth: { scope: SCOPES.COUPONS_MANAGE },
  tags: ["Promo Codes"],
  summary: "Create an influencer promo code",
  operationId: "createPromoCode",
  body: createPromoBodySchema,
  responses: {
    201: {
      description: "Promo code created",
      content: jsonContent(z.object({ success: z.boolean(), data: z.any() })),
    },
  },
  handler: async (c) => {
    const body = (c.req as unknown as { valid: (t: "json") => z.infer<typeof createPromoBodySchema> }).valid("json");
    try {
      const created = await createPromoCode(getDb(c.env.DB), body);
      return c.json({ success: true, data: created }, 201);
    } catch (err: any) {
      if (String(err?.message ?? "").includes("UNIQUE")) {
        throw new ConflictError("Promo code already exists", ERROR_CODES.COUPON_CODE_TAKEN);
      }
      throw err;
    }
  },
});

const updatePromoCodeRoute = defineRoute({
  method: "patch",
  path: "/{id}",
  auth: { scope: SCOPES.COUPONS_MANAGE },
  tags: ["Promo Codes"],
  summary: "Update a promo code",
  operationId: "updatePromoCode",
  params: idParamsSchema,
  body: updatePromoBodySchema,
  responses: {
    200: {
      description: "Promo code updated",
      content: jsonContent(z.object({ success: z.boolean(), data: z.any() })),
    },
  },
  handler: async (c) => {
    const id = c.req.param("id")!;
    const body = (c.req as unknown as { valid: (t: "json") => z.infer<typeof updatePromoBodySchema> }).valid("json");
    const updated = await updatePromoCode(getDb(c.env.DB), id, body);
    if (!updated) throw new NotFoundError("PromoCode", id);
    return c.json({ success: true, data: updated }, 200);
  },
});

const deletePromoCodeRoute = defineRoute({
  method: "delete",
  path: "/{id}",
  auth: { scope: SCOPES.COUPONS_MANAGE },
  tags: ["Promo Codes"],
  summary: "Delete a promo code",
  operationId: "deletePromoCode",
  params: idParamsSchema,
  responses: {
    200: {
      description: "Promo code deleted",
      content: jsonContent(z.object({ success: z.boolean() })),
    },
  },
  handler: async (c) => {
    const id = c.req.param("id")!;
    const ok = await deletePromoCode(getDb(c.env.DB), id);
    if (!ok) throw new NotFoundError("PromoCode", id);
    return c.json({ success: true }, 200);
  },
});

export const promoCodesPublicRoutes = new OpenAPIHono<AppContext>();
promoCodesPublicRoutes.openapi(validatePromoRoute.route, validatePromoRoute.handler);

export const promoCodesAdminRoutes = new OpenAPIHono<AppContext>();
promoCodesAdminRoutes.openapi(listPromoCodesRoute.route, listPromoCodesRoute.handler);
promoCodesAdminRoutes.openapi(createPromoCodeRoute.route, createPromoCodeRoute.handler);
promoCodesAdminRoutes.openapi(updatePromoCodeRoute.route, updatePromoCodeRoute.handler);
promoCodesAdminRoutes.openapi(deletePromoCodeRoute.route, deletePromoCodeRoute.handler);
