/**
 * Confirmation Queue & Agent Commissions Queries
 *
 * Dedicated workflow for COD confirmation agents / call center:
 * - Prioritized queue with atomic 10-minute lease locking
 * - Quick outcome logging with automatic lifecycle updates
 * - Callback scheduling
 * - Customer COD trust & repeat history calculation
 * - Agent performance KPIs & earned commission accounting
 */

import { and, eq, inArray, isNull, or, sql, desc, asc, lte, gte } from "drizzle-orm";
import type { AppDb } from "../db/client";
import {
  orders,
  orderProducts,
  customers,
  wilayas,
  communes,
  users,
  shipments,
  businessEvents,
} from "../db/schema";
import type { CallOutcome } from "../orders/lifecycle";
import { updateOrderStatus, getOrderById } from "./orders";
import type { Author } from "../events/actor";
import { recordEvent } from "../events/record";

export interface SubmitCallOutcomeInput {
  outcome: CallOutcome;
  nextCallbackAt?: string | null;
  notes?: string | null;
  customerName?: string;
  phone?: string;
  wilayaId?: number;
  communeId?: string;
  address?: string;
  deliveryType?: "home" | "stop_desk";
}

export interface CustomerTrustBadge {
  totalOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  unreachableOrders: number;
  trustScore: "new" | "trusted" | "normal" | "risky";
  summaryText: string;
}

export async function getCustomerOrderTrust(
  db: AppDb,
  phone: string,
): Promise<CustomerTrustBadge> {
  const pastOrders = await db
    .select({
      id: orders.id,
      status: orders.status,
      deliveredAt: shipments.deliveredAt,
      cancelledAt: shipments.cancelledAt,
    })
    .from(orders)
    .leftJoin(shipments, eq(shipments.orderId, orders.id))
    .where(eq(orders.phone, phone))
    .all();

  const total = pastOrders.length;
  let delivered = 0;
  let cancelled = 0;
  let unreachable = 0;

  for (const o of pastOrders) {
    if (o.deliveredAt) delivered++;
    else if (o.status === "cancelled") cancelled++;
    else if (o.status === "unreachable") unreachable++;
  }

  let trustScore: CustomerTrustBadge["trustScore"] = "normal";
  let summaryText = "";

  if (total <= 1) {
    trustScore = "new";
    summaryText = "عميل جديد لأول مرة (First Order)";
  } else if (delivered >= 2 && cancelled === 0) {
    trustScore = "trusted";
    summaryText = `عميل موثوق (${delivered} طلبات مستلمة بنجاح)`;
  } else if (cancelled > 1 || unreachable >= 2) {
    trustScore = "risky";
    summaryText = `تنبيه: سوابق إلغاء (${cancelled} ملغى, ${unreachable} تعذر الوصول)`;
  } else {
    trustScore = "normal";
    summaryText = `إجمالي ${total} طلبات سابقة (${delivered} مستلم)`;
  }

  return {
    totalOrders: total,
    deliveredOrders: delivered,
    cancelledOrders: cancelled,
    unreachableOrders: unreachable,
    trustScore,
    summaryText,
  };
}

