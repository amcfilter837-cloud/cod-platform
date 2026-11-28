/**
 * Idempotent 3-Stage Stock Engine (Reserve on Purchase -> Deduct on Dispatch -> Restock on Retour)
 *
 * Every state transition is guarded by a unique `idempotency_key` in `stock_movements`
 * so duplicate webhooks, retries, or concurrent status syncs can never double-deduct
 * or double-restock.
 */
import { and, eq, sql } from "drizzle-orm";
import type { AppDb } from "@/db";
import {
  orderProducts,
  productSectorPolicies,
  products,
  productVariants,
  stockMovements,
} from "../../../cod-shared/db/schema";
import type { StockSyncPolicy } from "../../../cod-shared/templates/sectors-16";

export interface StockOrderLine {
  itemId: string;
  productId: string;
  variantId: string | null;
  quantity: number;
}

export interface StockActor {
  id: string;
  name: string;
}

const SYSTEM_ACTOR: StockActor = { id: "system", name: "Ecotrack Sync" };

async function hasIdempotencyKey(db: AppDb, key: string): Promise<boolean> {
  const row = await db
    .select({ id: stockMovements.id })
    .from(stockMovements)
    .where(eq(stockMovements.idempotencyKey, key))
    .get();
  return Boolean(row);
}

async function readStockTarget(
  db: AppDb,
  productId: string,
  variantId: string | null,
): Promise<{
  trackInventory: boolean;
  inventory: number;
  reservedQuantity: number;
} | null> {
  const prod = await db
    .select({
      trackInventory: products.trackInventory,
      inventory: products.inventory,
      reservedQuantity: products.reservedQuantity,
    })
    .from(products)
    .where(eq(products.id, productId))
    .get();
  if (!prod) return null;
  if (!variantId) return prod;

  const variant = await db
    .select({
      inventory: productVariants.inventory,
      reservedQuantity: productVariants.reservedQuantity,
    })
    .from(productVariants)
    .where(eq(productVariants.id, variantId))
    .get();
  if (!variant) return null;

  return {
    trackInventory: prod.trackInventory,
    inventory: variant.inventory,
    reservedQuantity: variant.reservedQuantity,
  };
}

export async function loadOrderStockLines(
  db: AppDb,
  orderId: string,
): Promise<StockOrderLine[]> {
  const rows = await db
    .select({
      itemId: orderProducts.id,
      productId: orderProducts.productId,
      variantId: orderProducts.variantId,
      quantity: orderProducts.quantity,
    })
    .from(orderProducts)
    .where(eq(orderProducts.orderId, orderId))
    .all();

  return rows.filter(
    (r): r is StockOrderLine => r.productId !== null && r.quantity > 0,
  );
}

/**
 * Hook 1 — On Customer Purchase: reserve units without deducting physical stock yet.
 */
export async function reserveOrderStock(
  db: AppDb,
  params: {
    orderId: string;
    items: StockOrderLine[];
    actor?: StockActor;
  },
): Promise<{ applied: number; insufficient: string[] }> {
  const actor = params.actor ?? SYSTEM_ACTOR;
  const insufficient: string[] = [];
  let applied = 0;

  for (const item of params.items) {
    const key = `reserve:${params.orderId}:${item.itemId}`;
    if (await hasIdempotencyKey(db, key)) continue;

    const target = await readStockTarget(db, item.productId, item.variantId);
    if (!target || !target.trackInventory) continue;

    const available = target.inventory - target.reservedQuantity;
    if (available < item.quantity) {
      insufficient.push(item.variantId ?? item.productId);
      continue;
    }

    if (item.variantId) {
      await db
        .update(productVariants)
        .set({
          reservedQuantity: sql`${productVariants.reservedQuantity} + ${item.quantity}`,
        })
        .where(eq(productVariants.id, item.variantId))
        .run();
    } else {
      await db
        .update(products)
        .set({
          reservedQuantity: sql`${products.reservedQuantity} + ${item.quantity}`,
        })
        .where(eq(products.id, item.productId))
        .run();
    }

    await db
      .insert(stockMovements)
      .values({
        id: `sm_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`,
        productId: item.productId,
        variantId: item.variantId,
        type: "ORDER_DEDUCTED",
        delta: -item.quantity,
        qtyBefore: available,
        qtyAfter: available - item.quantity,
        reason: "purchase_reserved",
        reference: params.orderId,
        idempotencyKey: key,
        createdBy: actor.id,
        createdByName: actor.name,
        createdAt: new Date().toISOString(),
      })
      .run();

    applied++;
  }

  return { applied, insufficient };
}

