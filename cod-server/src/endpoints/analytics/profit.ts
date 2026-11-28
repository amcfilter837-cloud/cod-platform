/**
 * Profit & Margins Analytics
 *
 * Real Net Profit, COGS, packaging costs, ad spend, and return losses
 * for Algerian COD e-commerce merchants.
 */

import { and, desc, eq, gte, inArray, lte, or, sql } from "drizzle-orm";
import type { AppDb } from "@/db";
import {
  adSpendEntries,
  orderProducts,
  orders,
  products,
  shipments,
  type AdSpendPlatform,
} from "@/db/schema";
import { orderStageSql } from "../../../../cod-shared/orders/stage-sql";

export interface ProfitAnalyticsFilter {
  from?: string; // YYYY-MM-DD
  to?: string;   // YYYY-MM-DD
  productId?: string;
}

export interface ProductProfitBreakdown {
  productId: string;
  productName: string;
  unitsDelivered: number;
  unitsReturned: number;
  revenueDzd: number;
  cogsDzd: number;
  packagingDzd: number;
  adSpendDzd: number;
  returnLossDzd: number;
  netProfitDzd: number;
  marginPercent: number;
}

export interface ProfitAnalyticsResult {
  from: string;
  to: string;
  grossRevenue: number;
  totalCogs: number;
  totalPackagingCost: number;
  totalAdSpend: number;
  totalReturnLosses: number;
  netProfit: number;
  netMarginPercent: number;
  roiPercent: number;
  deliveredOrdersCount: number;
  returnedOrdersCount: number;
  totalShippedCount: number;
  deliveryRatePercent: number;
  productBreakdown: ProductProfitBreakdown[];
}

export interface CreateAdSpendInput {
  date: string;
  platform: AdSpendPlatform;
  productId?: string | null;
  amountDzd: number;
  notes?: string | null;
}

export interface AdSpendEntryItem {
  id: string;
  date: string;
  platform: AdSpendPlatform;
  productId: string | null;
  productName?: string | null;
  amountDzd: number;
  notes: string | null;
  createdAt: string;
}

