import { eq, inArray, sql } from "drizzle-orm";
import { orders, shipments } from "../db/schema";
import type { AppDb } from "../db/client";
import { chunkIds } from "../queries/d1-limits";

export type CodTrustTier = "trusted" | "new" | "high_return_risk";

export interface CodTrustScore {
  score: CodTrustTier;
  delivered_count: number;
  returned_count: number;
}

export function computeCodTrustScore(
  deliveredCount: number,
  returnedCount: number,
): CodTrustScore {
  const settled = deliveredCount + returnedCount;
  let score: CodTrustTier = "new";

  if (settled > 0) {
    const returnRate = returnedCount / settled;
    if ((returnedCount >= 2 && returnRate >= 0.4) || returnedCount > deliveredCount) {
      score = "high_return_risk";
    } else {
      score = "trusted";
    }
  }

  return {
    score,
    delivered_count: deliveredCount,
    returned_count: returnedCount,
  };
}

export async function getBatchCodTrustScores(
  db: AppDb,
  phones: readonly string[],
): Promise<Map<string, CodTrustScore>> {
  const uniquePhones = [...new Set(phones.map((p) => p.trim()).filter(Boolean))];
  const result = new Map<string, CodTrustScore>();
  if (uniquePhones.length === 0) return result;

  const counts = new Map<string, { delivered: number; returned: number }>();

  for (const chunk of chunkIds(uniquePhones)) {
    const rows = await db
      .select({
        phone: orders.phone,
        deliveredCount: sql<number>`SUM(CASE WHEN ${shipments.deliveredAt} IS NOT NULL THEN 1 ELSE 0 END)`,
        returnedCount: sql<number>`SUM(CASE WHEN ${shipments.returnedAt} IS NOT NULL THEN 1 ELSE 0 END)`,
      })
      .from(orders)
      .leftJoin(shipments, eq(shipments.orderId, orders.id))
      .where(inArray(orders.phone, chunk))
      .groupBy(orders.phone)
      .all();

    for (const row of rows) {
      if (!row.phone) continue;
      const prev = counts.get(row.phone) ?? { delivered: 0, returned: 0 };
      counts.set(row.phone, {
        delivered: prev.delivered + Number(row.deliveredCount ?? 0),
        returned: prev.returned + Number(row.returnedCount ?? 0),
      });
    }
  }

  for (const phone of uniquePhones) {
    const entry = counts.get(phone);
    result.set(phone, computeCodTrustScore(entry?.delivered ?? 0, entry?.returned ?? 0));
  }

  return result;
}

export async function getCodTrustScore(
  db: AppDb,
  phone: string,
): Promise<CodTrustScore> {
  const map = await getBatchCodTrustScores(db, [phone]);
  return map.get(phone.trim()) ?? computeCodTrustScore(0, 0);
}
