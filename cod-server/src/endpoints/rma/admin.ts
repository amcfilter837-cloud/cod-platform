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

    // Automatically adjust stock when transitioning into `completed`
    if (nextStatus === "completed" && rma.status !== "completed") {
      const stockStatements = [];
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

        if (rma.type === "exchange") {
          if (item.newVariantId) {
            stockStatements.push(
              db
                .update(productVariants)
                .set({ inventory: sql`MAX(0, COALESCE(${productVariants.inventory}, 0) - ${item.quantity})` })
                .where(eq(productVariants.id, item.newVariantId)),
            );
          } else if (item.productId) {
            stockStatements.push(
              db
                .update(products)
                .set({ inventory: sql`MAX(0, COALESCE(${products.inventory}, 0) - ${item.quantity})` })
                .where(eq(products.id, item.productId)),
            );
          }
        }
      }
      if (stockStatements.length > 0) {
        await db.batch(stockStatements as [typeof stockStatements[0], ...typeof stockStatements]);
      }
    }

    const now = new Date().toISOString();
    await db
      .update(rmaRequests)
      .set({
        status: nextStatus,
        adminNotes: body.adminNotes !== undefined ? body.adminNotes : rma.adminNotes,
        exchangeShippingFeeDzd: nextShippingFee,
        newTrackingId: nextTrackingId,
        carrierCompanyId: nextCarrierCompanyId,
        updatedAt: now,
      })
      .where(eq(rmaRequests.id, rma.id));

    return c.json(
      {
        success: true,
        data: {
          id: rma.id,
          status: nextStatus,
          newTrackingId: nextTrackingId,
          carrierCompanyId: nextCarrierCompanyId,
          exchangeShippingFeeDzd: nextShippingFee,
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
