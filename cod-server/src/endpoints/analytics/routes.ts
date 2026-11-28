/**
 * Analytics Routes
 *
 * Read-only endpoints that serve aggregated stats for the dashboard and
 * any future reporting features.
 * Built with defineRoute() — the standard route-builder pattern.
 */

import { OpenAPIHono, z } from "@hono/zod-openapi";
import type { AppContext } from "@/types";
import { defineRoute } from "@/lib/route-builder";
import { SCOPES } from "../../../../cod-shared/rbac/scopes";
import {
  getOrderActivityStats,
  getOrderStages,
  getProfitAnalyticsHandler,
  listAdSpendHandler,
  createAdSpendHandler,
  deleteAdSpendHandler,
} from "./handlers";
import { ACTIVITY_WINDOWS } from "../../../../cod-shared/queries/analytics";
import { ORDER_STAGES } from "../../../../cod-shared/orders/stage";
import { getWilayaRetourRoute, updateWilayaRuleRoute } from "./wilaya-retour";

const orderStagesRoute = defineRoute({
  method: "get",
  path: "/order-stages",
  auth: { anyOf: [SCOPES.DASHBOARD_VIEW, SCOPES.ORDERS_READ] },
  tags: ["Analytics"],
  summary: "Orders by stage",
  description:
    "Orders counted by the stage the merchant sees — their processing, then their shipment's delivery (the same stage as `GET /api/orders/{id}`) — with only the stages that have orders, how many orders need the merchant's attention, how many are archived, and the delivery rate; `archived=exclude` leaves archived orders out of the stages, as the working lists do (an unknown handoff, a parcel the carrier cancelled or flagged).",
  operationId: "getOrderStageStats",
  query: z.object({
    archived: z
      .enum(["include", "exclude"])
      .default("include")
      .describe("Count archived orders in the stages (include — every order) or leave them out (exclude — the working lists' counts)"),
  }),
  responses: {
    200: {
      description: "Orders per stage, and the count needing attention",
      content: {
        "application/json": {
          schema: z.object({
            success: z.boolean().openapi({ example: true }),
            data: z.object({
              stages: z.array(z.object({ stage: z.enum(ORDER_STAGES), count: z.number().int().openapi({ example: 12 }) })),
              needsAttention: z.number().int().openapi({ example: 3 }),
              archived: z.number().int().openapi({ description: "Archived orders", example: 40 }),
              deliveryRate: z.number().int().min(0).max(100).nullable().openapi({
                description: "Of the parcels whose delivery ended — delivered or returned — the share delivered, a whole percent; null before any ended. A return under way and a parcel the carrier cancelled count for neither.",
                example: 82,
              }),
            }),
          }),
        },
      },
    },
  },
  handler: getOrderStages,
});

const activityDay = z.object({
  date: z.string().openapi({ example: "2026-10-16" }),
  orders: z.number().int().openapi({ example: 14 }),
  orderValue: z.number().openapi({ example: 52400 }),
});

const orderActivityRoute = defineRoute({
  method: "get",
  path: "/order-activity",
  auth: { anyOf: [SCOPES.DASHBOARD_VIEW, SCOPES.ORDERS_READ] },
  tags: ["Analytics"],
  summary: "Orders placed per day",
  description:
    "Orders placed per store day (Algeria, UTC+1) over the last `days` days, today included, and what they are worth (price plus delivery fee), with the totals of the same number of days just before for comparison. Cancelled orders are left out. Only days with orders appear.",
  operationId: "getOrderActivity",
  query: z.object({
    days: z
      .enum(ACTIVITY_WINDOWS.map(String) as ["7", "30", "90"])
      .default("30")
      .transform(Number)
      .openapi({ description: "How many days the window spans", example: "30" }),
  }),
  responses: {
    200: {
      description: "Orders and their value per day, and the previous window's totals",
      content: {
        "application/json": {
          schema: z.object({
            success: z.boolean().openapi({ example: true }),
            data: z.object({
              from: z.string().openapi({ example: "2026-09-17" }),
              to: z.string().openapi({ example: "2026-10-16" }),
              days: z.array(activityDay),
              previous: z.object({ orders: z.number().int(), orderValue: z.number() }),
            }),
          }),
        },
      },
    },
  },
  handler: getOrderActivityStats,
});

const productProfitBreakdownSchema = z.object({
  productId: z.string().openapi({ example: "prod_123" }),
  productName: z.string().openapi({ example: "T-Shirt" }),
  unitsDelivered: z.number().int().openapi({ example: 15 }),
  unitsReturned: z.number().int().openapi({ example: 2 }),
  revenueDzd: z.number().openapi({ example: 45000 }),
  cogsDzd: z.number().openapi({ example: 22500 }),
  packagingDzd: z.number().openapi({ example: 2550 }),
  adSpendDzd: z.number().openapi({ example: 6000 }),
  returnLossDzd: z.number().openapi({ example: 1600 }),
  netProfitDzd: z.number().openapi({ example: 12350 }),
  marginPercent: z.number().openapi({ example: 27.4 }),
});

