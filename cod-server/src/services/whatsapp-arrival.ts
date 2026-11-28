import { desc, eq } from "drizzle-orm";
import type { AppDb } from "@/db";
import {
  communes,
  deliveryCompanies,
  orderProducts,
  orders,
  shipments,
  storeWhatsappArrivalSettings,
  whatsappNotificationLogs,
  wilayas,
} from "../../../cod-shared/db/schema";
import { NotFoundError } from "@/lib/errors/classes";

export type WhatsappArrivalTrigger = "arrived_commune_desk" | "out_for_delivery" | "both";

export const DEFAULT_PARCEL_ARRIVAL_TEMPLATE = `السلام عليكم {الاسم} 👋

نُعلمك أن طلبيتك قد وصلت وهي متواجدة الآن في مكتب التوصيل ببلدية {البلدية} (ولاية {الولاية}) 📦

• المنتج: {المنتجات}
• رقم التتبع (Tracking): {رقم_التتبع}
• المبلغ المطلوب عند الاستلام: {المبلغ}

📍 موقع المكتب على الخريطة: {رابط_المكتب}

يرجى التوجه لاستلام طردك في أقرب وقت مصحوباً برقم التتبع. شكراً لثقتك بنا! 🙏`;

export interface WhatsappArrivalSettingsRecord {
  storeId: string;
  whatsappArrivalEnabled: boolean;
  whatsappArrivalTrigger: WhatsappArrivalTrigger;
  whatsappArrivalTemplate: string;
  updatedAt: string;
}

export async function getWhatsappArrivalSettings(
  db: AppDb,
  storeId = "default",
): Promise<WhatsappArrivalSettingsRecord> {
  const row = await db
    .select()
    .from(storeWhatsappArrivalSettings)
    .where(eq(storeWhatsappArrivalSettings.storeId, storeId))
    .get();

  if (!row) {
    return {
      storeId,
      whatsappArrivalEnabled: true,
      whatsappArrivalTrigger: "arrived_commune_desk",
      whatsappArrivalTemplate: DEFAULT_PARCEL_ARRIVAL_TEMPLATE,
      updatedAt: new Date().toISOString(),
    };
  }

  return {
    storeId: row.storeId,
    whatsappArrivalEnabled: Boolean(row.whatsappArrivalEnabled),
    whatsappArrivalTrigger: (row.whatsappArrivalTrigger as WhatsappArrivalTrigger) ?? "arrived_commune_desk",
    whatsappArrivalTemplate: row.whatsappArrivalTemplate || DEFAULT_PARCEL_ARRIVAL_TEMPLATE,
    updatedAt: row.updatedAt,
  };
}

export async function updateWhatsappArrivalSettings(
  db: AppDb,
  storeId: string,
  patch: Partial<Omit<WhatsappArrivalSettingsRecord, "storeId" | "updatedAt">>,
): Promise<WhatsappArrivalSettingsRecord> {
  const current = await getWhatsappArrivalSettings(db, storeId);
  const next: WhatsappArrivalSettingsRecord = {
    storeId,
    whatsappArrivalEnabled: patch.whatsappArrivalEnabled ?? current.whatsappArrivalEnabled,
    whatsappArrivalTrigger: patch.whatsappArrivalTrigger ?? current.whatsappArrivalTrigger,
    whatsappArrivalTemplate:
      patch.whatsappArrivalTemplate?.trim() || current.whatsappArrivalTemplate,
    updatedAt: new Date().toISOString(),
  };

  await db
    .insert(storeWhatsappArrivalSettings)
    .values({
      storeId: next.storeId,
      whatsappArrivalEnabled: next.whatsappArrivalEnabled,
      whatsappArrivalTrigger: next.whatsappArrivalTrigger,
      whatsappArrivalTemplate: next.whatsappArrivalTemplate,
      updatedAt: next.updatedAt,
    })
    .onConflictDoUpdate({
      target: storeWhatsappArrivalSettings.storeId,
      set: {
        whatsappArrivalEnabled: next.whatsappArrivalEnabled,
        whatsappArrivalTrigger: next.whatsappArrivalTrigger,
        whatsappArrivalTemplate: next.whatsappArrivalTemplate,
        updatedAt: next.updatedAt,
      },
    })
    .run();

  return next;
}

export interface ArrivalOrderItemInput {
  productName: string;
  variantLabel?: string | null;
  quantity: number;
}

export interface ArrivalOrderContext {
  customerName: string;
  trackingId: string;
  communeName: string;
  wilayaName: string;
  totalDzd: number;
  courierName: string;
}

export function formatOrderProductLine(item: ArrivalOrderItemInput): string {
  const qtyPrefix = item.quantity > 1 ? `${item.quantity}× ` : "";
  if (!item.variantLabel || !item.variantLabel.trim()) {
    return `${qtyPrefix}${item.productName}`;
  }
  const cleanVariant = item.variantLabel.trim();
  const parts = cleanVariant.split(/\s*[/·|•,-]\s*/).filter(Boolean);
  if (parts.length >= 2) {
    return `${qtyPrefix}${item.productName} — اللون: ${parts[0]} • المقاس: ${parts.slice(1).join(" / ")}`;
  }
  return `${qtyPrefix}${item.productName} — ${cleanVariant}`;
}

