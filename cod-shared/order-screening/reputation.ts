import { eq, inArray, sql } from "drizzle-orm";
import type { AppDb, BatchStatement } from "../db/client";
import { phoneReputationHashes } from "../db/schema";
import { phoneKey } from "./signals";

export const DEFAULT_PEPPER = "wocart-cod-reputation-salt-v1";

export async function sha256hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Normalizes Algerian phone numbers and computes a salted SHA-256 hash.
 * Never stores or returns the raw phone number.
 */
export async function hashPhone(phone: string, pepper: string = DEFAULT_PEPPER): Promise<string | null> {
  if (!phone) return null;
  const normalized = phoneKey(phone) || phone.trim();
  if (!normalized) return null;
  return sha256hex(`${normalized}:${pepper}`);
}

export type TrustTier = "trusted" | "new" | "moderate_risk" | "high_risk";

export interface TrustScore {
  phoneHash: string;
  totalDelivered: number;
  totalReturned: number;
  totalCancelled: number;
  totalOrders: number;
  deliveryRate: number | null; // 0-100 percentage
  returnRate: number | null;   // 0-100 percentage
  tier: TrustTier;
  labelAr: string;
  labelEn: string;
  labelFr: string;
  recommendedAction: "accept" | "flag" | "require_otp";
  lastEventAt: string | null;
}

/**
 * Computes a standardized trust score and risk tier based on delivered vs returned history.
 */
export function computeTrustScore(
  phoneHash: string,
  row?: {
    totalDeliveredCount: number;
    totalReturnedCount: number;
    totalCancelledCount: number;
    lastEventAt: string;
  } | null,
): TrustScore {
  const delivered = row?.totalDeliveredCount ?? 0;
  const returned = row?.totalReturnedCount ?? 0;
  const cancelled = row?.totalCancelledCount ?? 0;
  const totalSettled = delivered + returned;

  if (totalSettled === 0) {
    return {
      phoneHash,
      totalDelivered: 0,
      totalReturned: 0,
      totalCancelled: cancelled,
      totalOrders: cancelled,
      deliveryRate: null,
      returnRate: null,
      tier: "new",
      labelAr: "زبون جديد (لا توجد سوابق)",
      labelEn: "New Customer (No history)",
      labelFr: "Nouveau client (Aucun historique)",
      recommendedAction: "accept",
      lastEventAt: row?.lastEventAt ?? null,
    };
  }

  const deliveryRate = Math.round((delivered / totalSettled) * 100);
  const returnRate = Math.round((returned / totalSettled) * 100);

  let tier: TrustTier = "trusted";
  let recommendedAction: "accept" | "flag" | "require_otp" = "accept";
  let labelAr = `نسبة الاستلام: ${deliveryRate}% - موثوق`;
  let labelEn = `Delivery Rate: ${deliveryRate}% - Trusted`;
  let labelFr = `Taux de livraison: ${deliveryRate}% - Fiable`;

  if (returnRate >= 40 && returned >= 2) {
    tier = "high_risk";
    recommendedAction = "require_otp";
    labelAr = `تحذير: نسبة مرتجعات مرتفعة (${returnRate}%) - ${returned} مرتجع`;
    labelEn = `High Return Risk (${returnRate}%) - ${returned} returns`;
    labelFr = `Risque de retour élevé (${returnRate}%) - ${returned} retours`;
  } else if (returnRate >= 20 && returned >= 1) {
    tier = "moderate_risk";
    recommendedAction = "flag";
    labelAr = `خطر متوسط (${returnRate}% مرتجعات)`;
    labelEn = `Moderate Risk (${returnRate}% returns)`;
    labelFr = `Risque modéré (${returnRate}% retours)`;
  }

  return {
    phoneHash,
    totalDelivered: delivered,
    totalReturned: returned,
    totalCancelled: cancelled,
    totalOrders: delivered + returned + cancelled,
    deliveryRate,
    returnRate,
    tier,
    labelAr,
    labelEn,
    labelFr,
    recommendedAction,
    lastEventAt: row?.lastEventAt ?? null,
  };
}