export async function getProfitAnalytics(
  db: AppDb,
  filter: ProfitAnalyticsFilter = {}
): Promise<ProfitAnalyticsResult> {
  const today = new Date().toISOString().slice(0, 10);
  const from = filter.from || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const to = filter.to || today;

  const fromIso = `${from}T00:00:00.000Z`;
  const toIso = `${to}T23:59:59.999Z`;

  const stageExpr = orderStageSql();

  // Find orders delivered or returned in date range
  const orderRows = await db
    .select({
      orderId: orders.id,
      orderNumber: orders.orderNumber,
      orderPrice: orders.price,
      orderCreatedAt: orders.createdAt,
      orderStatus: orders.status,
      shipmentId: shipments.id,
      shippingCost: shipments.shippingCost,
      returnFee: shipments.returnFee,
      deliveredAt: shipments.deliveredAt,
      returnedAt: shipments.returnedAt,
      stage: stageExpr,
    })
    .from(orders)
    .leftJoin(shipments, eq(shipments.orderId, orders.id))
    .where(
      and(
        gte(orders.createdAt, fromIso),
        lte(orders.createdAt, toIso),
        or(
          eq(stageExpr, "delivered"),
          eq(stageExpr, "returned")
        )
      )
    );

  const orderIds = orderRows.map((r) => r.orderId);

  // Load line items
  type LineItemWithProduct = {
    id: string;
    orderId: string;
    productId: string | null;
    productName: string;
    quantity: number;
    returnedQuantity: number;
    lineTotal: number;
    unitPurchasePriceDzd: number;
    unitPackagingCostDzd: number;
    catalogPurchasePriceDzd: number | null;
    catalogPackagingCostDzd: number | null;
    catalogCostPrice: number | null;
  };

  let lines: LineItemWithProduct[] = [];
  if (orderIds.length > 0) {
    lines = await db
      .select({
        id: orderProducts.id,
        orderId: orderProducts.orderId,
        productId: orderProducts.productId,
        productName: orderProducts.productName,
        quantity: orderProducts.quantity,
        returnedQuantity: orderProducts.returnedQuantity,
        lineTotal: orderProducts.lineTotal,
        unitPurchasePriceDzd: orderProducts.unitPurchasePriceDzd,
        unitPackagingCostDzd: orderProducts.unitPackagingCostDzd,
        catalogPurchasePriceDzd: products.purchasePriceDzd,
        catalogPackagingCostDzd: products.packagingCostDzd,
        catalogCostPrice: products.costPrice,
      })
      .from(orderProducts)
      .leftJoin(products, eq(orderProducts.productId, products.id))
      .where(inArray(orderProducts.orderId, orderIds));
  }

  // Group lines by orderId
  const linesByOrder = new Map<string, LineItemWithProduct[]>();
  for (const line of lines) {
    const list = linesByOrder.get(line.orderId) ?? [];
    list.push(line);
    linesByOrder.set(line.orderId, list);
  }

  // Filter orders by productId if requested
  const relevantOrders = filter.productId
    ? orderRows.filter((o) => {
        const orderLines = linesByOrder.get(o.orderId) ?? [];
        return orderLines.some((l) => l.productId === filter.productId);
      })
    : orderRows;

  let grossRevenue = 0;
  let totalCogs = 0;
  let totalPackagingCost = 0;
  let totalReturnLosses = 0;
  let deliveredOrdersCount = 0;
  let returnedOrdersCount = 0;

  const productStats = new Map<string, {
    productId: string;
    productName: string;
    unitsDelivered: number;
    unitsReturned: number;
    revenueDzd: number;
    cogsDzd: number;
    packagingDzd: number;
    adSpendDzd: number;
    returnLossDzd: number;
  }>();

  const getOrInitProduct = (productId: string, productName: string) => {
    let stat = productStats.get(productId);
    if (!stat) {
      stat = {
        productId,
        productName,
        unitsDelivered: 0,
        unitsReturned: 0,
        revenueDzd: 0,
        cogsDzd: 0,
        packagingDzd: 0,
        adSpendDzd: 0,
        returnLossDzd: 0,
      };
      productStats.set(productId, stat);
    }
    return stat;
  };

  for (const order of relevantOrders) {
    const isDelivered = order.stage === "delivered";
    const isReturned = !isDelivered && order.stage === "returned";

    const orderLines = linesByOrder.get(order.orderId) ?? [];
    const activeLines = filter.productId
      ? orderLines.filter((l) => l.productId === filter.productId)
      : orderLines;

    if (isDelivered) {
      deliveredOrdersCount += 1;
      for (const line of activeLines) {
        const netQty = Math.max(0, line.quantity - (line.returnedQuantity || 0));
        const unitCogs =
          line.unitPurchasePriceDzd > 0
            ? line.unitPurchasePriceDzd
            : line.catalogPurchasePriceDzd ?? line.catalogCostPrice ?? 0;
        const unitPackaging =
          line.unitPackagingCostDzd > 0
            ? line.unitPackagingCostDzd
            : line.catalogPackagingCostDzd ?? 0;

        const lineRevenue = line.lineTotal;
        const lineCogs = unitCogs * netQty;
        const linePackaging = unitPackaging * line.quantity;

        grossRevenue += lineRevenue;
        totalCogs += lineCogs;
        totalPackagingCost += linePackaging;

        if (line.productId) {
          const stat = getOrInitProduct(line.productId, line.productName);
          stat.unitsDelivered += netQty;
          stat.revenueDzd += lineRevenue;
          stat.cogsDzd += lineCogs;
          stat.packagingDzd += linePackaging;
        }
      }
    } else if (isReturned) {
      returnedOrdersCount += 1;
      const orderReturnFee = order.returnFee ?? order.shippingCost ?? 0;
      totalReturnLosses += orderReturnFee;

      for (const line of activeLines) {
        const unitPackaging =
          line.unitPackagingCostDzd > 0
            ? line.unitPackagingCostDzd
            : line.catalogPackagingCostDzd ?? 0;
        const linePackaging = unitPackaging * line.quantity;
        totalPackagingCost += linePackaging;

        if (line.productId) {
          const stat = getOrInitProduct(line.productId, line.productName);
          stat.unitsReturned += line.quantity;
          stat.packagingDzd += linePackaging;
          if (activeLines.length > 0) {
            stat.returnLossDzd += Math.round(orderReturnFee / activeLines.length);
          }
        }
      }
    }
  }

  // Load Ad Spend
  const adSpendConditions = [
    gte(adSpendEntries.date, from),
    lte(adSpendEntries.date, to),
  ];
  if (filter.productId) {
    adSpendConditions.push(
      or(eq(adSpendEntries.productId, filter.productId), sql`${adSpendEntries.productId} is null`) as never
    );
  }

  const adSpendRows = await db
    .select()
    .from(adSpendEntries)
    .where(and(...adSpendConditions));

  let totalAdSpend = 0;
  for (const entry of adSpendRows) {
    totalAdSpend += entry.amountDzd;
    if (entry.productId && productStats.has(entry.productId)) {
      const stat = productStats.get(entry.productId)!;
      stat.adSpendDzd += entry.amountDzd;
    }
  }

  const totalCosts = totalCogs + totalPackagingCost + totalAdSpend + totalReturnLosses;
  const netProfit = grossRevenue - totalCosts;
  const netMarginPercent = grossRevenue > 0 ? Math.round((netProfit / grossRevenue) * 1000) / 10 : 0;
  const roiPercent = totalCosts > 0 ? Math.round((netProfit / totalCosts) * 1000) / 10 : 0;
  const totalShippedCount = deliveredOrdersCount + returnedOrdersCount;
  const deliveryRatePercent =
    totalShippedCount > 0 ? Math.round((deliveredOrdersCount / totalShippedCount) * 100) : 0;

  const productBreakdown: ProductProfitBreakdown[] = Array.from(productStats.values()).map((p) => {
    const pCosts = p.cogsDzd + p.packagingDzd + p.adSpendDzd + p.returnLossDzd;
    const pProfit = p.revenueDzd - pCosts;
    const pMargin = p.revenueDzd > 0 ? Math.round((pProfit / p.revenueDzd) * 1000) / 10 : 0;
    return {
      productId: p.productId,
      productName: p.productName,
      unitsDelivered: p.unitsDelivered,
      unitsReturned: p.unitsReturned,
      revenueDzd: p.revenueDzd,
      cogsDzd: p.cogsDzd,
      packagingDzd: p.packagingDzd,
      adSpendDzd: p.adSpendDzd,
      returnLossDzd: p.returnLossDzd,
      netProfitDzd: pProfit,
      marginPercent: pMargin,
    };
  });

  return {
    from,
    to,
    grossRevenue,
    totalCogs,
    totalPackagingCost,
    totalAdSpend,
    totalReturnLosses,
    netProfit,
    netMarginPercent,
    roiPercent,
    deliveredOrdersCount,
    returnedOrdersCount,
    totalShippedCount,
    deliveryRatePercent,
    productBreakdown,
  };
}

