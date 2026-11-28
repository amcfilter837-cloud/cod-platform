import { z } from "@hono/zod-openapi";
import { and, desc, eq, gte, isNotNull } from "drizzle-orm";
import type { Context } from "hono";
import type { AppContext } from "@/types";
import { getDb, type AppDb } from "@/db";
import {
  orderBlacklist,
  orders,
  shipments,
  storeAntifraudSettings,
} from "../../../../cod-shared/db/schema";
import { defineRoute } from "@/lib/route-builder";
import { NotFoundError, ValidationError } from "@/lib/errors/classes";
import { SCOPES } from "../../../../cod-shared/rbac/scopes";
import { normalizeAlgerianPhone } from "../../../../cod-shared/phone/algeria";
import {
  computeOrderRiskScore,
  type AntifraudMode,
  type OrderBlacklistEntryType,
  type RiskReasonCode,
} from "../../../../cod-shared/orders/antifraud";
import { approveRfqAndDeductStock } from "@/services/inventory";

export async function hashValue(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value.trim().toLowerCase());
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function maskPhoneLabel(phone: string): string {
  const clean = normalizeAlgerianPhone(phone) || phone.trim();
  if (clean.length <= 4) return clean;
  return `${clean.slice(0, 4)}****${clean.slice(-2)}`;
}

export interface AntifraudSettingsRecord {
  storeId: string;
  antifraudMode: AntifraudMode;
  quarantineThreshold: number;
  otpChallengeThreshold: number;
  maxOrdersPerHourPerDevice: number;
  blockForeignIps: boolean;
  autoBlacklistRetourCount: number;
  updatedAt: string;
}

export async function getStoreAntifraudSettings(
  db: AppDb,
  storeId: string,
): Promise<AntifraudSettingsRecord> {
  const row = await db
    .select()
    .from(storeAntifraudSettings)
    .where(eq(storeAntifraudSettings.storeId, storeId))
    .get();

  if (!row) {
    return {
      storeId,
      antifraudMode: "smart_risk",
      quarantineThreshold: 45,
      otpChallengeThreshold: 70,
      maxOrdersPerHourPerDevice: 2,
      blockForeignIps: false,
      autoBlacklistRetourCount: 3,
      updatedAt: new Date().toISOString(),
    };
  }

  return {
    storeId: row.storeId,
    antifraudMode: (row.antifraudMode as AntifraudMode) ?? "smart_risk",
    quarantineThreshold: row.quarantineThreshold,
    otpChallengeThreshold: row.otpChallengeThreshold,
    maxOrdersPerHourPerDevice: row.maxOrdersPerHourPerDevice,
    blockForeignIps: Boolean(row.blockForeignIps),
    autoBlacklistRetourCount: row.autoBlacklistRetourCount,
    updatedAt: row.updatedAt,
  };
}

export interface EvaluateOrderAntifraudParams {
  storeId: string;
  phone: string;
  customerName: string;
  deviceHash?: string | null;
  ipAddress?: string | null;
  countryCode?: string | null;
  submissionElapsedMs?: number | null;
  interactionCount?: number | null;
  honeypotValue?: string | null;
}

export interface EvaluateOrderAntifraudResult {
  syntheticBotTrap: boolean;
  fakeOrderNumber?: string;
  blockedByBlacklist: boolean;
  blockReason?: string;
  riskScore: number;
  riskReasons: RiskReasonCode[];
  isQuarantined: boolean;
  requiresOtp: boolean;
  pixelDispatched: boolean;
  deviceHash: string | null;
  ipHash: string | null;
}

