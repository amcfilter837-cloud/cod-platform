/**
 * WhatsApp as a Consumer Kind (Event Deliveries):
 * Automated notifications for order creation and shipment dispatch.
 */

import { eq } from "drizzle-orm";
import type { ConsumerKind } from "./kind";
import {
  DEFAULT_WHATSAPP_TEMPLATES,
  WHATSAPP_KIND,
  renderTemplate,
  sendWhatsAppMessage,
  type WhatsAppProvider,
  type WhatsAppTemplates,
} from "../../../../cod-shared/whatsapp-automation/model";
import { storeWhatsappAutomationConfig, stores } from "@/db/schema";
import type { OrderSnapshot, ShipmentSnapshot } from "../../../../cod-shared/events/snapshots";
import { getWhatsappArrivalSettings, triggerParcelArrivalWhatsApp } from "@/services/whatsapp-arrival";

export const whatsappConsumer: ConsumerKind = {
  kind: WHATSAPP_KIND,
  cost: { external: 1, services: 2 },

  async deliver({ event, consumer, db, fetch: fetchFn, now }) {
    // 1. Read WhatsApp Automation configuration
    const config = await db
      .select()
      .from(storeWhatsappAutomationConfig)
      .where(eq(storeWhatsappAutomationConfig.id, "default"))
      .get();

    if (!config) {
      return { kind: "skipped", reason: "WhatsApp automation is not configured" };
    }

    // 2. Read store settings for default language and store name
    const store = await db.select().from(stores).limit(1).get();
    const storeLang = (store?.lang || "ar") as "ar" | "fr" | "en";
    const storeName = store?.name || "";

    // Parse templates
    let templates: WhatsAppTemplates = DEFAULT_WHATSAPP_TEMPLATES;
    try {
      if (config.templatesJson) {
        templates = { ...DEFAULT_WHATSAPP_TEMPLATES, ...JSON.parse(config.templatesJson) };
      }
    } catch {
      // Use defaults
    }

    const eventData = event.data as any;
    const order: OrderSnapshot | undefined = eventData?.order;
    const shipment: ShipmentSnapshot | undefined = eventData?.shipment;

    // Handle order.created
    if (event.type === "order.created") {
      if (!config.orderCreatedEnabled) {
        return { kind: "skipped", reason: "Order created WhatsApp notifications are disabled" };
      }
      if (!order || !order.customer?.phone) {
        return { kind: "skipped", reason: "Order has no customer phone number" };
      }

      const productsSummary = (order.lines || [])
        .map((l) => `${l.name} x${l.quantity}`)
        .join(", ");
      const wilayaName = order.destination?.wilaya?.name || "";

      const rawTemplate =
        templates.order_created?.[storeLang] || DEFAULT_WHATSAPP_TEMPLATES.order_created.ar;
      const message = renderTemplate(rawTemplate, {
        customerName: order.customer.name,
        orderNumber: order.number,
        productName: productsSummary,
        totalPrice: order.total?.amount,
        wilaya: wilayaName,
        storeName,
      });

      const result = await sendWhatsAppMessage({
        provider: config.provider as WhatsAppProvider,
        phoneNumberId: config.phoneNumberId,
        accessToken: config.accessToken,
        apiEndpoint: config.apiEndpoint,
        instanceId: config.instanceId,
        toPhone: order.customer.phone,
        message,
        fetchFn,
      });

      if (!result.ok) {
        return { kind: "retry", error: result.error || "Failed to send WhatsApp message" };
      }

      return { kind: "delivered", response: result.messageId || "ok" };
    }

    // Handle shipment dispatch (handed_off, out_for_delivery, dispatched)
    if (
      event.type === "shipment.handed_off" ||
      event.type === "shipment.out_for_delivery" ||
      (event.type as string) === "shipment.dispatched"
    ) {
      if (!config.shipmentDispatchedEnabled) {
        return { kind: "skipped", reason: "Shipment dispatch WhatsApp notifications are disabled" };
      }

      // Need customer phone from order
      const phone = order?.customer?.phone;
      if (!phone) {
        return { kind: "skipped", reason: "No recipient phone number on order" };
      }

      const customerName = order?.customer?.name || "";
      const trackingNumber = shipment?.trackingNumber || "";
      const trackingUrl =
        store?.domain
          ? `https://${store.domain}/track-order?tracking=${trackingNumber}`
          : `https://track.wocart.store/${trackingNumber}`;

      const rawTemplate =
        templates.shipment_dispatched?.[storeLang] || DEFAULT_WHATSAPP_TEMPLATES.shipment_dispatched.ar;
      const message = renderTemplate(rawTemplate, {
        customerName,
        orderNumber: order?.number || "",
        trackingUrl,
        wilaya: order?.destination?.wilaya?.name || "",
        storeName,
      });

      const result = await sendWhatsAppMessage({
        provider: config.provider as WhatsAppProvider,
        phoneNumberId: config.phoneNumberId,
        accessToken: config.accessToken,
        apiEndpoint: config.apiEndpoint,
        instanceId: config.instanceId,
        toPhone: phone,
        message,
        fetchFn,
      });

      if (event.type === "shipment.out_for_delivery" && order?.id) {
        const arrivalCfg = await getWhatsappArrivalSettings(db as any, store?.id ?? "default").catch(() => null);
        if (
          arrivalCfg?.whatsappArrivalEnabled &&
          (arrivalCfg.whatsappArrivalTrigger === "out_for_delivery" ||
            arrivalCfg.whatsappArrivalTrigger === "both")
        ) {
          await triggerParcelArrivalWhatsApp(db as any, {
            orderId: order.id,
            storeId: store?.id ?? "default",
            trackingId: trackingNumber || undefined,
          }).catch(() => null);
        }
      }

      if (!result.ok) {
        return { kind: "retry", error: result.error || "Failed to send WhatsApp message" };
      }

      return { kind: "delivered", response: result.messageId || "ok" };
    }

    return { kind: "skipped", reason: `Event ${event.type} not configured for WhatsApp notification` };
  },
};
