/**
 * Wilaya Retour Intelligence & Automated Shield API
 *
 * Mounted on /api/analytics/wilaya-retour via analytics/routes.ts.
 */
import { z } from "@hono/zod-openapi";
import { eq } from "drizzle-orm";
import type { Context } from "hono";
import type { AppContext } from "@/types";
import { getDb } from "@/db";
import { orders, shipments, wilayaRules } from "@/db/schema";
import { defineRoute } from "@/lib/route-builder";
import { SCOPES } from "../../../../cod-shared/rbac/scopes";

export const wilayaRuleBodySchema = z.object({
  disableStopDesk: z.boolean().optional(),
  customShippingDzd: z.number().int().min(0).nullable().optional(),
  requireManualConfirmation: z.boolean().optional(),
  blockWilaya: z.boolean().optional(),
});

export async function getWilayaRetourHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const [allOrders, allShipments, allRules] = await Promise.all([
    db
      .select({
        id: orders.id,
        wilayaId: orders.wilayaId,
        city: orders.city,
        price: orders.price,
      })
      .from(orders)
      .all(),
    db
      .select({
        orderId: shipments.orderId,
        providerStatus: shipments.providerStatus,
      })
      .from(shipments)
      .all(),
    db.select().from(wilayaRules).all(),
  ]);

  const shipStatusByOrder = new Map(allShipments.map((s) => [s.orderId, s.providerStatus ?? ""]));
  const ruleMap = new Map(allRules.map((r) => [r.wilayaId, r]));
  const statsMap = new Map<
    number,
    {
      wilayaId: number;
      wilayaName: string;
      totalOrders: number;
      deliveredOrders: number;
      returnedOrders: number;
      netRevenueDzd: number;
    }
  >();

  for (const o of allOrders) {
    if (!o.wilayaId) continue;
    const entry = statsMap.get(o.wilayaId) ?? {
      wilayaId: o.wilayaId,
      wilayaName: o.city ?? `Wilaya ${o.wilayaId}`,
      totalOrders: 0,
      deliveredOrders: 0,
      returnedOrders: 0,
      netRevenueDzd: 0,
    };
    entry.totalOrders += 1;
    const shipStatus = shipStatusByOrder.get(o.id) ?? "";
    if (/deliv|livr|تسليم/i.test(shipStatus)) {
      entry.deliveredOrders += 1;
      entry.netRevenueDzd += o.price;
    } else if (/retour|return|مرتجع/i.test(shipStatus)) {
      entry.returnedOrders += 1;
    }
    statsMap.set(o.wilayaId, entry);
  }

  for (const r of allRules) {
    if (!statsMap.has(r.wilayaId)) {
      statsMap.set(r.wilayaId, {
        wilayaId: r.wilayaId,
        wilayaName: `Wilaya ${r.wilayaId}`,
        totalOrders: 0,
        deliveredOrders: 0,
        returnedOrders: 0,
        netRevenueDzd: 0,
      });
    }
  }

  const rows = [...statsMap.values()]
    .map((s) => {
      const rule = ruleMap.get(s.wilayaId);
      const deliveredPct = s.totalOrders > 0 ? Math.round((s.deliveredOrders / s.totalOrders) * 100) : 0;
      const retourPct = s.totalOrders > 0 ? Math.round((s.returnedOrders / s.totalOrders) * 100) : 0;
      return {
        ...s,
        deliveredPct,
        retourPct,
        rule: {
          disableStopDesk: rule?.disableStopDesk ?? false,
          customShippingDzd: rule?.customShippingDzd ?? null,
          requireManualConfirmation: rule?.requireManualConfirmation ?? false,
          blockWilaya: rule?.blockWilaya ?? false,
        },
      };
    })
    .sort((a, b) => b.retourPct - a.retourPct || b.totalOrders - a.totalOrders);

  return c.json({ success: true, data: rows });
}

export async function updateWilayaRuleHandler(c: Context<AppContext>) {
  const db = getDb(c.env.DB);
  const wilayaId = Number(c.req.param("wilayaId"));
  const body = wilayaRuleBodySchema.parse(await c.req.json());
  const now = new Date().toISOString();

  const existing = await db
    .select()
    .from(wilayaRules)
    .where(eq(wilayaRules.wilayaId, wilayaId))
    .get();

  if (existing) {
    await db
      .update(wilayaRules)
      .set({
        ...(body.disableStopDesk !== undefined && { disableStopDesk: body.disableStopDesk }),
        ...(body.customShippingDzd !== undefined && { customShippingDzd: body.customShippingDzd }),
        ...(body.requireManualConfirmation !== undefined && {
          requireManualConfirmation: body.requireManualConfirmation,
        }),
        ...(body.blockWilaya !== undefined && { blockWilaya: body.blockWilaya }),
        updatedAt: now,
      })
      .where(eq(wilayaRules.wilayaId, wilayaId))
      .run();
  } else {
    await db
      .insert(wilayaRules)
      .values({
        wilayaId,
        disableStopDesk: body.disableStopDesk ?? false,
        customShippingDzd: body.customShippingDzd ?? null,
        requireManualConfirmation: body.requireManualConfirmation ?? false,
        blockWilaya: body.blockWilaya ?? false,
        updatedAt: now,
      })
      .run();
  }

  const updated = await db
    .select()
    .from(wilayaRules)
    .where(eq(wilayaRules.wilayaId, wilayaId))
    .get();

  return c.json({ success: true, data: updated });
}

export const getWilayaRetourRoute = defineRoute({
  method: "get",
  path: "/wilaya-retour",
  auth: { anyOf: [SCOPES.DASHBOARD_VIEW, SCOPES.ORDERS_UPDATE] },
  tags: ["Analytics"],
  summary: "Wilaya delivery vs retour analytics & shield rules",
  operationId: "getWilayaRetourAnalytics",
  responses: {
    200: {
      description: "Wilaya retour breakdown and shield rules",
      content: { "application/json": { schema: z.object({ success: z.boolean(), data: z.any() }) } },
    },
  },
  handler: getWilayaRetourHandler,
});

export const updateWilayaRuleRoute = defineRoute({
  method: "put",
  path: "/wilaya-retour/{wilayaId}",
  auth: { anyOf: [SCOPES.DASHBOARD_VIEW, SCOPES.ORDERS_UPDATE] },
  tags: ["Analytics"],
  summary: "Update automated shield rule for a Wilaya",
  operationId: "updateWilayaShieldRule",
  params: z.object({ wilayaId: z.string() }),
  body: wilayaRuleBodySchema,
  responses: {
    200: {
      description: "Updated Wilaya rule",
      content: { "application/json": { schema: z.object({ success: z.boolean(), data: z.any() }) } },
    },
  },
  handler: updateWilayaRuleHandler,
});