export async function listAdSpend(
  db: AppDb,
  filter: { from?: string; to?: string; productId?: string } = {}
): Promise<AdSpendEntryItem[]> {
  const conditions = [];
  if (filter.from) conditions.push(gte(adSpendEntries.date, filter.from));
  if (filter.to) conditions.push(lte(adSpendEntries.date, filter.to));
  if (filter.productId) conditions.push(eq(adSpendEntries.productId, filter.productId));

  const rows = await db
    .select({
      id: adSpendEntries.id,
      date: adSpendEntries.date,
      platform: adSpendEntries.platform,
      productId: adSpendEntries.productId,
      productName: products.name,
      amountDzd: adSpendEntries.amountDzd,
      notes: adSpendEntries.notes,
      createdAt: adSpendEntries.createdAt,
    })
    .from(adSpendEntries)
    .leftJoin(products, eq(adSpendEntries.productId, products.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(adSpendEntries.date), desc(adSpendEntries.createdAt));

  return rows as AdSpendEntryItem[];
}

export async function createAdSpend(
  db: AppDb,
  input: CreateAdSpendInput
): Promise<AdSpendEntryItem> {
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  await db.insert(adSpendEntries).values({
    id,
    date: input.date,
    platform: input.platform,
    productId: input.productId ?? null,
    amountDzd: input.amountDzd,
    notes: input.notes ?? null,
    createdAt,
  });

  let productName: string | null = null;
  if (input.productId) {
    const prod = await db
      .select({ name: products.name })
      .from(products)
      .where(eq(products.id, input.productId))
      .get();
    productName = prod?.name ?? null;
  }

  return {
    id,
    date: input.date,
    platform: input.platform,
    productId: input.productId ?? null,
    productName,
    amountDzd: input.amountDzd,
    notes: input.notes ?? null,
    createdAt,
  };
}

export async function deleteAdSpend(db: AppDb, id: string): Promise<boolean> {
  const res = await db.delete(adSpendEntries).where(eq(adSpendEntries.id, id));
  return true;
}
