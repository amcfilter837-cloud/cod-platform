import { OpenAPIHono, z } from "@hono/zod-openapi";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import type { AppContext } from "@/types";
import { getDb } from "@/db";
import { defineRoute } from "@/lib/route-builder";
import { SCOPES } from "../../../../cod-shared/rbac/scopes";
import { BusinessLogicError, NotFoundError, ValidationError } from "@/lib/errors/classes";
import { ERROR_CODES } from "../../../../cod-shared/errors/codes";
import {
  deliveryCompanies,
  orderProducts,
  orders,
  products,
  productVariants,
  rmaItems,
  rmaRequests,
  shipments,
  stores,
  RMA_STATUSES,
  RMA_TYPES,
} from "../../../../cod-shared/db/schema";
import { connectedCarrier, placeRefusal } from "@/endpoints/shipments/carrier-handoff";
import { carrierPlacesOf } from "../../../../cod-shared/carriers/places";
import { callCarrier } from "@/carriers/app-errors";
import { loggedCarrierCall } from "@/carriers/call-log";

const jsonContent = <T extends z.ZodType>(schema: T) => ({ "application/json": { schema } });

function formatVariationsTitle(variationsJson: string): string {
  try {
    const obj = JSON.parse(variationsJson) as Record<string, string>;
    return Object.values(obj).filter(Boolean).join(" / ");
  } catch {
    return variationsJson;
  }
}

function normalizeDzWhatsappDigits(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("213")) return digits;
  if (digits.startsWith("0") && digits.length === 10) return `213${digits.slice(1)}`;
  return digits;
}

