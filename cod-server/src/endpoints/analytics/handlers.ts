/**
 * Analytics Handlers
 *
 * HTTP handlers for the /api/analytics/* routes.
 */

import type { Context } from "hono";
import type { AppContext } from "@/types";
import { getDb } from "@/db";
import { getOrderActivity, getOrderStageStats, type ActivityWindow } from "../../../../cod-shared/queries/analytics";
import {
  getProfitAnalytics,
  listAdSpend,
  createAdSpend,
  deleteAdSpend,
  type CreateAdSpendInput,
  type ProfitAnalyticsFilter,
} from "./profit";

/**
 * GET /api/analytics/order-stages
 * Orders counted by stage, and how many need the merchant's attention.
 */
export async function getOrderStages(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const { archived } = (c.req as unknown as { valid: (target: "query") => { archived: "include" | "exclude" } }).valid("query");
  return c.json({ success: true, data: await getOrderStageStats(db, { archived }) }, 200);
}

/**
 * GET /api/analytics/order-activity
 * Orders placed per store day over a window, and the window before it.
 */
export async function getOrderActivityStats(c: Context<AppContext>) {
  const { days } = (c.req as unknown as { valid: (target: "query") => { days: ActivityWindow } }).valid("query");
  const db = getDb(c.env.DB);
  return c.json({ success: true, data: await getOrderActivity(db, days) }, 200);
}

/**
 * GET /api/analytics/profit
 * Real net profit and margin analytics.
 */
export async function getProfitAnalyticsHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const filter = (c.req as unknown as { valid: (target: "query") => ProfitAnalyticsFilter }).valid("query");
  const data = await getProfitAnalytics(db, filter);
  return c.json({ success: true, data }, 200);
}

/**
 * GET /api/analytics/ad-spend
 * List ad spend entries.
 */
export async function listAdSpendHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const filter = (c.req as unknown as { valid: (target: "query") => { from?: string; to?: string; productId?: string } }).valid("query");
  const data = await listAdSpend(db, filter);
  return c.json({ success: true, data }, 200);
}

/**
 * POST /api/analytics/ad-spend
 * Create ad spend entry.
 */
export async function createAdSpendHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const input = (c.req as unknown as { valid: (target: "json") => CreateAdSpendInput }).valid("json");
  const data = await createAdSpend(db, input);
  return c.json({ success: true, data }, 201);
}

/**
 * DELETE /api/analytics/ad-spend/:id
 * Delete ad spend entry.
 */
export async function deleteAdSpendHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const id = c.req.param("id");
  if (!id) {
    return c.json({ error: "Missing id" }, 400);
  }
  await deleteAdSpend(db, id);
  return c.json({ success: true }, 200);
}
