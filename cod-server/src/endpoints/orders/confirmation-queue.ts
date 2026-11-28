/**
 * Call Center / Confirmation Queue Endpoints
 *
 * Dedicated workflow for COD confirmation agents:
 * - Lease-locked next order retrieval
 * - Call outcome recording with lifecycle advancement
 * - Callback scheduling
 * - Agent KPIs and earned commissions
 */

import { z } from "@hono/zod-openapi";
import type { Context } from "hono";
import type { AppContext } from "@/types";
import { getDb } from "@/db";
import { defineRoute } from "@/lib/route-builder";
import { SCOPES } from "../../../../cod-shared/rbac/scopes";
import { CALL_OUTCOMES } from "../../../../cod-shared/orders/lifecycle";
import {
  getNextQueueOrder,
  submitCallOutcome as submitOutcomeQuery,
  releaseOrderLock,
  getConfirmationQueueStats,
} from "../../../../cod-shared/queries/confirmation-queue";
import { logActivity, ACTIONS } from "@/lib/activity";
import { NotFoundError, ValidationError } from "@/lib/errors/classes";
import { ERROR_CODES } from "../../../../cod-shared/errors/codes";
import {
  SuccessResponseSchema,
  SuccessWithMessageSchema,
  IdParamSchema,
  OrderDetailSchema,
} from "@/openapi/schemas";

const jsonContent = <T extends z.ZodType>(schema: T) => ({
  "application/json": { schema },
});

// ─── Schemas ─────────────────────────────────────────────────────────────────

export const CallOutcomeEnum = z.enum(CALL_OUTCOMES);

export const CustomerTrustSchema = z.object({
  totalOrders: z.number().openapi({ description: "Total previous orders with this phone" }),
  deliveredOrders: z.number().openapi({ description: "Delivered previous orders" }),
  cancelledOrders: z.number().openapi({ description: "Cancelled previous orders" }),
  unreachableOrders: z.number().openapi({ description: "Unreachable previous orders" }),
  trustScore: z.enum(["new", "trusted", "normal", "risky"]),
  summaryText: z.string(),
});

export const QueueOrderSchema = OrderDetailSchema.extend({
  customerTrust: CustomerTrustSchema.optional(),
  callAttemptsCount: z.number().default(0),
  lastCallOutcome: CallOutcomeEnum.nullable().optional(),
  lastCallAt: z.string().nullable().optional(),
  nextCallbackAt: z.string().nullable().optional(),
  assignedAgentId: z.string().nullable().optional(),
  lockedByAgentId: z.string().nullable().optional(),
  lockedAt: z.string().nullable().optional(),
});

export const SubmitOutcomeSchema = z.object({
  outcome: CallOutcomeEnum.openapi({
    description: "Result of the call attempt",
    example: "confirmed",
  }),
  nextCallbackAt: z.string().datetime().nullable().optional().openapi({
    description: "ISO timestamp for scheduled callback when outcome is callback_scheduled",
  }),
  notes: z.string().nullable().optional().openapi({
    description: "Call notes or confirmation instructions",
  }),
  customerName: z.string().optional(),
  phone: z.string().optional(),
  wilayaId: z.number().int().optional(),
  communeId: z.string().optional(),
  address: z.string().optional(),
  deliveryType: z.enum(["home", "stop_desk"]).optional(),
});

export const ConfirmationQueueStatsSchema = z.object({
  agent: z.object({
    id: z.string(),
    name: z.string(),
    commissionPerConfirmed: z.number(),
    commissionPerDelivered: z.number(),
  }),
  today: z.object({
    callsCount: z.number(),
    confirmedCount: z.number(),
    cancelledCount: z.number(),
    conversionRate: z.number(),
    earnedCommission: z.number(),
  }),
  month: z.object({
    confirmedCount: z.number(),
    deliveredCount: z.number(),
    earnedCommission: z.number(),
  }),
  queue: z.object({
    pendingTotal: z.number(),
    callbacksDue: z.number(),
    newUncalled: z.number(),
  }),
});

// ─── Handlers ────────────────────────────────────────────────────────────────

export async function getNextOrderHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const user = c.get("user");
  const order = await getNextQueueOrder(db, user.id);

  return c.json({
    success: true,
    data: order,
  }, 200);
}