function buildRmaWhatsappNotification(params: {
  lang: string;
  phone: string;
  customerName: string;
  orderNumber: string;
  status: string;
  type: string;
  oldLabel: string;
  requestedLabel: string;
  returnCondition: string | null;
  shippingFeeDzd: number;
  priceDifferenceDzd: number;
  adminNotes: string | null;
}): { phoneDigits: string; message: string; url: string } | null {
  const isDamagedReturn = params.returnCondition === "damaged_worn";
  if (
    !isDamagedReturn &&
    params.status !== "approved" &&
    params.status !== "carrier_dispatched" &&
    params.status !== "rejected"
  ) {
    return null;
  }
  const phoneDigits = normalizeDzWhatsappDigits(params.phone);
  if (!phoneDigits) return null;

  const isApproved = params.status === "approved" || params.status === "carrier_dispatched";
  const totalFee = Math.max(0, (params.shippingFeeDzd || 0) + (params.priceDifferenceDzd || 0));
  const lang = params.lang === "en" || params.lang === "fr" ? params.lang : "ar";

  let message = "";
  if (isDamagedReturn) {
    const newVar = params.requestedLabel ? ` (${params.requestedLabel})` : "";
    const oldVar = params.oldLabel || params.requestedLabel || "";
    if (lang === "ar") {
      const feeLine = totalFee > 0 ? `رسوم التوصيل/الفارق: ${totalFee} DZD` : "";
      message = [
        `مرحباً ${params.customerName}، بخصوص طلب التبديل رقم #${params.orderNumber}${newVar}.`,
        `بعد فحص القطعة المرتجعة (${oldVar})، تبيّن وجود تلف أو أثر استعمال، ولذلك لا يمكن إرجاعها إلى المخزون القابل للبيع أو إتمام التبديل وفق سياسة التبديل.`,
        feeLine,
        "إذا كان لديك استفسار أو ترغب في إرسال توضيح أو صورة، يسعدنا مساعدتك عبر هذا الرقم.",
      ]
        .filter(Boolean)
        .join("\n");
    } else if (lang === "fr") {
      const feeLine = totalFee > 0 ? `Frais de livraison / différence : ${totalFee} DZD` : "";
      message = [
        `Bonjour ${params.customerName}, concernant votre demande d'échange #${params.orderNumber}${newVar}.`,
        `Après vérification de l'article retourné (${oldVar}), nous avons constaté des traces d'usage ou de dommage, ce qui ne permet pas sa remise en stock vendable ni la validation de l'échange selon notre politique d'échange.`,
        feeLine,
        "Pour toute question ou précision, vous pouvez nous répondre directement ici.",
      ]
        .filter(Boolean)
        .join("\n");
    } else {
      const feeLine = totalFee > 0 ? `Delivery / difference fee: ${totalFee} DZD` : "";
      message = [
        `Hello ${params.customerName}, regarding your exchange request #${params.orderNumber}${newVar}.`,
        `After inspecting the returned item (${oldVar}), we found damage or signs of wear, so it cannot be returned to sellable stock or approved for exchange under our exchange policy.`,
        feeLine,
        "Feel free to reply here if you have any questions or need more details.",
      ]
        .filter(Boolean)
        .join("\n");
    }
  } else if (lang === "ar") {
    const actionLabel = params.type === "exchange" ? "التبديل" : "الاسترجاع";
    const statusLabel = isApproved ? `تمت الموافقة على طلب ${actionLabel}` : `تعذّرت الموافقة على طلب ${actionLabel}`;
    const parts = [
      `مرحباً، ${statusLabel} الخاص بطلبك رقم ${params.orderNumber}.`,
      params.requestedLabel ? `الاختيار المطلوب: ${params.requestedLabel}` : "",
      isApproved && totalFee > 0 ? `رسوم التوصيل/الفارق: ${totalFee} DZD` : isApproved ? "بدون رسوم إضافية" : "",
      params.adminNotes ? `ملاحظة: ${params.adminNotes}` : "",
    ].filter(Boolean);
    message = parts.join("\n");
  } else if (lang === "fr") {
    const actionLabel = params.type === "exchange" ? "d'échange" : "de retour";
    const statusLabel = isApproved ? `Votre demande ${actionLabel} a été approuvée` : `Votre demande ${actionLabel} a été refusée`;
    const parts = [
      `Bonjour, ${statusLabel} pour la commande ${params.orderNumber}.`,
      params.requestedLabel ? `Variante demandée : ${params.requestedLabel}` : "",
      isApproved && totalFee > 0 ? `Frais de livraison / différence : ${totalFee} DZD` : "",
      params.adminNotes ? `Note : ${params.adminNotes}` : "",
    ].filter(Boolean);
    message = parts.join("\n");
  } else {
    const actionLabel = params.type === "exchange" ? "exchange" : "return";
    const statusLabel = isApproved ? `Your ${actionLabel} request has been approved` : `Your ${actionLabel} request was declined`;
    const parts = [
      `Hello, ${statusLabel} for order ${params.orderNumber}.`,
      params.requestedLabel ? `Requested option: ${params.requestedLabel}` : "",
      isApproved && totalFee > 0 ? `Delivery / difference fee: ${totalFee} DZD` : "",
      params.adminNotes ? `Note: ${params.adminNotes}` : "",
    ].filter(Boolean);
    message = parts.join("\n");
  }

  return {
    phoneDigits,
    message,
    url: `https://wa.me/${phoneDigits}?text=${encodeURIComponent(message)}`,
  };
}

const listQuerySchema = z.object({
  status: z.enum(RMA_STATUSES).optional(),
  type: z.enum(RMA_TYPES).optional(),
  search: z.string().trim().optional(),
});

const patchBodySchema = z.object({
  status: z.enum(RMA_STATUSES).optional(),
  adminNotes: z.string().trim().max(1000).optional().nullable(),
  exchangeShippingFeeDzd: z.number().int().min(0).optional(),
  carrierCompanyId: z.string().trim().min(1).optional().nullable(),
  createCourierExchange: z.boolean().optional(),
  returnCondition: z.enum(["sellable", "damaged_worn"]).optional(),
  inspectionNotes: z.string().trim().max(1000).optional().nullable(),
  allowOutOfStockOverride: z.boolean().optional(),
});

const idParamSchema = z.object({ id: z.string().min(1) });