export async function getNextQueueOrder(db: AppDb, agentId: string) {
  const now = new Date().toISOString();

  // 1. If this agent already holds an active lock on an unconfirmed order, return it
  const activeLock = await db
    .select({ id: orders.id })
    .from(orders)
    .where(
      and(
        inArray(orders.status, ["new", "unreachable"]),
        eq(orders.lockedByAgentId, agentId),
        sql`${orders.lockedAt} >= datetime('now', '-10 minutes')`,
      ),
    )
    .limit(1)
    .get();

  let targetOrderId: string | null = activeLock?.id ?? null;

  if (!targetOrderId) {
    // 2. Find candidates ready for confirmation:
    // Priority 1: Due scheduled callbacks (next_callback_at <= now)
    // Priority 2: New uncalled orders (call_attempts_count = 0, oldest first)
    // Priority 3: Retry orders (call_attempts_count > 0, oldest call first)
    const candidate = await db
      .select({ id: orders.id })
      .from(orders)
      .where(
        and(
          inArray(orders.status, ["new", "unreachable"]),
          sql`(${orders.lockedByAgentId} IS NULL OR ${orders.lockedByAgentId} = ${agentId} OR ${orders.lockedAt} < datetime('now', '-10 minutes'))`,
        ),
      )
      .orderBy(
        sql`CASE
          WHEN ${orders.nextCallbackAt} IS NOT NULL AND ${orders.nextCallbackAt} <= ${now} THEN 1
          WHEN ${orders.callAttemptsCount} = 0 THEN 2
          ELSE 3
        END ASC`,
        sql`CASE
          WHEN ${orders.nextCallbackAt} IS NOT NULL AND ${orders.nextCallbackAt} <= ${now} THEN ${orders.nextCallbackAt}
          WHEN ${orders.callAttemptsCount} = 0 THEN ${orders.createdAt}
          ELSE COALESCE(${orders.lastCallAt}, ${orders.createdAt})
        END ASC`,
      )
      .limit(1)
      .get();

    if (!candidate) return null;

    // 3. Atomically acquire lock
    const lockResult = await db
      .update(orders)
      .set({
        lockedByAgentId: agentId,
        lockedAt: now,
      })
      .where(
        and(
          eq(orders.id, candidate.id),
          sql`(${orders.lockedByAgentId} IS NULL OR ${orders.lockedByAgentId} = ${agentId} OR ${orders.lockedAt} < datetime('now', '-10 minutes'))`,
        ),
      )
      .run();

    if (((lockResult as { meta?: { changes?: number } }).meta?.changes ?? 0) === 0) {
      // Race condition: another agent acquired this order just now.
      return null;
    }

    targetOrderId = candidate.id;
  }

  // 4. Load full order details and customer trust info
  const fullOrder = await getOrderById(db, targetOrderId);
  if (!fullOrder) return null;

  const trust = await getCustomerOrderTrust(db, fullOrder.phone);

  return {
    ...fullOrder,
    customerTrust: trust,
  };
}

export async function releaseOrderLock(db: AppDb, orderId: string, agentId?: string) {
  const conditions = [eq(orders.id, orderId)];
  if (agentId) {
    conditions.push(eq(orders.lockedByAgentId, agentId));
  }

  await db
    .update(orders)
    .set({
      lockedByAgentId: null,
      lockedAt: null,
    })
    .where(and(...conditions))
    .run();
}

export async function submitCallOutcome(
  db: AppDb,
  orderId: string,
  input: SubmitCallOutcomeInput,
  author: Author,
) {
  const now = new Date().toISOString();

  const existing = await db
    .select()
    .from(orders)
    .where(eq(orders.id, orderId))
    .get();

  if (!existing) {
    return { ok: false, reason: "not_found" as const };
  }

  const nextAttempts = (existing.callAttemptsCount ?? 0) + 1;

  // Prepare fields to update on the order
  const updateFields: Record<string, unknown> = {
    callAttemptsCount: nextAttempts,
    lastCallOutcome: input.outcome,
    lastCallAt: now,
    lockedByAgentId: null,
    lockedAt: null,
    updatedAt: now,
  };

  if (input.customerName) updateFields.customerName = input.customerName;
  if (input.phone) updateFields.phone = input.phone;
  if (input.wilayaId !== undefined) updateFields.wilayaId = input.wilayaId;
  if (input.communeId) updateFields.communeId = input.communeId;
  if (input.address) updateFields.address = input.address;
  if (input.deliveryType) updateFields.deliveryType = input.deliveryType;
  if (input.notes) updateFields.notes = input.notes;

  if (input.outcome === "callback_scheduled") {
    updateFields.nextCallbackAt = input.nextCallbackAt ?? null;
  } else {
    updateFields.nextCallbackAt = null;
  }

  if (input.outcome === "confirmed") {
    updateFields.assignedAgentId = author.actor.id;
  }

  // Update order record
  await db
    .update(orders)
    .set(updateFields)
    .where(eq(orders.id, orderId))
    .run();

  // Lifecycle status transitions
  if (input.outcome === "confirmed") {
    if (existing.status !== "confirmed") {
      await updateOrderStatus(db, orderId, "confirmed", author);
    }
  } else if (input.outcome === "cancelled") {
    if (existing.status !== "cancelled") {
      await updateOrderStatus(db, orderId, "cancelled", author);
    }
  } else if (input.outcome === "no_answer_3") {
    if (existing.status === "new") {
      await updateOrderStatus(db, orderId, "unreachable", author);
    }
  } else {
    // For no_answer_1, no_answer_2, switched_off, callback_scheduled:
    // Log timeline event directly so history shows the call attempt
    await recordEvent(db, {
      type: "order.updated",
      subjectId: orderId,
      orderId,
      occurredAt: now,
      ...author,
      data: {
        order: { id: orderId },
        changedFields: ["notes"],
        callAttempt: {
          outcome: input.outcome,
          attemptNumber: nextAttempts,
          nextCallbackAt: input.nextCallbackAt,
          note: input.notes,
        },
      } as any,
    });
  }

  return { ok: true, orderId, outcome: input.outcome };
}