/**
 * Hook 2 — On Ecotrack Dispatch / Confirmation: deduct physical stock and release reservation.
 */
export async function confirmDispatchStock(
  db: AppDb,
  params: {
    orderId: string;
    carrier?: string | null;
    trackingId?: string | null;
    items?: StockOrderLine[];
    actor?: StockActor;
  },
): Promise<{ applied: number }> {
  const actor = params.actor ?? SYSTEM_ACTOR;
  const items = params.items ?? (await loadOrderStockLines(db, params.orderId));
  let applied = 0;

  for (const item of items) {
    const key = `dispatch:${params.orderId}:${item.itemId}`;
    if (await hasIdempotencyKey(db, key)) continue;

    const target = await readStockTarget(db, item.productId, item.variantId);
    if (!target || !target.trackInventory) continue;

    const qtyBefore = target.inventory;
    const qtyAfter = Math.max(0, qtyBefore - item.quantity);
    const reservedAfter = Math.max(0, target.reservedQuantity - item.quantity);

    if (item.variantId) {
      await db
        .update(productVariants)
        .set({ inventory: qtyAfter, reservedQuantity: reservedAfter })
        .where(eq(productVariants.id, item.variantId))
        .run();
    } else {
      await db
        .update(products)
        .set({ inventory: qtyAfter, reservedQuantity: reservedAfter })
        .where(eq(products.id, item.productId))
        .run();
    }

    await db
      .insert(stockMovements)
      .values({
        id: `sm_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`,
        productId: item.productId,
        variantId: item.variantId,
        type: "ORDER_DEDUCTED",
        delta: -item.quantity,
        qtyBefore,
        qtyAfter,
        reason: "ecotrack_confirmed_out",
        reference: params.orderId,
        carrier: params.carrier ?? "ecotrack",
        trackingId: params.trackingId ?? null,
        idempotencyKey: key,
        createdBy: actor.id,
        createdByName: actor.name,
        createdAt: new Date().toISOString(),
      })
      .run();

    applied++;
  }

  return { applied };
}

/**
 * Hook 3 — On Parcel Retour: only restock if previously dispatched and not yet restocked.
 */
export async function restoreRetourStock(
  db: AppDb,
  params: {
    orderId: string;
    carrier?: string | null;
    trackingId?: string | null;
    items?: StockOrderLine[];
    actor?: StockActor;
  },
): Promise<{ applied: number }> {
  const actor = params.actor ?? SYSTEM_ACTOR;
  const items = params.items ?? (await loadOrderStockLines(db, params.orderId));
  let applied = 0;

  for (const item of items) {
    const dispatchKey = `dispatch:${params.orderId}:${item.itemId}`;
    const retourKey = `retour:${params.orderId}:${item.itemId}`;

    if (!(await hasIdempotencyKey(db, dispatchKey))) continue;
    if (await hasIdempotencyKey(db, retourKey)) continue;

    const target = await readStockTarget(db, item.productId, item.variantId);
    if (!target || !target.trackInventory) continue;

    const qtyBefore = target.inventory;
    const qtyAfter = qtyBefore + item.quantity;

    if (item.variantId) {
      await db
        .update(productVariants)
        .set({ inventory: qtyAfter })
        .where(eq(productVariants.id, item.variantId))
        .run();
    } else {
      await db
        .update(products)
        .set({ inventory: qtyAfter })
        .where(eq(products.id, item.productId))
        .run();
    }

    await db
      .insert(stockMovements)
      .values({
        id: `sm_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`,
        productId: item.productId,
        variantId: item.variantId,
        type: "ORDER_RETURNED",
        delta: item.quantity,
        qtyBefore,
        qtyAfter,
        reason: "retour_restocked",
        reference: params.orderId,
        carrier: params.carrier ?? "ecotrack",
        trackingId: params.trackingId ?? null,
        idempotencyKey: retourKey,
        createdBy: actor.id,
        createdByName: actor.name,
        createdAt: new Date().toISOString(),
      })
      .run();

    applied++;
  }

  return { applied };
}

/**
 * Hook 4 — On Order Cancelled Before Dispatch: release reserved quantity without altering physical stock.
 */
