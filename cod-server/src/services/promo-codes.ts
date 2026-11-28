import { and, desc, eq, isNull, lt, or, sql } from "drizzle-orm";
import type { AppDb } from "../../../cod-shared/db/client";
import { orders, promoCodes } from "../../../cod-shared/db/schema";

export type PromoDiscountType = "percentage" | "fixed_dzd" | "free_shipping";

export type PromoValidationResult =
  | {
      valid: true;
      promo: typeof promoCodes.$inferSelect;
      discountDzd: number;
      freeShipping: boolean;
      finalSubtotalDzd: number;
      finalTotalDzd: number;
    }
  | {
      valid: false;
      reason: "not_found" | "inactive" | "expired" | "max_uses_reached" | "min_order_not_met";
      minOrderDzd?: number;
    };

export interface PromoCodeWithStats {
  id: string;
  code: string;
  influencerName: string;
  discountType: PromoDiscountType;
  discountValue: number;
  minOrderDzd: number;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
  deliveredOrdersCount: number;
  totalSalesDzd: number;
}

export function normalizePromoCode(raw: string): string {
  return raw.trim().toUpperCase();
}

export function computePromoDiscount(
  discountType: PromoDiscountType,
  discountValue: number,
  subtotalDzd: number,
  deliveryFee: number
): { discountDzd: number; freeShipping: boolean; finalSubtotalDzd: number; finalTotalDzd: number } {
  const safeSubtotal = Math.max(0, Math.round(subtotalDzd));
  const safeDelivery = Math.max(0, Math.round(deliveryFee));

  if (discountType === "free_shipping") {
    return {
      discountDzd: 0,
      freeShipping: true,
      finalSubtotalDzd: safeSubtotal,
      finalTotalDzd: safeSubtotal,
    };
  }

  const rawDiscount =
    discountType === "percentage"
      ? Math.round((safeSubtotal * Math.min(100, Math.max(0, discountValue))) / 100)
      : Math.max(0, Math.round(discountValue));

  const discountDzd = Math.min(safeSubtotal, rawDiscount);
  const finalSubtotalDzd = safeSubtotal - discountDzd;
  return {
    discountDzd,
    freeShipping: false,
    finalSubtotalDzd,
    finalTotalDzd: finalSubtotalDzd + safeDelivery,
  };
}

export async function validatePromoCode(
  db: AppDb,
  input: { code: string; subtotalDzd: number; deliveryFee?: number; now?: Date }
): Promise<PromoValidationResult> {
  const normalized = normalizePromoCode(input.code);
  if (!normalized) {
    return { valid: false, reason: "not_found" };
  }

  const [promo] = await db
    .select()
    .from(promoCodes)
    .where(eq(promoCodes.code, normalized))
    .limit(1);

  if (!promo) {
    return { valid: false, reason: "not_found" };
  }
  if (!promo.isActive) {
    return { valid: false, reason: "inactive" };
  }

  const nowMs = (input.now ?? new Date()).getTime();
  if (promo.expiresAt) {
    const expMs = new Date(promo.expiresAt).getTime();
    if (Number.isFinite(expMs) && expMs <= nowMs) {
      return { valid: false, reason: "expired" };
    }
  }

  if (promo.maxUses !== null && promo.usedCount >= promo.maxUses) {
    return { valid: false, reason: "max_uses_reached" };
  }

  if (input.subtotalDzd < promo.minOrderDzd) {
    return {
      valid: false,
      reason: "min_order_not_met",
      minOrderDzd: promo.minOrderDzd,
    };
  }

  const computed = computePromoDiscount(
    promo.discountType,
    promo.discountValue,
    input.subtotalDzd,
    input.deliveryFee ?? 0
  );

  return {
    valid: true,
    promo,
    ...computed,
  };
}

export async function incrementPromoUsageAtomic(db: AppDb, promoId: string): Promise<boolean> {
  const res = await db
    .update(promoCodes)
    .set({
      usedCount: sql`${promoCodes.usedCount} + 1`,
    })
    .where(
      and(
        eq(promoCodes.id, promoId),
        eq(promoCodes.isActive, true),
        or(isNull(promoCodes.maxUses), lt(promoCodes.usedCount, promoCodes.maxUses))
      )
    )
    .run();

  return (res.meta?.changes ?? 0) > 0;
}