export async function getConfirmationQueueStats(db: AppDb, agentId: string) {
  const today = new Date().toISOString().slice(0, 10);
  const todayStart = `${today}T00:00:00.000Z`;
  const monthStart = `${today.slice(0, 7)}-01T00:00:00.000Z`;

  const [agentUser, todayCallsRow, todayConfirmedRow, todayCancelledRow, monthlyConfirmedRow, deliveredRow, queueTotals] =
    await Promise.all([
      db.select().from(users).where(eq(users.id, agentId)).get(),

      // Calls made today by this agent
      db
        .select({ count: sql<number>`count(*)` })
        .from(orders)
        .where(
          and(
            gte(orders.lastCallAt, todayStart),
            or(eq(orders.assignedAgentId, agentId), eq(orders.lockedByAgentId, agentId)),
          ),
        )
        .get(),

      // Orders confirmed today by this agent
      db
        .select({ count: sql<number>`count(*)` })
        .from(orders)
        .where(
          and(
            eq(orders.assignedAgentId, agentId),
            inArray(orders.status, ["confirmed", "preparing", "ready"]),
            gte(orders.updatedAt, todayStart),
          ),
        )
        .get(),

      // Orders cancelled today by this agent
      db
        .select({ count: sql<number>`count(*)` })
        .from(orders)
        .where(
          and(
            eq(orders.assignedAgentId, agentId),
            eq(orders.status, "cancelled"),
            gte(orders.updatedAt, todayStart),
          ),
        )
        .get(),

      // Orders confirmed this month by this agent
      db
        .select({ count: sql<number>`count(*)` })
        .from(orders)
        .where(
          and(
            eq(orders.assignedAgentId, agentId),
            inArray(orders.status, ["confirmed", "preparing", "ready"]),
            gte(orders.updatedAt, monthStart),
          ),
        )
        .get(),

      // Orders delivered that were confirmed by this agent
      db
        .select({ count: sql<number>`count(*)` })
        .from(orders)
        .innerJoin(shipments, eq(shipments.orderId, orders.id))
        .where(
          and(
            eq(orders.assignedAgentId, agentId),
            sql`${shipments.deliveredAt} IS NOT NULL`,
          ),
        )
        .get(),

      // Overall queue depth
      db
        .select({
          pendingTotal: sql<number>`count(*)`,
          callbacksDue: sql<number>`sum(case when ${orders.nextCallbackAt} is not null and ${orders.nextCallbackAt} <= datetime('now') then 1 else 0 end)`,
          newUncalled: sql<number>`sum(case when ${orders.callAttemptsCount} = 0 and ${orders.status} = 'new' then 1 else 0 end)`,
        })
        .from(orders)
        .where(inArray(orders.status, ["new", "unreachable"]))
        .get(),
    ]);

  const commissionPerConfirmed = agentUser?.commissionPerConfirmed ?? 0;
  const commissionPerDelivered = agentUser?.commissionPerDelivered ?? 0;

  const todayConfirmedCount = todayConfirmedRow?.count ?? 0;
  const todayCallsCount = todayCallsRow?.count ?? 0;
  const todayCancelledCount = todayCancelledRow?.count ?? 0;
  const monthlyConfirmedCount = monthlyConfirmedRow?.count ?? 0;
  const deliveredCount = deliveredRow?.count ?? 0;

  const todayEarnedCommission = todayConfirmedCount * commissionPerConfirmed;
  const monthlyEarnedCommission =
    monthlyConfirmedCount * commissionPerConfirmed + deliveredCount * commissionPerDelivered;

  const conversionRate =
    todayCallsCount > 0
      ? Math.round((todayConfirmedCount / todayCallsCount) * 100)
      : 0;

  return {
    agent: {
      id: agentId,
      name: agentUser?.name ?? "Agent",
      commissionPerConfirmed,
      commissionPerDelivered,
    },
    today: {
      callsCount: todayCallsCount,
      confirmedCount: todayConfirmedCount,
      cancelledCount: todayCancelledCount,
      conversionRate,
      earnedCommission: todayEarnedCommission,
    },
    month: {
      confirmedCount: monthlyConfirmedCount,
      deliveredCount,
      earnedCommission: monthlyEarnedCommission,
    },
    queue: {
      pendingTotal: queueTotals?.pendingTotal ?? 0,
      callbacksDue: queueTotals?.callbacksDue ?? 0,
      newUncalled: queueTotals?.newUncalled ?? 0,
    },
  };
}