export async function submitOutcomeHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const orderId = c.req.param("id");
  if (!orderId) {
    throw new ValidationError("Order ID is required", ERROR_CODES.REQUIRED_FIELD_MISSING);
  }

  const bodyData: any = (c.req as any).valid?.("json");
  const validated = bodyData ?? SubmitOutcomeSchema.parse(await c.req.json());

  const author = c.get("author");
  const user = c.get("user");

  const result = await submitOutcomeQuery(db, orderId, validated, author);
  if (!result.ok) {
    throw new NotFoundError("Order", orderId);
  }

  await logActivity(
    db,
    user,
    ACTIONS.ORDER_UPDATED,
    { type: "order", id: orderId },
    { callOutcome: validated.outcome, nextCallbackAt: validated.nextCallbackAt },
  );

  return c.json({
    success: true,
    message: "Call outcome recorded successfully",
    data: result,
  }, 200);
}

export async function releaseLockHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const orderId = c.req.param("id");
  if (!orderId) {
    throw new ValidationError("Order ID is required", ERROR_CODES.REQUIRED_FIELD_MISSING);
  }

  const user = c.get("user");
  await releaseOrderLock(db, orderId, user.id);

  return c.json({
    success: true,
    message: "Order lock released",
  }, 200);
}

export async function getStatsHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const user = c.get("user");
  const stats = await getConfirmationQueueStats(db, user.id);

  return c.json({
    success: true,
    data: stats,
  }, 200);
}

// ─── Routes ──────────────────────────────────────────────────────────────────

export const getNextQueueOrderRoute = defineRoute({
  method: "get",
  path: "/confirm-queue/next",
  auth: { scope: SCOPES.ORDERS_READ },
  tags: ["Orders", "Confirmation Queue"],
  summary: "Get next order in confirmation queue",
  description:
    "Fetches and atomically leases the next prioritized unconfirmed order for 10 minutes. Returns null when the queue is empty.",
  operationId: "getNextQueueOrder",
  responses: {
    200: {
      description: "Next order with customer trust badge, or null if queue is empty",
      content: jsonContent(
        z.object({
          success: z.boolean(),
          data: QueueOrderSchema.nullable(),
        }),
      ),
    },
  },
  handler: getNextOrderHandler,
});

export const submitCallOutcomeRoute = defineRoute({
  method: "post",
  path: "/confirm-queue/{id}/outcome",
  auth: { scope: SCOPES.ORDERS_UPDATE },
  tags: ["Orders", "Confirmation Queue"],
  summary: "Submit call outcome for an order",
  description:
    "Records the call attempt outcome, updates customer details if changed, updates lifecycle status, and releases the agent lease lock.",
  operationId: "submitCallOutcome",
  params: IdParamSchema,
  body: SubmitOutcomeSchema,
  responses: {
    200: {
      description: "Call outcome recorded",
      content: jsonContent(
        SuccessWithMessageSchema(
          z.object({
            ok: z.boolean(),
            orderId: z.string(),
            outcome: CallOutcomeEnum,
          }),
        ),
      ),
    },
    404: { description: "Order not found" },
  },
  handler: submitOutcomeHandler,
});

export const releaseOrderLockRoute = defineRoute({
  method: "post",
  path: "/confirm-queue/{id}/release",
  auth: { scope: SCOPES.ORDERS_UPDATE },
  tags: ["Orders", "Confirmation Queue"],
  summary: "Release agent lock on queue order",
  description:
    "Releases the 10-minute lease lock without logging an outcome (e.g. agent skipped or navigated away).",
  operationId: "releaseOrderLock",
  params: IdParamSchema,
  responses: {
    200: {
      description: "Lock released",
      content: jsonContent(
        z.object({
          success: z.boolean(),
          message: z.string(),
        }),
      ),
    },
  },
  handler: releaseLockHandler,
});

export const getConfirmationStatsRoute = defineRoute({
  method: "get",
  path: "/confirm-queue/stats",
  auth: { scope: SCOPES.ORDERS_READ },
  tags: ["Orders", "Confirmation Queue"],
  summary: "Get agent confirmation KPIs and commission stats",
  description:
    "Returns today's and monthly calls, confirmed, cancelled, conversion rate, earned commissions, and overall queue depth.",
  operationId: "getConfirmationStats",
  responses: {
    200: {
      description: "Agent confirmation KPIs and queue stats",
      content: jsonContent(SuccessResponseSchema(ConfirmationQueueStatsSchema)),
    },
  },
  handler: getStatsHandler,
});