export async function listPromoCodesWithStats(db: AppDb): Promise<PromoCodeWithStats[]> {
  const rows = await db
    .select()
    .from(promoCodes)
    .orderBy(desc(promoCodes.createdAt));

  const orderStats = await db
    .select({
      promoCode: orders.promoCode,
      deliveredOrdersCount: sql<number>`COALESCE(SUM(CASE WHEN ${orders.status} = 'delivered' THEN 1 ELSE 0 END), 0)`,
      totalSalesDzd: sql<number>`COALESCE(SUM(CASE WHEN ${orders.status} = 'delivered' THEN ${orders.codAmount} ELSE 0 END), 0)`,
    })
    .from(orders)
    .where(sql`${orders.promoCode} IS NOT NULL`)
    .groupBy(orders.promoCode);

  const statsMap = new Map(
    orderStats
      .filter((s): s is typeof s & { promoCode: string } => Boolean(s.promoCode))
      .map((s) => [s.promoCode.toUpperCase(), s])
  );

  return rows.map((row) => {
    const stat = statsMap.get(row.code.toUpperCase());
    return {
      id: row.id,
      code: row.code,
      influencerName: row.influencerName,
      discountType: row.discountType,
      discountValue: row.discountValue,
      minOrderDzd: row.minOrderDzd,
      maxUses: row.maxUses,
      usedCount: row.usedCount,
      expiresAt: row.expiresAt,
      isActive: row.isActive,
      createdAt: row.createdAt,
      deliveredOrdersCount: Number(stat?.deliveredOrdersCount ?? 0),
      totalSalesDzd: Number(stat?.totalSalesDzd ?? 0),
    };
  });
}

export async function createPromoCode(
  db: AppDb,
  input: {
    code: string;
    influencerName: string;
    discountType: PromoDiscountType;
    discountValue: number;
    minOrderDzd?: number;
    maxUses?: number | null;
    expiresAt?: string | null;
    isActive?: boolean;
  }
) {
  const id = crypto.randomUUID();
  const normalizedCode = normalizePromoCode(input.code);
  const createdAt = new Date().toISOString();

  await db.insert(promoCodes).values({
    id,
    code: normalizedCode,
    influencerName: input.influencerName.trim(),
    discountType: input.discountType,
    discountValue: input.discountType === "free_shipping" ? 0 : Math.max(0, Math.round(input.discountValue)),
    minOrderDzd: Math.max(0, Math.round(input.minOrderDzd ?? 0)),
    maxUses: input.maxUses ?? null,
    usedCount: 0,
    expiresAt: input.expiresAt || null,
    isActive: input.isActive ?? true,
    createdAt,
  });

  const [created] = await db.select().from(promoCodes).where(eq(promoCodes.id, id)).limit(1);
  return created;
}

export async function updatePromoCode(
  db: AppDb,
  id: string,
  input: {
    influencerName?: string;
    isActive?: boolean;
    maxUses?: number | null;
    expiresAt?: string | null;
  }
) {
  const updates: Partial<typeof promoCodes.$inferInsert> = {};
  if (input.influencerName !== undefined) updates.influencerName = input.influencerName.trim();
  if (input.isActive !== undefined) updates.isActive = input.isActive;
  if (input.maxUses !== undefined) updates.maxUses = input.maxUses;
  if (input.expiresAt !== undefined) updates.expiresAt = input.expiresAt;

  await db.update(promoCodes).set(updates).where(eq(promoCodes.id, id));
  const [updated] = await db.select().from(promoCodes).where(eq(promoCodes.id, id)).limit(1);
  return updated ?? null;
}

export async function deletePromoCode(db: AppDb, id: string): Promise<boolean> {
  const res = await db.delete(promoCodes).where(eq(promoCodes.id, id)).run();
  return (res.meta?.changes ?? 0) > 0;
}