const listRoute = defineRoute({
  method: "get",
  path: "/",
  auth: { scope: SCOPES.ORDERS_READ },
  tags: ["Orders", "RMA"],
  summary: "List self-service exchange and return (RMA) requests",
  operationId: "listRmaRequests",
  query: listQuerySchema,
  responses: {
    200: { description: "List of RMA requests", content: jsonContent(z.any()) },
  },
  handler: async (c) => {
    const query = (c.req as unknown as { valid: (target: "query") => z.infer<typeof listQuerySchema> }).valid("query");
    const db = getDb(c.env.DB);

    const conditions = [];
    if (query.status) conditions.push(eq(rmaRequests.status, query.status));
    if (query.type) conditions.push(eq(rmaRequests.type, query.type));

    const rows = await db
      .select({
        id: rmaRequests.id,
        orderId: rmaRequests.orderId,
        orderNumber: orders.orderNumber,
        customerName: orders.customerName,
        customerPhone: rmaRequests.customerPhone,
        wilayaId: orders.wilayaId,
        communeId: orders.communeId,
        address: orders.address,
        deliveryType: orders.deliveryType,
        type: rmaRequests.type,
        status: rmaRequests.status,
        reason: rmaRequests.reason,
        customerNotes: rmaRequests.customerNotes,
        photoUrls: rmaRequests.photoUrls,
        priceDifferenceDzd: rmaRequests.priceDifferenceDzd,
        exchangeShippingFeeDzd: rmaRequests.exchangeShippingFeeDzd,
        newTrackingId: rmaRequests.newTrackingId,
        carrierCompanyId: rmaRequests.carrierCompanyId,
        carrierName: deliveryCompanies.name,
        adminNotes: rmaRequests.adminNotes,
        stockReservedAt: rmaRequests.stockReservedAt,
        stockReturnedAt: rmaRequests.stockReturnedAt,
        returnCondition: rmaRequests.returnCondition,
        inspectionNotes: rmaRequests.inspectionNotes,
        createdAt: rmaRequests.createdAt,
        updatedAt: rmaRequests.updatedAt,
      })
      .from(rmaRequests)
      .innerJoin(orders, eq(orders.id, rmaRequests.orderId))
      .leftJoin(deliveryCompanies, eq(deliveryCompanies.id, rmaRequests.carrierCompanyId))
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(rmaRequests.createdAt))
      .limit(100)
      .all();

    const search = query.search?.trim().toLowerCase();
    const filtered = search
      ? rows.filter(
          (r) =>
            r.orderNumber.toLowerCase().includes(search) ||
            r.customerName.toLowerCase().includes(search) ||
            r.customerPhone.toLowerCase().includes(search),
        )
      : rows;

    const rmaIds = filtered.map((r) => r.id);
    const itemsRows = rmaIds.length
      ? await db
          .select({
            id: rmaItems.id,
            rmaId: rmaItems.rmaId,
            orderItemId: rmaItems.orderItemId,
            productId: rmaItems.productId,
            productName: orderProducts.productName,
            oldVariantId: rmaItems.oldVariantId,
            oldVariantLabel: orderProducts.variantLabel,
            newVariantId: rmaItems.newVariantId,
            quantity: rmaItems.quantity,
            unitPrice: orderProducts.pricePerUnit,
          })
          .from(rmaItems)
          .innerJoin(orderProducts, eq(orderProducts.id, rmaItems.orderItemId))
          .where(inArray(rmaItems.rmaId, rmaIds))
          .all()
      : [];

    const newVariantIds = [...new Set(itemsRows.map((i) => i.newVariantId).filter((id): id is string => Boolean(id)))];
    const newVariants = newVariantIds.length
      ? await db
          .select({ id: productVariants.id, variations: productVariants.variations, price: productVariants.price })
          .from(productVariants)
          .where(inArray(productVariants.id, newVariantIds))
          .all()
      : [];
    const newVariantMap = new Map(newVariants.map((v) => [v.id, { title: formatVariationsTitle(v.variations), price: v.price }]));

    const itemsByRma = new Map<string, Array<Record<string, unknown>>>();
    for (const item of itemsRows) {
      const newVar = item.newVariantId ? newVariantMap.get(item.newVariantId) : null;
      const list = itemsByRma.get(item.rmaId) ?? [];
      list.push({
        ...item,
        newVariantLabel: newVar?.title ?? null,
        newVariantPrice: newVar?.price ?? null,
      });
      itemsByRma.set(item.rmaId, list);
    }

    const data = filtered.map((r) => {
      let photos: string[] = [];
      try {
        const parsed = JSON.parse(r.photoUrls);
        if (Array.isArray(parsed)) photos = parsed.filter((x): x is string => typeof x === "string");
      } catch {}
      return {
        ...r,
        photoUrls: photos,
        items: itemsByRma.get(r.id) ?? [],
      };
    });

    return c.json({ success: true, data }, 200);
  },
});

