/**
 * The Google Sheets App: automated sync of orders & statuses to Google Sheets
 * via Webhook / Apps Script.
 */

import { OpenAPIHono, z } from "@hono/zod-openapi";
import type { Context } from "hono";
import { eq } from "drizzle-orm";
import type { AppContext } from "@/types";
import { defineRoute } from "@/lib/route-builder";
import { ValidationError } from "@/lib/errors/classes";
import { ERROR_CODES } from "../../../../cod-shared/errors/codes";
import { SCOPES } from "../../../../cod-shared/rbac/scopes";
import { eventConsumers, storeGoogleSheetsConfig } from "@/db/schema";
import { GOOGLE_SHEETS_CONSUMER_ID } from "../../../../cod-shared/events/google-sheets";
import { bodyOf, jsonContent, storeOf } from "./shared";

export const googleSheetsSetupSchema = z.object({
  webhookUrl: z.string().url().openapi({
    description: "Google Apps Script Web App Exec URL (https://script.google.com/macros/s/.../exec)",
    example: "https://script.google.com/macros/s/AKfycbx.../exec",
  }),
  sheetId: z.string().nullable().optional(),
  tabName: z.string().default("Orders").openapi({
    description: "The Google Sheets tab/sheet name to append and update rows in.",
    example: "Orders",
  }),
  enabled: z.boolean().default(true),
  syncOnStatusChange: z.boolean().default(true),
});

export const googleSheetsTestSchema = z.object({
  webhookUrl: z.string().url().optional(),
  tabName: z.string().optional(),
});

const GoogleSheetsConfigResponseSchema = z.object({
  success: z.boolean(),
  data: z
    .object({
      consumerId: z.string(),
      webhookUrl: z.string().nullable(),
      sheetId: z.string().nullable(),
      tabName: z.string(),
      enabled: z.boolean(),
      syncOnStatusChange: z.boolean(),
      lastSyncedAt: z.string().nullable(),
      createdAt: z.string(),
      updatedAt: z.string(),
    })
    .nullable(),
});

async function getGoogleSheets(c: Context<AppContext>) {
  const { db } = await storeOf(c);
  const row = await db
    .select()
    .from(storeGoogleSheetsConfig)
    .where(eq(storeGoogleSheetsConfig.consumerId, GOOGLE_SHEETS_CONSUMER_ID))
    .get();

  return c.json({ success: true, data: row ?? null }, 200);
}

async function saveGoogleSheets(c: Context<AppContext>) {
  const { db } = await storeOf(c);
  const body = bodyOf<typeof googleSheetsSetupSchema>(c);

  const webhookUrl = body.webhookUrl.trim();
  if (!webhookUrl) {
    throw new ValidationError("Google Sheets Webhook URL is required", ERROR_CODES.REQUIRED_FIELD_MISSING);
  }

  const now = new Date().toISOString();

  // 1. Upsert store_google_sheets_config
  const existing = await db
    .select()
    .from(storeGoogleSheetsConfig)
    .where(eq(storeGoogleSheetsConfig.consumerId, GOOGLE_SHEETS_CONSUMER_ID))
    .get();

  let saved;
  if (existing) {
    saved = await db
      .update(storeGoogleSheetsConfig)
      .set({
        webhookUrl,
        sheetId: body.sheetId ?? existing.sheetId,
        tabName: body.tabName ?? existing.tabName,
        enabled: body.enabled,
        syncOnStatusChange: body.syncOnStatusChange,
        updatedAt: now,
      })
      .where(eq(storeGoogleSheetsConfig.consumerId, GOOGLE_SHEETS_CONSUMER_ID))
      .returning()
      .get();
  } else {
    saved = await db
      .insert(storeGoogleSheetsConfig)
      .values({
        consumerId: GOOGLE_SHEETS_CONSUMER_ID,
        webhookUrl,
        sheetId: body.sheetId ?? null,
        tabName: body.tabName ?? "Orders",
        enabled: body.enabled,
        syncOnStatusChange: body.syncOnStatusChange,
        lastSyncedAt: null,
        createdAt: now,
        updatedAt: now,
      })
      .returning()
      .get();
  }

  // 2. Also ensure event_consumers has matching enabled flag
  await db
    .update(eventConsumers)
    .set({ enabled: Boolean(body.enabled), updatedAt: now })
    .where(eq(eventConsumers.id, GOOGLE_SHEETS_CONSUMER_ID));

  return c.json({ success: true, data: saved }, 200);
}