const profitAnalyticsSchema = z.object({
  from: z.string().openapi({ example: "2026-10-01" }),
  to: z.string().openapi({ example: "2026-10-31" }),
  grossRevenue: z.number().openapi({ example: 150000 }),
  totalCogs: z.number().openapi({ example: 60000 }),
  totalPackagingCost: z.number().openapi({ example: 7500 }),
  totalAdSpend: z.number().openapi({ example: 25000 }),
  totalReturnLosses: z.number().openapi({ example: 8000 }),
  netProfit: z.number().openapi({ example: 49500 }),
  netMarginPercent: z.number().openapi({ example: 33.0 }),
  roiPercent: z.number().openapi({ example: 49.2 }),
  deliveredOrdersCount: z.number().int().openapi({ example: 45 }),
  returnedOrdersCount: z.number().int().openapi({ example: 8 }),
  totalShippedCount: z.number().int().openapi({ example: 53 }),
  deliveryRatePercent: z.number().openapi({ example: 85 }),
  productBreakdown: z.array(productProfitBreakdownSchema),
});

const profitRoute = defineRoute({
  method: "get",
  path: "/profit",
  auth: { anyOf: [SCOPES.DASHBOARD_VIEW, SCOPES.ORDERS_READ] },
  tags: ["Analytics"],
  summary: "Real Net Profit & Margins",
  description:
    "Aggregates delivered vs returned orders, COGS, packaging costs, ad spend, and return shipping losses to calculate true net profit and margin.",
  operationId: "getProfitAnalytics",
  query: z.object({
    from: z.string().optional().describe("Start date (YYYY-MM-DD)"),
    to: z.string().optional().describe("End date (YYYY-MM-DD)"),
    productId: z.string().optional().describe("Filter by specific product ID"),
  }),
  responses: {
    200: {
      description: "Net profit analytics summary and product breakdown",
      content: {
        "application/json": {
          schema: z.object({
            success: z.boolean().openapi({ example: true }),
            data: profitAnalyticsSchema,
          }),
        },
      },
    },
  },
  handler: getProfitAnalyticsHandler,
});

const adSpendPlatformSchema = z.enum(["facebook", "tiktok", "instagram", "google", "other"]);

const adSpendEntrySchema = z.object({
  id: z.string().openapi({ example: "ad_123" }),
  date: z.string().openapi({ example: "2026-10-24" }),
  platform: adSpendPlatformSchema.openapi({ example: "facebook" }),
  productId: z.string().nullable().openapi({ example: "prod_123" }),
  productName: z.string().nullable().optional().openapi({ example: "T-Shirt" }),
  amountDzd: z.number().openapi({ example: 5000 }),
  notes: z.string().nullable().openapi({ example: "Campaign 1" }),
  createdAt: z.string().openapi({ example: "2026-10-24T12:00:00.000Z" }),
});

const listAdSpendRoute = defineRoute({
  method: "get",
  path: "/ad-spend",
  auth: { anyOf: [SCOPES.DASHBOARD_VIEW, SCOPES.ORDERS_READ] },
  tags: ["Analytics"],
  summary: "List ad spend entries",
  operationId: "listAdSpend",
  query: z.object({
    from: z.string().optional(),
    to: z.string().optional(),
    productId: z.string().optional(),
  }),
  responses: {
    200: {
      description: "List of ad spend entries",
      content: {
        "application/json": {
          schema: z.object({
            success: z.boolean().openapi({ example: true }),
            data: z.array(adSpendEntrySchema),
          }),
        },
      },
    },
  },
  handler: listAdSpendHandler,
});

const createAdSpendRoute = defineRoute({
  method: "post",
  path: "/ad-spend",
  auth: { anyOf: [SCOPES.DASHBOARD_VIEW, SCOPES.ORDERS_UPDATE] },
  tags: ["Analytics"],
  summary: "Create ad spend entry",
  operationId: "createAdSpend",
  body: z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Must be YYYY-MM-DD"),
    platform: adSpendPlatformSchema,
    productId: z.string().optional().nullable(),
    amountDzd: z.number().int().min(0),
    notes: z.string().optional().nullable(),
  }),
  responses: {
    201: {
      description: "Created ad spend entry",
      content: {
        "application/json": {
          schema: z.object({
            success: z.boolean().openapi({ example: true }),
            data: adSpendEntrySchema,
          }),
        },
      },
    },
  },
  handler: createAdSpendHandler,
});

const deleteAdSpendRoute = defineRoute({
  method: "delete",
  path: "/ad-spend/{id}",
  auth: { anyOf: [SCOPES.DASHBOARD_VIEW, SCOPES.ORDERS_UPDATE] },
  tags: ["Analytics"],
  summary: "Delete ad spend entry",
  operationId: "deleteAdSpend",
  params: z.object({
    id: z.string().openapi({ example: "ad_123" }),
  }),
  responses: {
    200: {
      description: "Entry deleted",
      content: {
        "application/json": {
          schema: z.object({
            success: z.boolean().openapi({ example: true }),
          }),
        },
      },
    },
  },
  handler: deleteAdSpendHandler,
});

const router = new OpenAPIHono<AppContext>();

router.openapi(orderStagesRoute.route, orderStagesRoute.handler);
router.openapi(orderActivityRoute.route, orderActivityRoute.handler);
router.openapi(profitRoute.route, profitRoute.handler);
router.openapi(listAdSpendRoute.route, listAdSpendRoute.handler);
router.openapi(createAdSpendRoute.route, createAdSpendRoute.handler);
router.openapi(deleteAdSpendRoute.route, deleteAdSpendRoute.handler);
router.openapi(getWilayaRetourRoute.route, getWilayaRetourRoute.handler);
router.openapi(updateWilayaRuleRoute.route, updateWilayaRuleRoute.handler);

export default router;