export function buildParcelArrivalMessage(
  order: ArrivalOrderContext,
  orderItems: ArrivalOrderItemInput[],
  template: string = DEFAULT_PARCEL_ARRIVAL_TEMPLATE,
): string {
  const productsText =
    orderItems.length > 0
      ? orderItems.map(formatOrderProductLine).join("\n• ")
      : "طلبية المتجر";
  const mapsQuery = [order.courierName, order.communeName, order.wilayaName]
    .filter((v) => v && v.trim().length > 0)
    .join(" ");
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery || "Algeria")}`;
  const formattedTotal = `${Math.round(order.totalDzd).toLocaleString("en-US")} دج`;

  return template
    .replaceAll("{الاسم}", order.customerName)
    .replaceAll("{المنتجات}", productsText)
    .replaceAll("{رقم_التتبع}", order.trackingId)
    .replaceAll("{البلدية}", order.communeName)
    .replaceAll("{الولاية}", order.wilayaName)
    .replaceAll("{المبلغ}", formattedTotal)
    .replaceAll("{شركة_التوصيل}", order.courierName)
    .replaceAll("{رابط_المكتب}", mapsUrl);
}

export async function triggerParcelArrivalWhatsApp(
  db: AppDb,
  params: {
    orderId: string;
    storeId?: string;
    courierName?: string;
    trackingId?: string;
    forceResend?: boolean;
  },
): Promise<{
  sent: boolean;
  alreadySent: boolean;
  messageBody: string;
  sentAt: string;
}> {
  const settings = await getWhatsappArrivalSettings(db, params.storeId ?? "default");
  const order = await db
    .select()
    .from(orders)
    .where(eq(orders.id, params.orderId))
    .get();
  if (!order) throw new NotFoundError("Order", params.orderId);

  const items = await db
    .select({
      productName: orderProducts.productName,
      variantLabel: orderProducts.variantLabel,
      quantity: orderProducts.quantity,
    })
    .from(orderProducts)
    .where(eq(orderProducts.orderId, params.orderId))
    .all();

  const shipment = await db
    .select()
    .from(shipments)
    .where(eq(shipments.orderId, params.orderId))
    .get();

  let courierName = params.courierName?.trim() || "Ecotrack";
  if (!params.courierName && shipment?.companyId) {
    const company = await db
      .select({ name: deliveryCompanies.name })
      .from(deliveryCompanies)
      .where(eq(deliveryCompanies.id, shipment.companyId))
      .get();
    if (company?.name) courierName = company.name;
  }

  let wilayaName = order.city ?? "";
  if (order.wilayaId) {
    const w = await db
      .select({ nameAr: wilayas.nameAr, name: wilayas.name })
      .from(wilayas)
      .where(eq(wilayas.id, order.wilayaId))
      .get();
    if (w) wilayaName = w.nameAr || w.name;
  }

  let communeName = order.city ?? "";
  if (order.communeId) {
    const cm = await db
      .select({ nameAr: communes.nameAr, name: communes.name })
      .from(communes)
      .where(eq(communes.id, order.communeId))
      .get();
    if (cm) communeName = cm.nameAr || cm.name;
  }

  const totalDzd = (order.price ?? 0) + (order.deliveryFee ?? 0) - (order.couponDiscount ?? 0);
  const trackingId = params.trackingId?.trim() || shipment?.trackingNumber || order.orderNumber;

  const messageBody = buildParcelArrivalMessage(
    {
      customerName: order.customerName,
      trackingId,
      communeName: communeName || wilayaName || "الجزائر",
      wilayaName: wilayaName || "الجزائر",
      totalDzd,
      courierName,
    },
    items,
    settings.whatsappArrivalTemplate,
  );

  const baseKey = `wa_arrived:${params.orderId}`;
  const existing = await db
    .select()
    .from(whatsappNotificationLogs)
    .where(eq(whatsappNotificationLogs.idempotencyKey, baseKey))
    .get();

  if (existing && !params.forceResend) {
    return {
      sent: false,
      alreadySent: true,
      messageBody: existing.messageBody,
      sentAt: existing.sentAt,
    };
  }

  const now = new Date().toISOString();
  const idempotencyKey = params.forceResend && existing
    ? `wa_arrived:${params.orderId}:resend:${Date.now()}`
    : baseKey;

  await db
    .insert(whatsappNotificationLogs)
    .values({
      id: `walog_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`,
      orderId: params.orderId,
      phone: order.phone,
      eventType: "parcel_arrived_commune",
      messageBody,
      status: "sent",
      idempotencyKey,
      sentAt: now,
    })
    .run();

  return {
    sent: true,
    alreadySent: false,
    messageBody,
    sentAt: now,
  };
}

export async function getLatestWhatsappArrivalLog(
  db: AppDb,
  orderId: string,
) {
  return db
    .select()
    .from(whatsappNotificationLogs)
    .where(eq(whatsappNotificationLogs.orderId, orderId))
    .orderBy(desc(whatsappNotificationLogs.sentAt))
    .get();
}
