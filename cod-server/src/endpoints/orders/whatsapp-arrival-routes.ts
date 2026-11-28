import { z } from "@hono/zod-openapi";
import type { Context } from "hono";
import type { AppContext } from "@/types";
import { getDb } from "@/db";
import { defineRoute } from "@/lib/route-builder";
import { SCOPES } from "../../../../cod-shared/rbac/scopes";
import {
  buildParcelArrivalMessage,
  getLatestWhatsappArrivalLog,
  getWhatsappArrivalSettings,
  triggerParcelArrivalWhatsApp,
  updateWhatsappArrivalSettings,
} from "@/services/whatsapp-arrival";

const updateArrivalSettingsSchema = z.object({
  whatsappArrivalEnabled: z.boolean().optional(),
  whatsappArrivalTrigger: z.enum(["arrived_commune_desk", "out_for_delivery", "both"]).optional(),
  whatsappArrivalTemplate: z.string().min(10).max(2000).optional(),
});

const testArrivalSchema = z.object({
  phone: z.string().min(6).max(32),
  template: z.string().optional(),
});

export async function getWhatsappArrivalSettingsHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const storeId = String(c.get("storeId") ?? "default");
  const data = await getWhatsappArrivalSettings(db, storeId);
  return c.json({ success: true, data }, 200);
}

export async function updateWhatsappArrivalSettingsHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const storeId = String(c.get("storeId") ?? "default");
  const body = ((c.req as any).valid?.("json") ??
    updateArrivalSettingsSchema.parse(await c.req.json())) as z.infer<typeof updateArrivalSettingsSchema>;
  const data = await updateWhatsappArrivalSettings(db, storeId, body);
  return c.json({ success: true, data }, 200);
}

export async function testWhatsappArrivalHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const storeId = String(c.get("storeId") ?? "default");
  const body = ((c.req as any).valid?.("json") ??
    testArrivalSchema.parse(await c.req.json())) as z.infer<typeof testArrivalSchema>;
  const settings = await getWhatsappArrivalSettings(db, storeId);
  const preview = buildParcelArrivalMessage(
    {
      customerName: "أمين بن علي",
      trackingId: "EC-9482710",
      communeName: "باب الزوار",
      wilayaName: "الجزائر",
      totalDzd: 3400,
      courierName: "Ecotrack",
    },
    [{ productName: "حذاء رياضي", variantLabel: "أسود / 43", quantity: 1 }],
    body.template?.trim() || settings.whatsappArrivalTemplate,
  );
  return c.json({ success: true, data: { phone: body.phone, preview } }, 200);
}

export async function sendOrderArrivalWhatsappHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const orderId = c.req.param("id")!;
  const storeId = String(c.get("storeId") ?? "default");
  const result = await triggerParcelArrivalWhatsApp(db, {
    orderId,
    storeId,
    forceResend: true,
  });
  return c.json({ success: true, data: result }, 200);
}

export async function getOrderArrivalWhatsappLogHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const orderId = c.req.param("id")!;
  const log = await getLatestWhatsappArrivalLog(db, orderId);
  return c.json({ success: true, data: log ?? null }, 200);
}

export const getWhatsappArrivalSettingsRoute = defineRoute({
  method: "get",
  path: "/whatsapp-arrival/settings",
  auth: { scope: SCOPES.ORDERS_READ },
  tags: ["Orders"],
  summary: "Get WhatsApp parcel arrival notification settings",
  operationId: "getWhatsappArrivalSettings",
  responses: { 200: { description: "Settings" } },
  handler: getWhatsappArrivalSettingsHandler,
});

export const updateWhatsappArrivalSettingsRoute = defineRoute({
  method: "put",
  path: "/whatsapp-arrival/settings",
  auth: { scope: SCOPES.ORDERS_UPDATE },
  tags: ["Orders"],
  summary: "Update WhatsApp parcel arrival notification settings",
  operationId: "updateWhatsappArrivalSettings",
  body: updateArrivalSettingsSchema,
  responses: { 200: { description: "Updated settings" } },
  handler: updateWhatsappArrivalSettingsHandler,
});

export const testWhatsappArrivalRoute = defineRoute({
  method: "post",
  path: "/whatsapp-arrival/test",
  auth: { scope: SCOPES.ORDERS_UPDATE },
  tags: ["Orders"],
  summary: "Preview/test WhatsApp parcel arrival message",
  operationId: "testWhatsappArrival",
  body: testArrivalSchema,
  responses: { 200: { description: "Rendered test preview" } },
  handler: testWhatsappArrivalHandler,
});

export const sendOrderArrivalWhatsappRoute = defineRoute({
  method: "post",
  path: "/{id}/send-arrival-whatsapp",
  auth: { scope: SCOPES.ORDERS_UPDATE },
  tags: ["Orders"],
  summary: "Send or resend rich WhatsApp parcel arrival notification",
  operationId: "sendOrderArrivalWhatsapp",
  params: z.object({ id: z.string().min(1) }),
  responses: { 200: { description: "Notification sent" } },
  handler: sendOrderArrivalWhatsappHandler,
});

export const getOrderArrivalWhatsappLogRoute = defineRoute({
  method: "get",
  path: "/{id}/whatsapp-arrival-log",
  auth: { scope: SCOPES.ORDERS_READ },
  tags: ["Orders"],
  summary: "Get latest WhatsApp parcel arrival notification log for an order",
  operationId: "getOrderArrivalWhatsappLog",
  params: z.object({ id: z.string().min(1) }),
  responses: { 200: { description: "Notification log" } },
  handler: getOrderArrivalWhatsappLogHandler,
});