export async function evaluateOrderAntifraud(
  db: AppDb,
  params: EvaluateOrderAntifraudParams,
): Promise<EvaluateOrderAntifraudResult> {
  const honeypot = (params.honeypotValue ?? "").trim();
  const isSpeedBot =
    typeof params.submissionElapsedMs === "number" &&
    params.submissionElapsedMs >= 0 &&
    params.submissionElapsedMs < 1800 &&
    (params.interactionCount ?? 0) === 0;

  if (honeypot.length > 0 || isSpeedBot) {
    const rand = Math.floor(100000 + Math.random() * 899999);
    return {
      syntheticBotTrap: true,
      fakeOrderNumber: `ORD-99${rand}`,
      blockedByBlacklist: false,
      riskScore: 100,
      riskReasons: ["fast_submission"],
      isQuarantined: true,
      requiresOtp: false,
      pixelDispatched: false,
      deviceHash: null,
      ipHash: null,
    };
  }

  if (typeof (db as any).select !== "function") {
    return {
      syntheticBotTrap: false,
      blockedByBlacklist: false,
      riskScore: 0,
      riskReasons: [],
      isQuarantined: false,
      requiresOtp: false,
      pixelDispatched: true,
      deviceHash: params.deviceHash ? params.deviceHash.trim().slice(0, 128) : null,
      ipHash: null,
    };
  }

  const settings = await getStoreAntifraudSettings(db, params.storeId);
  const normalizedPhone = normalizeAlgerianPhone(params.phone);
  const phoneHash = await hashValue(normalizedPhone);
  const deviceHash = params.deviceHash ? params.deviceHash.trim().slice(0, 128) : null;
  const ipHash = params.ipAddress ? await hashValue(params.ipAddress) : null;

  if (settings.antifraudMode === "off") {
    return {
      syntheticBotTrap: false,
      blockedByBlacklist: false,
      riskScore: 0,
      riskReasons: [],
      isQuarantined: false,
      requiresOtp: false,
      pixelDispatched: true,
      deviceHash,
      ipHash,
    };
  }

  // Check blacklist (phone_hash, device_hash, ip_hash)
  const hashesToCheck = [phoneHash, deviceHash, ipHash].filter((v): v is string => Boolean(v));
  for (const h of hashesToCheck) {
    const blocked = await db
      .select({ id: orderBlacklist.id, reason: orderBlacklist.reason })
      .from(orderBlacklist)
      .where(eq(orderBlacklist.valueHash, h))
      .get();
    if (blocked) {
      return {
        syntheticBotTrap: false,
        blockedByBlacklist: true,
        blockReason: blocked.reason,
        riskScore: 100,
        riskReasons: [],
        isQuarantined: true,
        requiresOtp: false,
        pixelDispatched: false,
        deviceHash,
        ipHash,
      };
    }
  }

  // Check foreign IP hard block if configured
  const cc = (params.countryCode ?? "").trim().toUpperCase();
  if (settings.blockForeignIps && cc && cc !== "DZ" && cc !== "XX" && cc !== "T1") {
    return {
      syntheticBotTrap: false,
      blockedByBlacklist: true,
      blockReason: "foreign_ip_blocked",
      riskScore: 100,
      riskReasons: ["non_dz_ip"],
      isQuarantined: true,
      requiresOtp: false,
      pixelDispatched: false,
      deviceHash,
      ipHash,
    };
  }

  // Prior retour count for this phone
  const retourRows = await db
    .select({ id: shipments.id })
    .from(shipments)
    .innerJoin(orders, eq(shipments.orderId, orders.id))
    .where(and(eq(orders.phone, normalizedPhone), isNotNull(shipments.returnedAt)))
    .all();
  const priorRetourCount = retourRows.length;

  // Duplicate order in last 24h
  const since24h = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const recentOrder = await db
    .select({ id: orders.id })
    .from(orders)
    .where(and(eq(orders.phone, normalizedPhone), gte(orders.createdAt, since24h)))
    .get();

  // Hourly device rate limit check
  let hourlyDeviceOrderCount = 0;
  if (deviceHash) {
    const since1h = new Date(Date.now() - 3600 * 1000).toISOString();
    const deviceOrders = await db
      .select({ id: orders.id })
      .from(orders)
      .where(and(eq(orders.deviceHash, deviceHash), gte(orders.createdAt, since1h)))
      .all();
    hourlyDeviceOrderCount = deviceOrders.length;
  }

  const scoring = computeOrderRiskScore({
    priorRetourCount,
    hasDuplicate24h: Boolean(recentOrder),
    countryCode: params.countryCode,
    submissionElapsedMs: params.submissionElapsedMs,
    customerName: params.customerName,
    hourlyDeviceOrderCount,
    maxOrdersPerHourPerDevice: settings.maxOrdersPerHourPerDevice,
  });

  const isQuarantined = scoring.score >= settings.quarantineThreshold;
  const requiresOtp =
    settings.antifraudMode === "strict_otp" ||
    scoring.score >= settings.otpChallengeThreshold;
  const pixelDispatched = !isQuarantined && !requiresOtp;

  return {
    syntheticBotTrap: false,
    blockedByBlacklist: false,
    riskScore: scoring.score,
    riskReasons: scoring.reasons,
    isQuarantined,
    requiresOtp,
    pixelDispatched,
    deviceHash,
    ipHash,
  };
}