const patchRoute = defineRoute({
  method: "patch",
  path: "/{id}",
  auth: { anyOf: [SCOPES.ORDERS_UPDATE, SCOPES.DELIVERY_DISPATCH] },
  tags: ["Orders", "RMA"],
  summary: "Update RMA status, dispatch courier exchange parcel, or complete and adjust stock",
  operationId: "updateRmaRequest",
  params: idParamSchema,
  body: patchBodySchema,
  responses: {
    200: { description: "RMA updated", content: jsonContent(z.any()) },
    404: { description: "RMA request not found" },
  },
  handler: async (c) => {
    const id = c.req.param("id");
    if (!id) throw new ValidationError("Missing RMA id", ERROR_CODES.VALIDATION_FAILED);

    const body = (c.req as unknown as { valid: (target: "json") => z.infer<typeof patchBodySchema> }).valid("json");
    const db = getDb(c.env.DB);

    const rma = await db.select().from(rmaRequests).where(eq(rmaRequests.id, id)).get();
    if (!rma) throw new NotFoundError("RmaRequest", id);

    const order = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        customerName: orders.customerName,
        phone: orders.phone,
        address: orders.address,
        wilayaId: orders.wilayaId,
        communeId: orders.communeId,
        deliveryType: orders.deliveryType,
        stationCode: orders.stationCode,
        companyId: shipments.companyId,
      })
      .from(orders)
      .leftJoin(shipments, eq(shipments.orderId, orders.id))
      .where(eq(orders.id, rma.orderId))
      .get();

    if (!order) throw new NotFoundError("Order", rma.orderId);

    const items = await db
      .select({
        id: rmaItems.id,
        productId: rmaItems.productId,
        oldVariantId: rmaItems.oldVariantId,
        newVariantId: rmaItems.newVariantId,
        quantity: rmaItems.quantity,
        productName: orderProducts.productName,
        oldVariantLabel: orderProducts.variantLabel,
      })
      .from(rmaItems)
      .innerJoin(orderProducts, eq(orderProducts.id, rmaItems.orderItemId))
      .where(eq(rmaItems.rmaId, rma.id))
      .all();

    let nextStatus = body.status ?? rma.status;
    let nextTrackingId = rma.newTrackingId;
    let nextCarrierCompanyId = body.carrierCompanyId !== undefined ? body.carrierCompanyId : rma.carrierCompanyId;
    const nextShippingFee = body.exchangeShippingFeeDzd ?? rma.exchangeShippingFeeDzd;

    if (body.createCourierExchange) {
      if (rma.type !== "exchange") {
        throw new BusinessLogicError("Only exchange requests can dispatch a courier exchange parcel", ERROR_CODES.VALIDATION_FAILED);
      }
      if (rma.newTrackingId) {
        throw new BusinessLogicError("Exchange parcel already dispatched to carrier", ERROR_CODES.VALIDATION_FAILED);
      }

      const targetCompanyId = nextCarrierCompanyId ?? order.companyId;
      const company = targetCompanyId
        ? await db.select().from(deliveryCompanies).where(eq(deliveryCompanies.id, targetCompanyId)).get()
        : await db.select().from(deliveryCompanies).where(eq(deliveryCompanies.active, true)).get();

      if (!company) {
        throw new BusinessLogicError("No active delivery company found for exchange dispatch", ERROR_CODES.VALIDATION_FAILED);
      }
      if (!order.communeId) {
        throw new BusinessLogicError("Order has no communeId for carrier dispatch", ERROR_CODES.VALIDATION_FAILED);
      }

      const carrier = await connectedCarrier(company);
      const places = await carrierPlacesOf(db, company.id, [order.communeId]);
      const place = places.get(order.communeId);
      const refusal = placeRefusal(company, order.communeId, place, order.deliveryType, { orderId: order.id, rmaId: rma.id });
      if (refusal) throw refusal;

      const newVariantIds = items.map((i) => i.newVariantId).filter((vid): vid is string => Boolean(vid));
      const newVariants = newVariantIds.length
        ? await db.select({ id: productVariants.id, variations: productVariants.variations }).from(productVariants).where(inArray(productVariants.id, newVariantIds)).all()
        : [];
      const newVariantMap = new Map(newVariants.map((v) => [v.id, formatVariationsTitle(v.variations)]));

      const outgoingDesc = items
        .map((i) => `${i.quantity}x ${i.productName}${i.newVariantId && newVariantMap.get(i.newVariantId) ? ` (${newVariantMap.get(i.newVariantId)})` : ""}`)
        .join(", ");
      const collectDesc = items
        .map((i) => `${i.quantity}x ${i.productName}${i.oldVariantLabel ? ` (${i.oldVariantLabel})` : ""}`)
        .join(", ");

      const codCollectAmount = Math.max(0, rma.priceDifferenceDzd + nextShippingFee);
      const exchangeRef = `${order.orderNumber}-EX-${rma.id.slice(-4).toUpperCase()}`;

      const parcel = await loggedCarrierCall(
        db,
        { companyId: company.id, orderId: order.id, operation: "createShipment" },
        () =>
          callCarrier({ companyId: company.id, orderId: order.id }, () =>
            carrier.createShipment({
              reference: exchangeRef,
              customerName: order.customerName,
              phone: order.phone,
              address: order.address ?? "",
              destination: place!,
              amount: codCollectAmount,
              productDescription: outgoingDesc || `Échange ${order.orderNumber}`,
              stopDesk: order.deliveryType === "stop_desk",
              stationCode: order.stationCode ?? undefined,
              remarks: `Échange #${order.orderNumber} — ${rma.reason}`,
              isExchange: true,
              exchangeProductDescription: collectDesc || `Ancien colis ${order.orderNumber}`,
            }),
          ),
        (p) => ({ carrierParcelId: p.carrierParcelId, trackingNumber: p.trackingNumber }),
      );

      nextTrackingId = parcel.trackingNumber ?? parcel.carrierParcelId;
      nextCarrierCompanyId = company.id;
      nextStatus = "carrier_dispatched";
    }

    const now = new Date().toISOString();
    const stockStatements: unknown[] = [];
    let nextStockReservedAt = rma.stockReservedAt ?? null;
    let nextStockReturnedAt = rma.stockReturnedAt ?? null;

    // 1. Reserve replacement stock once when an exchange is approved/dispatched/completed
    const shouldReserve =
      rma.type === "exchange" &&
      (nextStatus === "approved" || nextStatus === "carrier_dispatched" || nextStatus === "completed") &&
      !nextStockReservedAt;

    if (shouldReserve) {
      for (const item of items) {
        if (item.newVariantId) {
          const variant = await db
            .select({ id: productVariants.id, inventory: productVariants.inventory })
            .from(productVariants)
            .where(eq(productVariants.id, item.newVariantId))
            .get();
          if (variant && variant.inventory !== null && variant.inventory < item.quantity && !body.allowOutOfStockOverride) {
            throw new BusinessLogicError(
              "Requested replacement variant is out of stock",
              ERROR_CODES.INSUFFICIENT_STOCK,
            );
          }
          stockStatements.push(
            db
              .update(productVariants)
              .set({ inventory: sql`MAX(0, COALESCE(${productVariants.inventory}, 0) - ${item.quantity})` })
              .where(eq(productVariants.id, item.newVariantId)),
          );
        } else if (item.productId) {
          const prod = await db
            .select({ id: products.id, inventory: products.inventory })
            .from(products)
            .where(eq(products.id, item.productId))
            .get();
          if (prod && prod.inventory !== null && prod.inventory < item.quantity && !body.allowOutOfStockOverride) {
            throw new BusinessLogicError(
              "Requested replacement product is out of stock",
              ERROR_CODES.INSUFFICIENT_STOCK,
            );
          }
          stockStatements.push(
            db
              .update(products)
              .set({ inventory: sql`MAX(0, COALESCE(${products.inventory}, 0) - ${item.quantity})` })
              .where(eq(products.id, item.productId)),
          );
        }
      }
      nextStockReservedAt = now;
    }

    // 2. Return original variant stock once when marked completed (only if sellable)
    const nextReturnCondition =
      nextStatus === "completed"
        ? (body.returnCondition ?? rma.returnCondition ?? "sellable")
        : (body.returnCondition ?? rma.returnCondition ?? null);
    const nextInspectionNotes =
      body.inspectionNotes !== undefined ? body.inspectionNotes : rma.inspectionNotes;
    const shouldReturn = nextStatus === "completed" && rma.status !== "completed" && !nextStockReturnedAt;
    if (shouldReturn) {
      if (nextReturnCondition === "sellable") {
        for (const item of items) {
          if (item.oldVariantId) {
            stockStatements.push(
              db
                .update(productVariants)
                .set({ inventory: sql`COALESCE(${productVariants.inventory}, 0) + ${item.quantity}` })
                .where(eq(productVariants.id, item.oldVariantId)),
            );
          } else if (item.productId) {
            stockStatements.push(
              db
                .update(products)
                .set({ inventory: sql`COALESCE(${products.inventory}, 0) + ${item.quantity}` })
                .where(eq(products.id, item.productId)),
            );
          }
        }
      }
      nextStockReturnedAt = now;
    }

    // 3. Release reserved replacement stock if rejected before completion
    const shouldRelease =
      rma.type === "exchange" &&
      nextStatus === "rejected" &&
      Boolean(nextStockReservedAt) &&
      !nextStockReturnedAt;

    if (shouldRelease) {
      for (const item of items) {
        if (item.newVariantId) {
          stockStatements.push(
            db
              .update(productVariants)
              .set({ inventory: sql`COALESCE(${productVariants.inventory}, 0) + ${item.quantity}` })
              .where(eq(productVariants.id, item.newVariantId)),
          );
        } else if (item.productId) {
          stockStatements.push(
            db
              .update(products)
              .set({ inventory: sql`COALESCE(${products.inventory}, 0) + ${item.quantity}` })
              .where(eq(products.id, item.productId)),
          );
        }
      }
      nextStockReservedAt = null;
    }

    const nextAdminNotes = body.adminNotes !== undefined ? body.adminNotes : rma.adminNotes;
    const updateRmaStmt = db
      .update(rmaRequests)
      .set({
        status: nextStatus,
        adminNotes: nextAdminNotes,
        exchangeShippingFeeDzd: nextShippingFee,
        newTrackingId: nextTrackingId,
        carrierCompanyId: nextCarrierCompanyId,
        stockReservedAt: nextStockReservedAt,
        stockReturnedAt: nextStockReturnedAt,
        returnCondition: nextReturnCondition,
        inspectionNotes: nextInspectionNotes,
        updatedAt: now,
      })
      .where(eq(rmaRequests.id, rma.id));

    await db.batch([...stockStatements, updateRmaStmt] as unknown as Parameters<typeof db.batch>[0]);

    const storeRow = await db.select({ lang: stores.lang }).from(stores).get();
    const requestedLabels: string[] = [];
    const newVarIds = items.map((i) => i.newVariantId).filter((v): v is string => Boolean(v));
    if (newVarIds.length > 0) {
      const newVars = await db
        .select({ id: productVariants.id, variations: productVariants.variations })
        .from(productVariants)
        .where(inArray(productVariants.id, newVarIds))
        .all();
      for (const nv of newVars) {
        const label = formatVariationsTitle(nv.variations);
        if (label) requestedLabels.push(label);
      }
    }

    const oldLabels = items.map((i) => i.oldVariantLabel || i.productName).filter(Boolean);
    const whatsappNotification = buildRmaWhatsappNotification({
      lang: storeRow?.lang ?? "ar",
      phone: order.phone,
      customerName: order.customerName,
      orderNumber: order.orderNumber,
      status: nextStatus,
      type: rma.type,
      oldLabel: oldLabels.join(", "),
      requestedLabel: requestedLabels.join(", "),
      returnCondition: nextReturnCondition,
      shippingFeeDzd: nextShippingFee,
      priceDifferenceDzd: rma.priceDifferenceDzd,
      adminNotes: nextAdminNotes,
    });

    return c.json(
      {
        success: true,
        data: {
          id: rma.id,
          status: nextStatus,
          newTrackingId: nextTrackingId,
          carrierCompanyId: nextCarrierCompanyId,
          exchangeShippingFeeDzd: nextShippingFee,
          stockReservedAt: nextStockReservedAt,
          stockReturnedAt: nextStockReturnedAt,
          returnCondition: nextReturnCondition,
          inspectionNotes: nextInspectionNotes,
          whatsappNotification,
        },
      },
      200,
    );
  },
});

const router = new OpenAPIHono<AppContext>();
router.openapi(listRoute.route, listRoute.handler);
router.openapi(patchRoute.route, patchRoute.handler);

export default router;