/**
 * Generates an atomic upsert statement for inclusion in database batches.
 */
export function reputationStatement(
  db: AppDb,
  phoneHash: string,
  event: "delivered" | "returned" | "cancelled",
  now: string,
): BatchStatement {
  const d = event === "delivered" ? 1 : 0;
  const r = event === "returned" ? 1 : 0;
  const c = event === "cancelled" ? 1 : 0;

  return db
    .insert(phoneReputationHashes)
    .values({
      phoneSha256Hash: phoneHash,
      totalDeliveredCount: d,
      totalReturnedCount: r,
      totalCancelledCount: c,
      lastEventAt: now,
    })
    .onConflictDoUpdate({
      target: phoneReputationHashes.phoneSha256Hash,
      set: {
        totalDeliveredCount: sql`${phoneReputationHashes.totalDeliveredCount} + ${d}`,
        totalReturnedCount: sql`${phoneReputationHashes.totalReturnedCount} + ${r}`,
        totalCancelledCount: sql`${phoneReputationHashes.totalCancelledCount} + ${c}`,
        lastEventAt: now,
      },
    });
}

/**
 * Atomically records a phone reputation milestone (delivered, returned, or cancelled).
 */
export async function recordPhoneReputationEvent(
  db: AppDb,
  phone: string,
  event: "delivered" | "returned" | "cancelled",
  now: string = new Date().toISOString(),
  pepper?: string,
): Promise<void> {
  const hash = await hashPhone(phone, pepper);
  if (!hash) return;
  const d = event === "delivered" ? 1 : 0;
  const r = event === "returned" ? 1 : 0;
  const c = event === "cancelled" ? 1 : 0;

  await db.run(sql`
    INSERT INTO phone_reputation_hashes (phone_sha256_hash, total_delivered_count, total_returned_count, total_cancelled_count, last_event_at)
    VALUES (${hash}, ${d}, ${r}, ${c}, ${now})
    ON CONFLICT (phone_sha256_hash) DO UPDATE SET
      total_delivered_count = phone_reputation_hashes.total_delivered_count + ${d},
      total_returned_count = phone_reputation_hashes.total_returned_count + ${r},
      total_cancelled_count = phone_reputation_hashes.total_cancelled_count + ${c},
      last_event_at = ${now}
  `);
}

/**
 * Fetches the privacy-preserved Trust Score for a single telephone number.
 */
export async function getPhoneTrustScore(
  db: AppDb,
  phone: string,
  pepper?: string,
): Promise<TrustScore> {
  const hash = await hashPhone(phone, pepper);
  if (!hash) {
    return computeTrustScore("", null);
  }
  const row = await db
    .select()
    .from(phoneReputationHashes)
    .where(eq(phoneReputationHashes.phoneSha256Hash, hash))
    .get();

  return computeTrustScore(hash, row);
}

/**
 * Batch fetches Trust Scores for multiple phone numbers in a single query.
 */
export async function getBatchPhoneTrustScores(
  db: AppDb,
  phones: string[],
  pepper?: string,
): Promise<Map<string, TrustScore>> {
  const map = new Map<string, TrustScore>();
  const validPhones = [...new Set(phones.filter(Boolean))];
  if (validPhones.length === 0) return map;

  const hashedPairs = await Promise.all(
    validPhones.map(async (phone) => ({ phone, hash: await hashPhone(phone, pepper) })),
  );

  const validHashes = hashedPairs.filter((p): p is { phone: string; hash: string } => !!p.hash);
  if (validHashes.length === 0) return map;

  const hashes = [...new Set(validHashes.map((p) => p.hash))];
  const rows = await db
    .select()
    .from(phoneReputationHashes)
    .where(inArray(phoneReputationHashes.phoneSha256Hash, hashes))
    .all();

  const rowMap = new Map(rows.map((r) => [r.phoneSha256Hash, r]));
  for (const { phone, hash } of validHashes) {
    map.set(phone, computeTrustScore(hash, rowMap.get(hash)));
  }

  return map;
}