export async function releaseCancelledReservation(
  db: AppDb,
  params: {
    orderId: string;
    items?: StockOrderLine[];
    actor?: StockActor;
  },
): Promise<{ applied: number }> {
  const actor = params.actor ?? SYSTEM_ACTOR;
  const items = params.items ?? (await loadOrderStockLines(db, params.orderId));
  let applied = 0;

  for (const item of items) {
    const cancelKey = `cancel:${params.orderId}:${item.itemId}`;
    if (await hasIdempotencyKey(db, cancelKey)) continue;

    const target = await readStockTarget(db, item.productId, item.variantId);
    if (!target || !target.trackInventory) continue;

    const reservedAfter = Math.max(0, target.reservedQuantity - item.quantity);

    if (item.variantId) {
      await db
        .update(productVariants)
        .set({ reservedQuantity: reservedAfter })
        .where(eq(productVariants.id, item.variantId))
        .run();
    } else {
      await db
        .update(products)
        .set({ reservedQuantity: reservedAfter })
        .where(eq(products.id, item.productId))
        .run();
    }

    await db
      .insert(stockMovements)
      .values({
        id: `sm_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`,
        productId: item.productId,
        variantId: item.variantId,
        type: "ORDER_CANCELLED",
        delta: item.quantity,
        qtyBefore: target.inventory - target.reservedQuantity,
        qtyAfter: target.inventory - reservedAfter,
        reason: "cancelled_released",
        reference: params.orderId,
        idempotencyKey: cancelKey,
        createdBy: actor.id,
        createdByName: actor.name,
        createdAt: new Date().toISOString(),
      })
      .run();

    applied++;
  }

  return { applied };
}

export function computeWeightedAverageCost(params: {
  currentStock: number;
  currentUnitCostDzd: number;
  addedQuantity: number;
  batchUnitCostDzd: number;
}): number {
  const curQty = Math.max(0, params.currentStock);
  const addQty = Math.max(0, params.addedQuantity);
  const totalQty = curQty + addQty;
  if (totalQty === 0) return Math.round(params.batchUnitCostDzd);
  return Math.round(
    (curQty * params.currentUnitCostDzd + addQty * params.batchUnitCostDzd) / totalQty,
  );
}

/**
 * Supplier Restock with Weighted Average Purchase Cost (CUMP).
 * Updates product/variant `purchase_price_dzd` for future orders while leaving
 * historical `order_products.unit_purchase_price_dzd` snapshots untouched.
 */
export async function applySupplierRestockWithCump(
  db: AppDb,
  params: {
    productId: string;
    variantId?: string | null;
    addedQuantity: number;
    batchUnitCostDzd: number;
    supplierName?: string | null;
    updateAverageCost?: boolean;
    notes?: string | null;
    actor?: StockActor;
  },
): Promise<{
  qtyBefore: number;
  qtyAfter: number;
  previousAvgCostDzd: number;
  newAvgCostDzd: number;
  totalBatchCostDzd: number;
}> {
  const actor = params.actor ?? { id: "merchant", name: "Merchant" };
  const updateAvg = params.updateAverageCost !== false;
  const now = new Date().toISOString();

  const prod = await db
    .select()
    .from(products)
    .where(eq(products.id, params.productId))
    .get();
  if (!prod) {
    throw new Error(`Product ${params.productId} not found`);
  }

  let qtyBefore = prod.inventory;
  let previousAvgCostDzd = prod.purchasePriceDzd ?? 0;

  if (params.variantId) {
    const variant = await db
      .select()
      .from(productVariants)
      .where(eq(productVariants.id, params.variantId))
      .get();
    if (!variant) {
      throw new Error(`Variant ${params.variantId} not found`);
    }
    qtyBefore = variant.inventory;
    previousAvgCostDzd = variant.purchasePriceDzd ?? prod.purchasePriceDzd ?? 0;
  }

  const qtyAfter = qtyBefore + params.addedQuantity;
  const newAvgCostDzd =
    updateAvg && params.addedQuantity > 0
      ? computeWeightedAverageCost({
          currentStock: qtyBefore,
          currentUnitCostDzd: previousAvgCostDzd,
          addedQuantity: params.addedQuantity,
          batchUnitCostDzd: params.batchUnitCostDzd,
        })
      : previousAvgCostDzd;

  if (params.variantId) {
    await db
      .update(productVariants)
      .set({
        inventory: qtyAfter,
        ...(updateAvg ? { purchasePriceDzd: newAvgCostDzd } : {}),
        updatedAt: now,
      })
      .where(eq(productVariants.id, params.variantId))
      .run();

    if (updateAvg) {
      const allVars = await db
        .select({
          inventory: productVariants.inventory,
          purchasePriceDzd: productVariants.purchasePriceDzd,
        })
        .from(productVariants)
        .where(eq(productVariants.productId, params.productId))
        .all();

      const totalVarQty = allVars.reduce((s, v) => s + Math.max(0, v.inventory), 0);
      if (totalVarQty > 0) {
        const weightedParentCost = Math.round(
          allVars.reduce(
            (s, v) => s + Math.max(0, v.inventory) * (v.purchasePriceDzd ?? newAvgCostDzd),
            0,
          ) / totalVarQty,
        );
        await db
          .update(products)
          .set({ purchasePriceDzd: weightedParentCost, updatedAt: now })
          .where(eq(products.id, params.productId))
          .run();
      }
    }
  } else {
    await db
      .update(products)
      .set({
        inventory: qtyAfter,
        ...(updateAvg ? { purchasePriceDzd: newAvgCostDzd } : {}),
        updatedAt: now,
      })
      .where(eq(products.id, params.productId))
      .run();
  }

  const totalBatchCostDzd = Math.round(params.addedQuantity * params.batchUnitCostDzd);

  await db
    .insert(stockMovements)
    .values({
      id: `sm_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`,
      productId: params.productId,
      variantId: params.variantId ?? null,
      type: "PURCHASE",
      delta: params.addedQuantity,
      qtyBefore,
      qtyAfter,
      reason: params.notes?.trim() || "supplier_restock",
      unitCostDzd: Math.round(params.batchUnitCostDzd),
      totalBatchCostDzd,
      previousAvgCostDzd,
      newAvgCostDzd,
      supplierName: params.supplierName?.trim() || null,
      createdBy: actor.id,
      createdByName: actor.name,
      createdAt: now,
    })
    .run();

  return {
    qtyBefore,
    qtyAfter,
    previousAvgCostDzd,
    newAvgCostDzd,
    totalBatchCostDzd,
  };
}