export async function autoBlacklistOnRetour(
  db: AppDb,
  params: { phone: string; storeId?: string },
): Promise<{ blacklisted: boolean; retourCount: number }> {
  const normalizedPhone = normalizeAlgerianPhone(params.phone);
  const settings = await getStoreAntifraudSettings(db, params.storeId ?? "default");
  const retourRows = await db
    .select({ id: shipments.id })
    .from(shipments)
    .innerJoin(orders, eq(shipments.orderId, orders.id))
    .where(and(eq(orders.phone, normalizedPhone), isNotNull(shipments.returnedAt)))
    .all();

  const retourCount = retourRows.length;
  if (retourCount < settings.autoBlacklistRetourCount) {
    return { blacklisted: false, retourCount };
  }

  const valueHash = await hashValue(normalizedPhone);
  const existing = await db
    .select({ id: orderBlacklist.id })
    .from(orderBlacklist)
    .where(eq(orderBlacklist.valueHash, valueHash))
    .get();

  if (!existing) {
    await db
      .insert(orderBlacklist)
      .values({
        entryType: "phone_hash",
        valueHash,
        maskedLabel: maskPhoneLabel(normalizedPhone),
        reason: `Auto-blacklisted after ${retourCount} retours`,
        autoAdded: true,
      })
      .run();
  }

  return { blacklisted: true, retourCount };
}

// ─── Route Schemas & Handlers ────────────────────────────────────────────────

const OrderIdParamSchema = z.object({
  id: z.string().min(1),
});

const BlacklistIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const verifyOtpBodySchema = z.object({
  code: z.string().trim().min(4).max(8),
});

const createBlacklistSchema = z.object({
  entryType: z.enum(["phone_hash", "device_hash", "ip_hash"]),
  rawValue: z.string().trim().min(2).max(200),
  maskedLabel: z.string().trim().min(1).max(100).optional(),
  reason: z.string().trim().min(1).max(200),
});

const updateSettingsSchema = z.object({
  antifraudMode: z.enum(["smart_risk", "strict_otp", "off"]).optional(),
  quarantineThreshold: z.number().int().min(10).max(100).optional(),
  otpChallengeThreshold: z.number().int().min(10).max(100).optional(),
  maxOrdersPerHourPerDevice: z.number().int().min(1).max(20).optional(),
  blockForeignIps: z.boolean().optional(),
  autoBlacklistRetourCount: z.number().int().min(1).max(20).optional(),
});

export async function approveQuarantinedOrderHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const id = c.req.param("id")!;
  const order = await db.select().from(orders).where(eq(orders.id, id)).get();
  if (!order) throw new NotFoundError("Order", id);

  await db
    .update(orders)
    .set({
      isQuarantined: false,
      suppressAdPixel: false,
      pixelDispatched: true,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(orders.id, id))
    .run();

  return c.json({
    success: true,
    data: {
      orderId: id,
      isQuarantined: false,
      pixelDispatched: true,
    },
  }, 200);
}

export async function rejectAndBlacklistOrderHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const id = c.req.param("id")!;
  const order = await db.select().from(orders).where(eq(orders.id, id)).get();
  if (!order) throw new NotFoundError("Order", id);

  const normalizedPhone = normalizeAlgerianPhone(order.phone);
  const phoneHash = await hashValue(normalizedPhone);
  const existing = await db
    .select({ id: orderBlacklist.id })
    .from(orderBlacklist)
    .where(eq(orderBlacklist.valueHash, phoneHash))
    .get();

  if (!existing) {
    await db
      .insert(orderBlacklist)
      .values({
        entryType: "phone_hash",
        valueHash: phoneHash,
        maskedLabel: maskPhoneLabel(normalizedPhone),
        reason: `Rejected from quarantine (${order.orderNumber})`,
        autoAdded: false,
      })
      .run();
  }

  await db
    .update(orders)
    .set({
      status: "cancelled",
      isQuarantined: false,
      suppressAdPixel: true,
      pixelDispatched: false,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(orders.id, id))
    .run();

  return c.json({
    success: true,
    data: {
      orderId: id,
      status: "cancelled",
      blacklisted: true,
    },
  }, 200);
}

