/**
 * Carrier COD Reconciliation & Net Profit Ledger Endpoints
 * (ADR 0025)
 *
 * Endpoints for managing carrier COD remittances, pending funds,
 * batch settlements, and discrepancy resolution.
 */

import { OpenAPIHono, z } from "@hono/zod-openapi";
import type { Context } from "hono";
import type { AppContext } from "@/types";
import { getDb } from "@/db";
import { defineRoute } from "@/lib/route-builder";
import { SCOPES } from "../../../../cod-shared/rbac/scopes";
import {
  getPendingRemittances,
  getCarrierSettlements,
  getCarrierSettlementById,
  createCarrierSettlement,
  type CreateSettlementInput,
} from "../../../../cod-shared/queries/reconciliation";

const jsonContent = <T extends z.ZodType>(schema: T) => ({ "application/json": { schema } });

// ─── Request / Response Schemas ──────────────────────────────────────────────

export const PendingShipmentSchema = z.object({
  shipmentId: z.string(),
  orderId: z.string(),
  orderNumber: z.string(),
  customerName: z.string(),
  phone: z.string(),
  companyId: z.string(),
  companyName: z.string(),
  companyCode: z.string(),
  trackingNumber: z.string(),
  carrierParcelId: z.string().nullable(),
  deliveryType: z.enum(["home", "stop_desk"]),
  status: z.enum(["delivered", "returned"]),
  eventDate: z.string(),
  ageDays: z.number(),
  codAmount: z.number(),
  shippingCost: z.number(),
  returnFee: z.number(),
  productPrice: z.number(),
  cogs: z.number(),
  expectedNetPayout: z.number(),
  expectedNetProfit: z.number(),
});

export const AgingBucketSchema = z.object({
  count: z.number(),
  codAmount: z.number(),
  netPayout: z.number(),
});

export const CarrierPendingSummarySchema = z.object({
  companyId: z.string(),
  companyName: z.string(),
  companyNameAr: z.string(),
  companyCode: z.string(),
  deliveredCount: z.number(),
  returnedCount: z.number(),
  totalCount: z.number(),
  totalCodAmount: z.number(),
  totalShippingFees: z.number(),
  totalReturnFees: z.number(),
  expectedNetPayout: z.number(),
  expectedNetProfit: z.number(),
  aging: z.object({
    current: AgingBucketSchema,
    overdue7: AgingBucketSchema,
    overdue14: AgingBucketSchema,
    overdue30: AgingBucketSchema,
  }),
  shipments: z.array(PendingShipmentSchema),
});

export const PendingRemittancesResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    summary: z.object({
      totalPendingShipments: z.number(),
      totalPendingCod: z.number(),
      totalEstimatedShippingFees: z.number(),
      totalEstimatedReturnFees: z.number(),
      totalExpectedNetPayout: z.number(),
      totalExpectedNetProfit: z.number(),
      carrierCount: z.number(),
    }),
    carriers: z.array(CarrierPendingSummarySchema),
  }),
});

export const CreateSettlementBodySchema = z.object({
  companyId: z.string().min(1),
  reference: z.string().min(1),
  settledAt: z.string().optional(),
  note: z.string().optional(),
  carrierFeePercent: z.number().min(0).max(100).optional(),
  items: z.array(
    z.object({
      trackingNumber: z.string().min(1),
      shipmentId: z.string().optional(),
      status: z.enum(["delivered", "returned"]).optional(),
      settledCodAmount: z.number().optional(),
      shippingFee: z.number().optional(),
      returnFee: z.number().optional(),
      carrierFee: z.number().optional(),
      note: z.string().optional(),
    }),
  ),
});

// ─── Handlers ────────────────────────────────────────────────────────────────

async function handleGetPending(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const companyId = c.req.query("companyId");
  const data = await getPendingRemittances(db, { companyId });
  return c.json({ success: true, data }, 200);
}