export async function evaluateSectorStockPolicy(
  db: AppDb,
  params: {
    productId: string;
    variantId?: string | null;
    quantity: number;
    policyOverride?: StockSyncPolicy;
    minOrderQtyOverride?: number;
  },
): Promise<{
  allowed: boolean;
  policy: StockSyncPolicy;
  availableQuantity: number;
  minOrderQty: number;
  reason?: "insufficient_stock";
}> {
  const policy: StockSyncPolicy = params.policyOverride ?? "realtime_variant";
  const minOrderQty = params.minOrderQtyOverride ?? 1;

  const target = await readStockTarget(db, params.productId, params.variantId ?? null);
  const availableQuantity = target ? Math.max(0, target.inventory - target.reservedQuantity) : 0;

  if (target?.trackInventory && availableQuantity < params.quantity) {
    return {
      allowed: false,
      policy,
      availableQuantity,
      minOrderQty,
      reason: "insufficient_stock",
    };
  }

  return {
    allowed: true,
    policy,
    availableQuantity,
    minOrderQty,
  };
}

/**
 * B2B RFQ Approval (`rfq_on_approve`):
 * Atomically deducts approved contract quantity from physical `stock_quantity`
 * and logs `'rfq_contract_out'` in `stock_movements`.
 */
export async function approveRfqAndDeductStock(
  db: AppDb,
  params: {
    orderId: string;
    items?: StockOrderLine[];
    actor?: StockActor;
  },
): Promise<{ applied: number; insufficient: string[] }> {
  const actor = params.actor ?? { id: "merchant", name: "Merchant" };
  const items = params.items ?? (await loadOrderStockLines(db, params.orderId));
  const insufficient: string[] = [];
  let applied = 0;

  for (const item of items) {
    const rfqKey = `rfq:${params.orderId}:${item.itemId}`;
    if (await hasIdempotencyKey(db, rfqKey)) continue;

    const target = await readStockTarget(db, item.productId, item.variantId);
    if (!target) continue;

    if (target.trackInventory && target.inventory - target.reservedQuantity < item.quantity) {
      insufficient.push(item.productId);
      continue;
    }

    const qtyAfter = Math.max(0, target.inventory - item.quantity);

    if (item.variantId) {
      await db
        .update(productVariants)
        .set({ inventory: qtyAfter })
        .where(eq(productVariants.id, item.variantId))
        .run();
    } else {
      await db
        .update(products)
        .set({ inventory: qtyAfter })
        .where(eq(products.id, item.productId))
        .run();
    }

    await db
      .insert(stockMovements)
      .values({
        id: `sm_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`,
        productId: item.productId,
        variantId: item.variantId,
        type: "ORDER_DEDUCTED",
        delta: -item.quantity,
        qtyBefore: target.inventory,
        qtyAfter,
        reason: "rfq_contract_out",
        reference: params.orderId,
        idempotencyKey: rfqKey,
        createdBy: actor.id,
        createdByName: actor.name,
        createdAt: new Date().toISOString(),
      })
      .run();

    applied++;
  }

  return { applied, insufficient };
}