async function testGoogleSheets(c: Context<AppContext>) {
  const { db } = await storeOf(c);
  const body = bodyOf<typeof googleSheetsTestSchema>(c);

  let webhookUrl = body.webhookUrl?.trim();
  let tabName = body.tabName?.trim() || "Orders";

  if (!webhookUrl) {
    const stored = await db
      .select()
      .from(storeGoogleSheetsConfig)
      .where(eq(storeGoogleSheetsConfig.consumerId, GOOGLE_SHEETS_CONSUMER_ID))
      .get();
    webhookUrl = stored?.webhookUrl ?? "";
    if (stored?.tabName) tabName = stored.tabName;
  }

  if (!webhookUrl) {
    throw new ValidationError(
      "No Webhook URL provided or configured to test",
      ERROR_CODES.REQUIRED_FIELD_MISSING,
    );
  }

  const sampleRow = {
    orderNumber: "#TEST-1001",
    date: new Date().toISOString().replace("T", " ").slice(0, 19),
    customerName: "Mohamed Amine",
    phone: "0550123456",
    wilaya: "16 - Alger",
    commune: "Bab Ezzouar",
    deliveryType: "Home",
    products: "Veste Cuir Noir (L) x1 + T-shirt Blanc (M) x2",
    totalAmount: 8500,
    currency: "DZD",
    status: "confirmed",
    trackingId: "ZR-TEST-9912",
    notes: "Commande de test de synchronisation Wocart",
  };

  const sampleValues = [
    sampleRow.orderNumber,
    sampleRow.date,
    sampleRow.customerName,
    sampleRow.phone,
    sampleRow.wilaya,
    sampleRow.commune,
    sampleRow.deliveryType,
    sampleRow.products,
    sampleRow.totalAmount,
    sampleRow.status,
    sampleRow.trackingId,
    sampleRow.notes,
  ];

  const payload = {
    action: "sync_order",
    event: "order.created",
    timestamp: new Date().toISOString(),
    row: sampleRow,
    values: sampleValues,
    tabName,
  };

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "User-Agent": "Wocart-GoogleSheets/1.0",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new ValidationError(
      `Google Sheets Webhook responded with error HTTP ${response.status}`,
      ERROR_CODES.VALIDATION_FAILED,
    );
  }

  return c.json(
    {
      success: true,
      message: "Sample row successfully delivered to Google Sheets",
      httpStatus: response.status,
    },
    200,
  );
}

const getRoute = defineRoute({
  method: "get",
  path: "/google-sheets",
  auth: { scope: SCOPES.INTEGRATIONS_READ },
  tags: ["Apps"],
  summary: "Get Google Sheets sync setup",
  description: "Returns the store's Google Sheets sync configuration.",
  operationId: "getGoogleSheetsApp",
  responses: {
    200: { description: "Current configuration", content: jsonContent(GoogleSheetsConfigResponseSchema) },
  },
  handler: getGoogleSheets,
});

const saveRoute = defineRoute({
  method: "put",
  path: "/google-sheets",
  auth: { scope: SCOPES.INTEGRATIONS_MANAGE },
  tags: ["Apps"],
  summary: "Configure Google Sheets sync",
  description: "Sets the webhook URL, tab name, and enables/disables Google Sheets order sync.",
  operationId: "saveGoogleSheetsApp",
  body: googleSheetsSetupSchema,
  responses: {
    200: { description: "Updated configuration", content: jsonContent(GoogleSheetsConfigResponseSchema) },
  },
  handler: saveGoogleSheets,
});

const testRoute = defineRoute({
  method: "post",
  path: "/google-sheets/test",
  auth: { scope: SCOPES.INTEGRATIONS_MANAGE },
  tags: ["Apps"],
  summary: "Send test row to Google Sheets",
  description: "Sends a sample Algerian COD order row to verify Google Apps Script connectivity.",
  operationId: "testGoogleSheetsApp",
  body: googleSheetsTestSchema,
  responses: {
    200: {
      description: "Test result",
      content: jsonContent(
        z.object({
          success: z.boolean(),
          message: z.string(),
          httpStatus: z.number(),
        }),
      ),
    },
  },
  handler: testGoogleSheets,
});

const app = new OpenAPIHono<AppContext>();
app.openapi(getRoute.route, getRoute.handler);
app.openapi(saveRoute.route, saveRoute.handler);
app.openapi(testRoute.route, testRoute.handler);

export default app;