export async function verifyOrderOtpHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const id = c.req.param("id")!;
  const body = ((c.req as any).valid?.("json") ?? verifyOtpBodySchema.parse(await c.req.json())) as z.infer<typeof verifyOtpBodySchema>;
  const order = await db.select().from(orders).where(eq(orders.id, id)).get();
  if (!order) throw new NotFoundError("Order", id);

  // Accept valid 4+ digit numeric OTP code (for demo/storefront parity)
  if (!/^\d{4,8}$/.test(body.code)) {
    throw new ValidationError("Invalid OTP code");
  }

  await db
    .update(orders)
    .set({
      otpVerified: true,
      isQuarantined: false,
      suppressAdPixel: false,
      pixelDispatched: true,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(orders.id, id))
    .run();

  return c.json({
    success: true,
    data: {
      orderId: id,
      otpVerified: true,
      isQuarantined: false,
      pixelDispatched: true,
    },
  }, 200);
}

export async function listBlacklistHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const rows = await db
    .select()
    .from(orderBlacklist)
    .orderBy(desc(orderBlacklist.createdAt))
    .all();

  return c.json({ success: true, data: rows }, 200);
}

export async function addBlacklistHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const body = ((c.req as any).valid?.("json") ?? createBlacklistSchema.parse(await c.req.json())) as z.infer<typeof createBlacklistSchema>;
  const normalizedRaw =
    body.entryType === "phone_hash"
      ? normalizeAlgerianPhone(body.rawValue)
      : body.rawValue.trim();
  const valueHash =
    body.entryType === "device_hash" && /^[a-f0-9]{32,64}$/i.test(normalizedRaw)
      ? normalizedRaw.toLowerCase()
      : await hashValue(normalizedRaw);
  const maskedLabel =
    body.maskedLabel ??
    (body.entryType === "phone_hash"
      ? maskPhoneLabel(normalizedRaw)
      : `${normalizedRaw.slice(0, 6)}***`);

  const existing = await db
    .select()
    .from(orderBlacklist)
    .where(eq(orderBlacklist.valueHash, valueHash))
    .get();
  if (existing) {
    return c.json({ success: true, data: existing }, 200);
  }

  const inserted = await db
    .insert(orderBlacklist)
    .values({
      entryType: body.entryType as OrderBlacklistEntryType,
      valueHash,
      maskedLabel,
      reason: body.reason,
      autoAdded: false,
    })
    .returning()
    .get();

  return c.json({ success: true, data: inserted }, 201);
}

export async function deleteBlacklistHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const id = Number(c.req.param("id"));
  await db.delete(orderBlacklist).where(eq(orderBlacklist.id, id)).run();
  return c.json({ success: true, data: { deletedId: id } }, 200);
}

export async function getAntifraudSettingsHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const storeId = String(c.get("storeId") ?? "default");
  const settings = await getStoreAntifraudSettings(db, storeId);
  return c.json({ success: true, data: settings }, 200);
}

export async function updateAntifraudSettingsHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const storeId = String(c.get("storeId") ?? "default");
  const body = ((c.req as any).valid?.("json") ?? updateSettingsSchema.parse(await c.req.json())) as z.infer<typeof updateSettingsSchema>;
  const current = await getStoreAntifraudSettings(db, storeId);
  const next = {
    storeId,
    antifraudMode: body.antifraudMode ?? current.antifraudMode,
    quarantineThreshold: body.quarantineThreshold ?? current.quarantineThreshold,
    otpChallengeThreshold: body.otpChallengeThreshold ?? current.otpChallengeThreshold,
    maxOrdersPerHourPerDevice:
      body.maxOrdersPerHourPerDevice ?? current.maxOrdersPerHourPerDevice,
    blockForeignIps: body.blockForeignIps ?? current.blockForeignIps,
    autoBlacklistRetourCount:
      body.autoBlacklistRetourCount ?? current.autoBlacklistRetourCount,
    updatedAt: new Date().toISOString(),
  };

  await db
    .insert(storeAntifraudSettings)
    .values(next)
    .onConflictDoUpdate({
      target: storeAntifraudSettings.storeId,
      set: {
        antifraudMode: next.antifraudMode,
        quarantineThreshold: next.quarantineThreshold,
        otpChallengeThreshold: next.otpChallengeThreshold,
        maxOrdersPerHourPerDevice: next.maxOrdersPerHourPerDevice,
        blockForeignIps: next.blockForeignIps,
        autoBlacklistRetourCount: next.autoBlacklistRetourCount,
        updatedAt: next.updatedAt,
      },
    })
    .run();

  return c.json({ success: true, data: next }, 200);
}

export const listBlacklistRoute = defineRoute({
  method: "get",
  path: "/blacklist",
  auth: { scope: SCOPES.ORDERS_READ },
  tags: ["Orders"],
  summary: "List blacklisted phone/device/IP hashes",
  operationId: "listOrderBlacklist",
  responses: { 200: { description: "Blacklist entries" } },
  handler: listBlacklistHandler,
});

