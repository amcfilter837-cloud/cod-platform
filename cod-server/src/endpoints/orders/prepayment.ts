/**
 * Bulk Labels/Picking List & BaridiMob/CCP Prepayment Endpoints
 *
 * Mounted on /api/orders via orders/routes.ts.
 */
import { z } from "@hono/zod-openapi";
import { eq, inArray } from "drizzle-orm";
import type { Context } from "hono";
import type { AppContext } from "@/types";
import { getDb } from "@/db";
import { orderProducts, orders, shipments } from "@/db/schema";
import { defineRoute } from "@/lib/route-builder";
import { NotFoundError, ValidationError } from "@/lib/errors/classes";
import { SCOPES } from "../../../../cod-shared/rbac/scopes";

export async function bulkPickingHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const rawIds = c.req.query("ids") ?? "";
  const ids = rawIds
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 100);

  if (ids.length === 0) {
    return c.json({ success: true, data: { labels: [], pickingList: [] } });
  }

  const [orderRows, lineRows, shipmentRows] = await Promise.all([
    db.select().from(orders).where(inArray(orders.id, ids)).all(),
    db.select().from(orderProducts).where(inArray(orderProducts.orderId, ids)).all(),
    db.select().from(shipments).where(inArray(shipments.orderId, ids)).all(),
  ]);

  const linesByOrder = new Map<string, typeof lineRows>();
  const pickingMap = new Map<
    string,
    { key: string; productName: string; variantLabel: string; totalQty: number }
  >();

  for (const line of lineRows) {
    const arr = linesByOrder.get(line.orderId) ?? [];
    arr.push(line);
    linesByOrder.set(line.orderId, arr);

    const variantLabel = line.variantLabel ?? "";
    const key = `${line.productId ?? line.productName}::${variantLabel}`;
    const existing = pickingMap.get(key) ?? {
      key,
      productName: line.productName,
      variantLabel,
      totalQty: 0,
    };
    existing.totalQty += line.quantity;
    pickingMap.set(key, existing);
  }

  const shipmentByOrder = new Map(shipmentRows.map((s) => [s.orderId, s]));

  const labels = orderRows.map((o) => {
    const ship = shipmentByOrder.get(o.id);
    const items = (linesByOrder.get(o.id) ?? []).map((l) => ({
      productName: l.productName,
      variantLabel: l.variantLabel ?? "",
      quantity: l.quantity,
    }));
    return {
      orderId: o.id,
      orderNumber: o.orderNumber,
      trackingId: ship?.carrierParcelId ?? o.orderNumber,
      customerName: o.customerName,
      customerPhone: o.phone,
      wilayaName: o.city ?? "",
      communeName: o.address ?? "",
      codAmountDzd: o.prepaymentStatus === "prepaid" ? 0 : o.price,
      prepaymentStatus: o.prepaymentStatus,
      items,
    };
  });

  return c.json({
    success: true,
    data: {
      labels,
      pickingList: [...pickingMap.values()].sort((a, b) => b.totalQty - a.totalQty),
    },
  });
}

export async function uploadPaymentReceiptHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const orderId = c.req.param("id") ?? "";
  const existing = await db
    .select({ id: orders.id })
    .from(orders)
    .where(eq(orders.id, orderId))
    .get();
  if (!existing) throw new NotFoundError("Order", orderId);

  const formData = await c.req.formData();
  const file = formData.get("file");
  if (!file || !(file instanceof File)) {
    throw new ValidationError("Missing receipt image file");
  }
  if (file.size === 0 || file.size > 6 * 1024 * 1024) {
    throw new ValidationError("Receipt image must be under 6MB");
  }

  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const key = `receipts/${orderId}.${ext}`;
  if (c.env.MEDIA_BUCKET) {
    await c.env.MEDIA_BUCKET.put(key, await file.arrayBuffer(), {
      httpMetadata: { contentType: file.type || "image/jpeg" },
    });
  }

  const receiptUrl = `/media/${key}`;
  await db
    .update(orders)
    .set({
      prepaymentStatus: "pending_verification",
      prepaymentReceiptUrl: receiptUrl,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(orders.id, orderId))
    .run();

  return c.json({ success: true, data: { receiptUrl, prepaymentStatus: "pending_verification" } });
}

export async function confirmPrepaymentHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const orderId = c.req.param("id") ?? "";
  const existing = await db
    .select({ id: orders.id })
    .from(orders)
    .where(eq(orders.id, orderId))
    .get();
  if (!existing) throw new NotFoundError("Order", orderId);

  const now = new Date().toISOString();
  await db
    .update(orders)
    .set({
      prepaymentStatus: "prepaid",
      prepaidAt: now,
      price: 0,
      updatedAt: now,
    })
    .where(eq(orders.id, orderId))
    .run();

  return c.json({ success: true, data: { prepaymentStatus: "prepaid", codAmountDzd: 0 } });
}

export const bulkPickingRoute = defineRoute({
  method: "get",
  path: "/bulk-picking",
  auth: { scope: SCOPES.ORDERS_READ },
  tags: ["Orders"],
  summary: "Generate bulk shipping labels and warehouse picking list for selected orders",
  operationId: "getOrdersBulkPicking",
  responses: {
    200: {
      description: "Labels and grouped picking list",
      content: { "application/json": { schema: z.object({ success: z.boolean(), data: z.any() }) } },
    },
  },
  handler: bulkPickingHandler,
});

export const uploadPaymentReceiptRoute = defineRoute({
  method: "post",
  path: "/{id}/payment-receipt",
  auth: { scope: SCOPES.ORDERS_UPDATE },
  tags: ["Orders"],
  summary: "Upload BaridiMob/CCP prepayment receipt for an order",
  operationId: "uploadOrderPaymentReceipt",
  params: z.object({ id: z.string() }),
  responses: {
    200: {
      description: "Receipt uploaded",
      content: { "application/json": { schema: z.object({ success: z.boolean(), data: z.any() }) } },
    },
  },
  handler: uploadPaymentReceiptHandler,
});

export const confirmPrepaymentRoute = defineRoute({
  method: "post",
  path: "/{id}/confirm-prepayment",
  auth: { scope: SCOPES.ORDERS_UPDATE },
  tags: ["Orders"],
  summary: "Confirm BaridiMob/CCP prepayment and zero out COD collection amount",
  operationId: "confirmOrderPrepayment",
  params: z.object({ id: z.string() }),
  responses: {
    200: {
      description: "Prepayment confirmed",
      content: { "application/json": { schema: z.object({ success: z.boolean(), data: z.any() }) } },
    },
  },
  handler: confirmPrepaymentHandler,
});
