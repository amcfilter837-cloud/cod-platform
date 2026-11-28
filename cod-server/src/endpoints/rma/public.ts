import { OpenAPIHono, z } from "@hono/zod-openapi";
import { desc, eq, inArray } from "drizzle-orm";
import type { Context } from "hono";
import type { AppContext } from "@/types";
import { getDb } from "@/db";
import { defineRoute } from "@/lib/route-builder";
import { BusinessLogicError, NotFoundError, ValidationError } from "@/lib/errors/classes";
import { ERROR_CODES } from "../../../../cod-shared/errors/codes";
import { samePhone } from "../../../../cod-shared/lib/phone";
import { orderProducts, orders, productVariants, rmaItems, rmaRequests, shipments } from "../../../../cod-shared/db/schema";
import { storefrontClientIp } from "@/lib/storefront-client-ip";

const DEFAULT_RETURN_WINDOW_DAYS = 7;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const jsonContent = <T extends z.ZodType>(schema: T) => ({ "application/json": { schema } });

function formatVariationsTitle(variationsJson: string): string {
  try {
    const obj = JSON.parse(variationsJson) as Record<string, string>;
    return Object.values(obj).filter(Boolean).join(" / ");
  } catch {
    return variationsJson;
  }
}

async function limitRmaLookups(c: Context<AppContext>, orderNumber: string): Promise<void> {
  const limiter = c.env.REVIEW_RATE_LIMITER;
  if (!limiter) return;
  const ip = storefrontClientIp(c);
  const keys = [`rma-lookup:${orderNumber.trim().toUpperCase()}`, ...(ip ? [`rma-lookup-ip:${ip}`] : [])];
  for (const key of keys) {
    let allowed = true;
    try {
      allowed = (await limiter.limit({ key })).success;
    } catch {
      continue;
    }
    if (!allowed) {
      throw new BusinessLogicError("Too many look-ups — try again in a minute", ERROR_CODES.ORDER_LOOKUP_RATE_LIMITED, { windowSeconds: 60 });
    }
  }
}

function isWithinReturnWindow(deliveredAt: string | null, windowDays = DEFAULT_RETURN_WINDOW_DAYS): boolean {
  if (!deliveredAt) return false;
  const deliveredMs = Date.parse(deliveredAt);
  if (!Number.isFinite(deliveredMs)) return false;
  const ageDays = (Date.now() - deliveredMs) / 86_400_000;
  return ageDays <= windowDays;
}

const lookupSchema = z.object({
  orderNumber: z.string().trim().min(1).max(64),
  phone: z.string().trim().min(6).max(32),
});

const submitSchema = z.object({
  orderNumber: z.string().trim().min(1).max(64),
  phone: z.string().trim().min(6).max(32),
  type: z.enum(["exchange", "return"]),
  reason: z.string().trim().min(2).max(160),
  customerNotes: z.string().trim().max(1000).optional().nullable(),
  photoUrls: z.array(z.string().trim().min(1).max(500)).max(3).optional().default([]),
  items: z
    .array(
      z.object({
        orderItemId: z.string().trim().min(1),
        newVariantId: z.string().trim().min(1).optional().nullable(),
        quantity: z.number().int().min(1).max(50),
      }),
    )
    .min(1),
});

