/**
 * Google Sheets Consumers (Events context): automated order and status sync
 * to Google Sheets via Webhook / Apps Script.
 */

import type { EventType } from "./catalogue";
import type { BusinessEvent } from "./log";
import type { OrderSnapshot, ShipmentSnapshot } from "./snapshots";

/** As stored on `event_consumers.kind`. */
export const GOOGLE_SHEETS_KIND = "google_sheets";
export const GOOGLE_SHEETS_CONSUMER_ID = "google-sheets";

/** What a Google Sheets Consumer syncs: order creation, edits, and status changes. */
export const GOOGLE_SHEETS_DEFAULT_EVENTS: readonly EventType[] = [
  "order.created",
  "order.updated",
  "order.confirmed",
  "order.unreachable",
  "order.preparing",
  "order.ready",
  "order.cancelled",
];

export interface GoogleSheetsRow {
  orderNumber: string;
  date: string;
  customerName: string;
  phone: string;
  wilaya: string;
  commune: string;
  deliveryType: string;
  products: string;
  totalAmount: number;
  currency: string;
  status: string;
  trackingId: string;
  notes: string;
}

export interface GoogleSheetsPayload {
  action: "sync_order";
  event: string;
  timestamp: string;
  row: GoogleSheetsRow;
  values: (string | number)[];
  tabName: string;
}

/** Formats an order snapshot into clean Algerian COD columns. */
export function formatOrderToGoogleSheetsRow(
  order: OrderSnapshot,
  shipment?: ShipmentSnapshot | null,
): GoogleSheetsRow {
  const wilayaText = order.destination.wilaya
    ? `${order.destination.wilaya.id} - ${order.destination.wilaya.name}`
    : "";
  const communeText =
    order.destination.commune?.name || order.destination.city || "";
  const deliveryTypeText =
    order.destination.deliveryType === "stop_desk" ? "StopDesk" : "Home";

  const productsText = (order.lines || [])
    .map((l) => `${l.name}${l.variantLabel ? ` (${l.variantLabel})` : ""} x${l.quantity}`)
    .join(" + ");

  const trackingId = shipment?.trackingNumber || "";

  return {
    orderNumber: `#${order.number}`,
    date: order.placedAt ? order.placedAt.replace("T", " ").slice(0, 19) : "",
    customerName: order.customer?.name || "",
    phone: order.customer?.phone || "",
    wilaya: wilayaText,
    commune: communeText,
    deliveryType: deliveryTypeText,
    products: productsText,
    totalAmount: Number(order.total?.amount ?? 0),
    currency: order.total?.currency ?? "DZD",
    status: order.status,
    trackingId,
    notes: order.notes || "",
  };
}

/** Prepares array of values ordered for sheet columns. */
export function toGoogleSheetsValues(row: GoogleSheetsRow): (string | number)[] {
  return [
    row.orderNumber,
    row.date,
    row.customerName,
    row.phone,
    row.wilaya,
    row.commune,
    row.deliveryType,
    row.products,
    row.totalAmount,
    row.status,
    row.trackingId,
    row.notes,
  ];
}