async function handleListSettlements(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const companyId = c.req.query("companyId");
  const limit = c.req.query("limit") ? parseInt(c.req.query("limit")!, 10) : 50;
  const offset = c.req.query("offset") ? parseInt(c.req.query("offset")!, 10) : 0;
  const data = await getCarrierSettlements(db, { companyId, limit, offset });
  return c.json({ success: true, data }, 200);
}

async function handleGetSettlementById(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const id = c.req.param("id");
  if (!id) return c.json({ success: false, error: "Settlement ID is required" }, 400);
  const data = await getCarrierSettlementById(db, id);
  if (!data) {
    return c.json({ success: false, error: "Settlement not found" }, 404);
  }
  return c.json({ success: true, data }, 200);
}

async function handleCreateSettlement(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const body = (c.req as any).valid("json") as CreateSettlementInput;
  const user = c.get("user");
  const result = await createCarrierSettlement(db, body, {
    id: user.id,
    name: user.name ?? user.id,
  });
  return c.json({ success: true, data: result }, 201);
}

// ─── Route Declarations ──────────────────────────────────────────────────────

export const getPendingRoute = defineRoute({
  method: "get",
  path: "/reconciliation/pending",
  auth: { scope: SCOPES.DELIVERY_READ },
  tags: ["Carrier Reconciliation"],
  summary: "Get pending carrier remittances and aging",
  responses: {
    200: {
      description: "Pending remittances grouped by carrier and age",
      content: jsonContent(PendingRemittancesResponseSchema),
    },
  },
  handler: handleGetPending,
});

export const listSettlementsRoute = defineRoute({
  method: "get",
  path: "/reconciliation/settlements",
  auth: { scope: SCOPES.DELIVERY_READ },
  tags: ["Carrier Reconciliation"],
  summary: "List carrier settlement batches and global KPIs",
  responses: {
    200: {
      description: "List of settlements and financial KPIs",
      content: jsonContent(
        z.object({
          success: z.boolean(),
          data: z.object({
            kpis: z.record(z.string(), z.any()),
            settlements: z.array(z.record(z.string(), z.any())),
          }),
        }),
      ),
    },
  },
  handler: handleListSettlements,
});

export const getSettlementRoute = defineRoute({
  method: "get",
  path: "/reconciliation/settlements/{id}",
  auth: { scope: SCOPES.DELIVERY_READ },
  tags: ["Carrier Reconciliation"],
  summary: "Get carrier settlement batch by ID with all item lines and discrepancies",
  params: z.object({ id: z.string() }),
  responses: {
    200: {
      description: "Settlement details and discrepancy report",
      content: jsonContent(
        z.object({
          success: z.boolean(),
          data: z.record(z.string(), z.any()),
        }),
      ),
    },
  },
  handler: handleGetSettlementById,
});

export const createSettlementRoute = defineRoute({
  method: "post",
  path: "/reconciliation/settlements",
  auth: { scope: SCOPES.DELIVERY_MANAGE },
  tags: ["Carrier Reconciliation"],
  summary: "Record or import a carrier settlement batch",
  body: CreateSettlementBodySchema,
  responses: {
    201: {
      description: "Settlement recorded and shipments matched",
      content: jsonContent(
        z.object({
          success: z.boolean(),
          data: z.record(z.string(), z.any()),
        }),
      ),
    },
  },
  handler: handleCreateSettlement,
});

export const importSettlementRoute = defineRoute({
  method: "post",
  path: "/reconciliation/import",
  auth: { scope: SCOPES.DELIVERY_MANAGE },
  tags: ["Carrier Reconciliation"],
  summary: "Import carrier payout report with auto-matching and discrepancy detection",
  body: CreateSettlementBodySchema,
  responses: {
    201: {
      description: "Settlement imported and discrepancies calculated",
      content: jsonContent(
        z.object({
          success: z.boolean(),
          data: z.record(z.string(), z.any()),
        }),
      ),
    },
  },
  handler: handleCreateSettlement,
});

export const reconciliationRoutes = [
  getPendingRoute,
  listSettlementsRoute,
  getSettlementRoute,
  createSettlementRoute,
  importSettlementRoute,
];