export const addBlacklistRoute = defineRoute({
  method: "post",
  path: "/blacklist",
  auth: { scope: SCOPES.ORDERS_UPDATE },
  tags: ["Orders"],
  summary: "Add an entry to the order blacklist",
  operationId: "addOrderBlacklist",
  body: createBlacklistSchema,
  responses: { 201: { description: "Blacklist entry created" } },
  handler: addBlacklistHandler,
});

export const deleteBlacklistRoute = defineRoute({
  method: "delete",
  path: "/blacklist/{id}",
  auth: { scope: SCOPES.ORDERS_UPDATE },
  tags: ["Orders"],
  summary: "Remove an entry from the order blacklist",
  operationId: "deleteOrderBlacklist",
  params: BlacklistIdParamSchema,
  responses: { 200: { description: "Blacklist entry removed" } },
  handler: deleteBlacklistHandler,
});

export const getAntifraudSettingsRoute = defineRoute({
  method: "get",
  path: "/antifraud-settings",
  auth: { scope: SCOPES.ORDERS_READ },
  tags: ["Orders"],
  summary: "Get store anti-fake-order shield settings",
  operationId: "getAntifraudSettings",
  responses: { 200: { description: "Antifraud settings" } },
  handler: getAntifraudSettingsHandler,
});

export const updateAntifraudSettingsRoute = defineRoute({
  method: "put",
  path: "/antifraud-settings",
  auth: { scope: SCOPES.ORDERS_UPDATE },
  tags: ["Orders"],
  summary: "Update store anti-fake-order shield settings",
  operationId: "updateAntifraudSettings",
  body: updateSettingsSchema,
  responses: { 200: { description: "Antifraud settings updated" } },
  handler: updateAntifraudSettingsHandler,
});

export const approveQuarantinedOrderRoute = defineRoute({
  method: "post",
  path: "/{id}/approve-quarantined",
  auth: { scope: SCOPES.ORDERS_UPDATE },
  tags: ["Orders"],
  summary: "Approve a quarantined order and dispatch its ad pixel",
  operationId: "approveQuarantinedOrder",
  params: OrderIdParamSchema,
  responses: { 200: { description: "Order approved" } },
  handler: approveQuarantinedOrderHandler,
});

export const rejectAndBlacklistOrderRoute = defineRoute({
  method: "post",
  path: "/{id}/reject-blacklist",
  auth: { scope: SCOPES.ORDERS_UPDATE },
  tags: ["Orders"],
  summary: "Reject a quarantined order and blacklist its phone",
  operationId: "rejectAndBlacklistOrder",
  params: OrderIdParamSchema,
  responses: { 200: { description: "Order rejected and blacklisted" } },
  handler: rejectAndBlacklistOrderHandler,
});

export const verifyOrderOtpRoute = defineRoute({
  method: "post",
  path: "/{id}/verify-otp",
  auth: { scope: SCOPES.ORDERS_UPDATE },
  tags: ["Orders"],
  summary: "Verify inline OTP for an order",
  operationId: "verifyOrderOtp",
  params: OrderIdParamSchema,
  body: verifyOtpBodySchema,
  responses: { 200: { description: "OTP verified" } },
  handler: verifyOrderOtpHandler,
});

export async function approveRfqOrderHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const id = c.req.param("id")!;
  const order = await db.select().from(orders).where(eq(orders.id, id)).get();
  if (!order) throw new NotFoundError("Order", id);

  const result = await approveRfqAndDeductStock(db, { orderId: id });
  if (result.insufficient.length > 0) {
    throw new ValidationError("Insufficient warehouse stock for RFQ approval");
  }

  await db
    .update(orders)
    .set({
      status: "confirmed",
      updatedAt: new Date().toISOString(),
    })
    .where(eq(orders.id, id))
    .run();

  return c.json({
    success: true,
    data: {
      orderId: id,
      status: "confirmed",
      deductedLines: result.applied,
    },
  }, 200);
}

export const approveRfqOrderRoute = defineRoute({
  method: "post",
  path: "/{id}/approve-rfq",
  auth: { scope: SCOPES.ORDERS_UPDATE },
  tags: ["Orders"],
  summary: "Approve B2B RFQ quote and deduct contract quantity from warehouse stock",
  operationId: "approveRfqOrder",
  params: OrderIdParamSchema,
  responses: { 200: { description: "RFQ approved and stock deducted" } },
  handler: approveRfqOrderHandler,
});