const lookupRoute = defineRoute({
  method: "post",
  path: "/lookup",
  auth: "store",
  tags: ["Store API"],
  summary: "Look up delivered order items eligible for exchange or return",
  operationId: "lookupRmaOrder",
  body: lookupSchema,
  responses: {
    200: { description: "Eligible order items and available variants", content: jsonContent(z.any()) },
    404: { description: "Order not found or phone mismatch" },
  },
  handler: async (c) => {
    const { orderNumber, phone } = (c.req as unknown as { valid: (target: "json") => z.infer<typeof lookupSchema> }).valid("json");
    await limitRmaLookups(c, orderNumber);

    const db = getDb(c.env.DB);
    const normalizedOrderNumber = orderNumber.trim().toUpperCase();
    const order = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        phone: orders.phone,
        customerName: orders.customerName,
        deliveryFee: orders.deliveryFee,
        deliveredAt: shipments.deliveredAt,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .leftJoin(shipments, eq(shipments.orderId, orders.id))
      .where(eq(orders.orderNumber, normalizedOrderNumber))
      .get();

    if (!order || !samePhone(order.phone, phone)) {
      throw new NotFoundError("Order");
    }

    const delivered = Boolean(order.deliveredAt);
    const withinWindow = isWithinReturnWindow(order.deliveredAt, DEFAULT_RETURN_WINDOW_DAYS);
    const eligible = delivered && withinWindow;
    const ineligibleReason = !delivered ? "not_delivered" : !withinWindow ? "window_expired" : null;

    const lines = await db
      .select({
        orderItemId: orderProducts.id,
        productId: orderProducts.productId,
        productName: orderProducts.productName,
        variantId: orderProducts.variantId,
        variantLabel: orderProducts.variantLabel,
        quantity: orderProducts.quantity,
        unitPrice: orderProducts.pricePerUnit,
      })
      .from(orderProducts)
      .where(eq(orderProducts.orderId, order.id))
      .all();

    const productIds = [...new Set(lines.map((l) => l.productId).filter((id): id is string => Boolean(id)))];
    const variantsRows = productIds.length
      ? await db
          .select({
            id: productVariants.id,
            productId: productVariants.productId,
            variations: productVariants.variations,
            price: productVariants.price,
            stockQuantity: productVariants.inventory,
          })
          .from(productVariants)
          .where(inArray(productVariants.productId, productIds))
          .all()
      : [];

    const variantsByProduct = new Map<string, Array<{ id: string; productId: string; title: string; price: number; stockQuantity: number }>>();
    for (const v of variantsRows) {
      const list = variantsByProduct.get(v.productId) ?? [];
      list.push({
        id: v.id,
        productId: v.productId,
        title: formatVariationsTitle(v.variations),
        price: v.price,
        stockQuantity: v.stockQuantity,
      });
      variantsByProduct.set(v.productId, list);
    }

    const existingRequests = await db
      .select({
        id: rmaRequests.id,
        type: rmaRequests.type,
        status: rmaRequests.status,
        reason: rmaRequests.reason,
        newTrackingId: rmaRequests.newTrackingId,
        createdAt: rmaRequests.createdAt,
      })
      .from(rmaRequests)
      .where(eq(rmaRequests.orderId, order.id))
      .orderBy(desc(rmaRequests.createdAt))
      .all();

    return c.json(
      {
        success: true,
        data: {
          orderId: order.id,
          orderNumber: order.orderNumber,
          deliveredAt: order.deliveredAt,
          deliveryFee: order.deliveryFee,
          windowDays: DEFAULT_RETURN_WINDOW_DAYS,
          eligible,
          ineligibleReason,
          items: lines.map((line) => ({
            ...line,
            availableVariants: line.productId ? variantsByProduct.get(line.productId) ?? [] : [],
          })),
          existingRequests,
        },
      },
      200,
    );
  },
});

const submitRoute = defineRoute({
  method: "post",
  path: "/submit",
  auth: "store",
  tags: ["Store API"],
  summary: "Submit an exchange or return (RMA) request",
  operationId: "submitRmaRequest",
  body: submitSchema,
  responses: {
    201: { description: "RMA request created", content: jsonContent(z.any()) },
    400: { description: "Invalid request or order not eligible" },
    404: { description: "Order not found or phone mismatch" },
  },
  handler: async (c) => {
    const payload = (c.req as unknown as { valid: (target: "json") => z.infer<typeof submitSchema> }).valid("json");
    await limitRmaLookups(c, payload.orderNumber);

    const db = getDb(c.env.DB);
    const normalizedOrderNumber = payload.orderNumber.trim().toUpperCase();
    const order = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        phone: orders.phone,
        deliveryFee: orders.deliveryFee,
        deliveredAt: shipments.deliveredAt,
        companyId: shipments.companyId,
      })
      .from(orders)
      .leftJoin(shipments, eq(shipments.orderId, orders.id))
      .where(eq(orders.orderNumber, normalizedOrderNumber))
      .get();

    if (!order || !samePhone(order.phone, payload.phone)) {
      throw new NotFoundError("Order");
    }

    if (!order.deliveredAt || !isWithinReturnWindow(order.deliveredAt, DEFAULT_RETURN_WINDOW_DAYS)) {
      throw new BusinessLogicError(
        "Order is not eligible for self-service exchange or return",
        ERROR_CODES.VALIDATION_FAILED,
        { orderNumber: order.orderNumber },
      );
    }

    const orderLines = await db
      .select({
        id: orderProducts.id,
        productId: orderProducts.productId,
        variantId: orderProducts.variantId,
        quantity: orderProducts.quantity,
        unitPrice: orderProducts.pricePerUnit,
      })
      .from(orderProducts)
      .where(eq(orderProducts.orderId, order.id))
      .all();
    const lineMap = new Map(orderLines.map((l) => [l.id, l]));

    const requestedVariantIds = payload.items
      .map((i) => i.newVariantId)
      .filter((id): id is string => Boolean(id));
    const variantRows = requestedVariantIds.length
      ? await db
          .select({ id: productVariants.id, productId: productVariants.productId, price: productVariants.price })
          .from(productVariants)
          .where(inArray(productVariants.id, requestedVariantIds))
          .all()
      : [];
    const variantMap = new Map(variantRows.map((v) => [v.id, v]));

    let priceDifferenceDzd = 0;
    const now = new Date().toISOString();
    const rmaId = `rma_${crypto.randomUUID()}`;
    const itemInserts: Array<typeof rmaItems.$inferInsert> = [];

    for (const item of payload.items) {
      const orderLine = lineMap.get(item.orderItemId);
      if (!orderLine) {
        throw new ValidationError("Order item does not belong to this order", ERROR_CODES.VALIDATION_FAILED);
      }
      if (item.quantity > orderLine.quantity) {
        throw new ValidationError("Requested quantity exceeds ordered quantity", ERROR_CODES.VALIDATION_FAILED);
      }

      if (payload.type === "exchange" && item.newVariantId) {
        const newVariant = variantMap.get(item.newVariantId);
        if (!newVariant || (orderLine.productId && newVariant.productId !== orderLine.productId)) {
          throw new ValidationError("Selected replacement variant is invalid for this product", ERROR_CODES.VALIDATION_FAILED);
        }
        priceDifferenceDzd += Math.round((newVariant.price - orderLine.unitPrice) * item.quantity);
      }

      itemInserts.push({
        id: `rmai_${crypto.randomUUID()}`,
        rmaId,
        orderItemId: orderLine.id,
        productId: orderLine.productId,
        oldVariantId: orderLine.variantId,
        newVariantId: payload.type === "exchange" ? (item.newVariantId ?? null) : null,
        quantity: item.quantity,
      });
    }

    const exchangeShippingFeeDzd = payload.type === "exchange" ? Math.max(0, order.deliveryFee ?? 0) : 0;

    await db.batch([
      db.insert(rmaRequests).values({
        id: rmaId,
        orderId: order.id,
        customerPhone: order.phone,
        type: payload.type,
        status: "pending",
        reason: payload.reason,
        customerNotes: payload.customerNotes ?? null,
        photoUrls: JSON.stringify(payload.photoUrls.slice(0, 3)),
        priceDifferenceDzd,
        exchangeShippingFeeDzd,
        newTrackingId: null,
        carrierCompanyId: order.companyId ?? null,
        adminNotes: null,
        createdAt: now,
        updatedAt: now,
      }),
      ...itemInserts.map((row) => db.insert(rmaItems).values(row)),
    ]);

    return c.json(
      {
        success: true,
        data: {
          id: rmaId,
          status: "pending",
          type: payload.type,
          priceDifferenceDzd,
          exchangeShippingFeeDzd,
        },
      },
      201,
    );
  },
});

const router = new OpenAPIHono<AppContext>();
router.openapi(lookupRoute.route, lookupRoute.handler);
router.openapi(submitRoute.route, submitRoute.handler);

/**
 * POST /store/rma/upload
 * Public photo upload to R2 (`rma/...`) for exchange/return proof (max 5MB).
 */
router.post("/upload", async (c) => {
  if (!c.env.MEDIA_BUCKET) {
    return c.json({ success: false, error: "Media storage not configured" }, 503);
  }
  const contentType = c.req.header("content-type") ?? "";
  let fileBytes: ArrayBuffer;
  let mime = "image/jpeg";

  if (contentType.includes("multipart/form-data")) {
    const formData = await c.req.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return c.json({ success: false, error: "Missing file field" }, 400);
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return c.json({ success: false, error: "File exceeds 5MB limit" }, 400);
    }
    mime = file.type || "image/jpeg";
    if (!ALLOWED_MIME_EXT[mime]) {
      return c.json({ success: false, error: "Unsupported image format" }, 400);
    }
    fileBytes = await file.arrayBuffer();
  } else {
    mime = contentType.split(";")[0]?.trim() || "image/jpeg";
    if (!ALLOWED_MIME_EXT[mime]) {
      return c.json({ success: false, error: "Unsupported image format" }, 400);
    }
    fileBytes = await c.req.arrayBuffer();
    if (fileBytes.byteLength === 0 || fileBytes.byteLength > MAX_UPLOAD_BYTES) {
      return c.json({ success: false, error: "Invalid file size" }, 400);
    }
  }

  const ext = ALLOWED_MIME_EXT[mime] ?? "jpg";
  const key = `rma/${crypto.randomUUID()}.${ext}`;
  await c.env.MEDIA_BUCKET.put(key, fileBytes, {
    httpMetadata: { contentType: mime },
  });

  return c.json({ success: true, data: { key, url: `/media/${key}` } }, 201);
});

export default router;
