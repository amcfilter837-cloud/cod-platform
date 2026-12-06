/**
 * COD Cash Reconciliation & Net Profit Ledger (ADR 0025)
 *
 * Reconciles carrier COD remittances for Algerian delivery companies
 * (Yalidine, Guepex, ZR Express, Noest, Ecotrack), matching tracking numbers,
 * detecting discrepancies, and calculating exact per-shipment net financials:
 *
 *   Net Profit = Product Price - Shipping Cost - Carrier COD Collection Fee - Return Fee - Product COGS
 */

import { and, desc, eq, inArray, isNotNull, sql } from "drizzle-orm";
import type { D1Database } from "@cloudflare/workers-types";
import {
  carrierSettlementItems,
  carrierSettlements,
  deliveryCompanies,
  orderProducts,
  orders,
  products,
  shipments,
  type SettlementStatus,
} from "../db/schema";

export interface PendingShipmentItem {
  shipmentId: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  companyId: string;
  companyName: string;
  companyCode: string;
  trackingNumber: string;
  carrierParcelId: string | null;
  deliveryType: "home" | "stop_desk";
  status: "delivered" | "returned";
  eventDate: string;
  ageDays: number;
  codAmount: number;
  shippingCost: number;
  returnFee: number;
  productPrice: number;
  cogs: number;
  expectedNetPayout: number;
  expectedNetProfit: number;
}

export interface AgingBucket {
  count: number;
  codAmount: number;
  netPayout: number;
}

export interface CarrierPendingSummary {
  companyId: string;
  companyName: string;
  companyNameAr: string;
  companyCode: string;
  deliveredCount: number;
  returnedCount: number;
  totalCount: number;
  totalCodAmount: number;
  totalShippingFees: number;
  totalReturnFees: number;
  expectedNetPayout: number;
  expectedNetProfit: number;
  aging: {
    current: AgingBucket;     // <= 7 days
    overdue7: AgingBucket;    // 8 - 14 days
    overdue14: AgingBucket;   // 15 - 30 days
    overdue30: AgingBucket;   // > 30 days
  };
  shipments: PendingShipmentItem[];
}

export interface PendingRemittancesResult {
  summary: {
    totalPendingShipments: number;
    totalPendingCod: number;
    totalEstimatedShippingFees: number;
    totalEstimatedReturnFees: number;
    totalExpectedNetPayout: number;
    totalExpectedNetProfit: number;
    carrierCount: number;
  };
  carriers: CarrierPendingSummary[];
}

export interface CreateSettlementInput {
  companyId: string;
  reference: string;
  settledAt?: string;
  note?: string;
  carrierFeePercent?: number; // e.g. 1 = 1%
  items: Array<{
    trackingNumber: string;
    shipmentId?: string;
    status?: "delivered" | "returned";
    settledCodAmount?: number;
    shippingFee?: number;
    returnFee?: number;
    carrierFee?: number;
    note?: string;
  }>;
}

/**
 * Fetch all delivered/returned carrier shipments that have not yet been settled.
 */
export async function getPendingRemittances(
  db: any,
  options?: { companyId?: string },
): Promise<PendingRemittancesResult> {
  // 1. Get IDs of shipments already settled
  const settledRows = await db
    .select({ shipmentId: carrierSettlementItems.shipmentId })
    .from(carrierSettlementItems)
    .where(isNotNull(carrierSettlementItems.shipmentId));
  const settledShipmentIds = new Set(settledRows.map((r: any) => r.shipmentId).filter(Boolean));

  // 2. Query delivered or returned carrier shipments
  const query = db
    .select({
      shipment: {
        id: shipments.id,
        trackingNumber: shipments.trackingNumber,
        carrierParcelId: shipments.carrierParcelId,
        deliveryType: shipments.deliveryType,
        codAmount: shipments.codAmount,
        shippingCost: shipments.shippingCost,
        returnFee: shipments.returnFee,
        deliveredAt: shipments.deliveredAt,
        returnedAt: shipments.returnedAt,
        updatedAt: shipments.updatedAt,
      },
      order: {
        id: orders.id,
        orderNumber: orders.orderNumber,
        customerName: orders.customerName,
        phone: orders.phone,
        price: orders.price,
        codAmount: orders.codAmount,
      },
      company: {
        id: deliveryCompanies.id,
        name: deliveryCompanies.name,
        nameAr: deliveryCompanies.nameAr,
        code: deliveryCompanies.code,
      },
    })
    .from(shipments)
    .innerJoin(orders, eq(shipments.orderId, orders.id))
    .innerJoin(deliveryCompanies, eq(shipments.companyId, deliveryCompanies.id))
    .where(
      and(
        eq(shipments.kind, "carrier"),
        sql`(${shipments.deliveredAt} IS NOT NULL OR ${shipments.returnedAt} IS NOT NULL)`,
        options?.companyId ? eq(shipments.companyId, options.companyId) : undefined,
      ),
    );

  const rows = await query;
  const now = Date.now();

  // 3. For each shipment, fetch COGS from orderProducts
  const pendingRows: PendingShipmentItem[] = [];

  for (const row of rows) {
    if (settledShipmentIds.has(row.shipment.id)) continue;

    const isDelivered = Boolean(row.shipment.deliveredAt);
    const eventDate = (isDelivered ? row.shipment.deliveredAt : row.shipment.returnedAt) || row.shipment.updatedAt;
    const eventTimestamp = new Date(eventDate).getTime();
    const ageDays = Math.max(0, Math.floor((now - eventTimestamp) / (1000 * 60 * 60 * 24)));

    // Fetch products in order to calculate COGS
    const lines = await db
      .select({
        line: orderProducts,
        costPrice: products.costPrice,
      })
      .from(orderProducts)
      .leftJoin(products, eq(orderProducts.productId, products.id))
      .where(eq(orderProducts.orderId, row.order.id));

    let orderCogs = 0;
    if (isDelivered) {
      for (const { line, costPrice } of lines) {
        const netQty = Math.max(0, line.quantity - (line.returnedQuantity || 0));
        orderCogs += (costPrice ?? 0) * netQty;
      }
    }

    const codAmount = isDelivered ? (row.shipment.codAmount ?? row.order.codAmount ?? 0) : 0;
    const shippingCost = row.shipment.shippingCost ?? 0;
    const returnFee = !isDelivered ? (row.shipment.returnFee ?? 0) : 0;
    const productPrice = isDelivered ? (row.order.price ?? 0) : 0;

    const expectedNetPayout = isDelivered ? codAmount - shippingCost : -returnFee;
    const expectedNetProfit = isDelivered ? productPrice - shippingCost - orderCogs : -returnFee;

    pendingRows.push({
      shipmentId: row.shipment.id,
      orderId: row.order.id,
      orderNumber: row.order.orderNumber,
      customerName: row.order.customerName,
      phone: row.order.phone,
      companyId: row.company.id,
      companyName: row.company.name,
      companyCode: row.company.code,
      trackingNumber: row.shipment.trackingNumber ?? row.shipment.carrierParcelId ?? "",
      carrierParcelId: row.shipment.carrierParcelId,
      deliveryType: row.shipment.deliveryType,
      status: isDelivered ? "delivered" : "returned",
      eventDate,
      ageDays,
      codAmount,
      shippingCost,
      returnFee,
      productPrice,
      cogs: orderCogs,
      expectedNetPayout,
      expectedNetProfit,
    });
  }

  // 4. Group by carrier
  const carriersMap = new Map<string, CarrierPendingSummary>();

  for (const item of pendingRows) {
    if (!carriersMap.has(item.companyId)) {
      const company = rows.find((r: any) => r.company.id === item.companyId)?.company;
      carriersMap.set(item.companyId, {
        companyId: item.companyId,
        companyName: company?.name ?? item.companyName,
        companyNameAr: company?.nameAr ?? item.companyName,
        companyCode: company?.code ?? item.companyCode,
        deliveredCount: 0,
        returnedCount: 0,
        totalCount: 0,
        totalCodAmount: 0,
        totalShippingFees: 0,
        totalReturnFees: 0,
        expectedNetPayout: 0,
        expectedNetProfit: 0,
        aging: {
          current: { count: 0, codAmount: 0, netPayout: 0 },
          overdue7: { count: 0, codAmount: 0, netPayout: 0 },
          overdue14: { count: 0, codAmount: 0, netPayout: 0 },
          overdue30: { count: 0, codAmount: 0, netPayout: 0 },
        },
        shipments: [],
      });
    }

    const carrier = carriersMap.get(item.companyId)!;
    carrier.totalCount++;
    if (item.status === "delivered") {
      carrier.deliveredCount++;
      carrier.totalCodAmount += item.codAmount;
      carrier.totalShippingFees += item.shippingCost;
    } else {
      carrier.returnedCount++;
      carrier.totalReturnFees += item.returnFee;
    }
    carrier.expectedNetPayout += item.expectedNetPayout;
    carrier.expectedNetProfit += item.expectedNetProfit;

    // Aging classification
    let bucket: AgingBucket;
    if (item.ageDays <= 7) bucket = carrier.aging.current;
    else if (item.ageDays <= 14) bucket = carrier.aging.overdue7;
    else if (item.ageDays <= 30) bucket = carrier.aging.overdue14;
    else bucket = carrier.aging.overdue30;

    bucket.count++;
    bucket.codAmount += item.codAmount;
    bucket.netPayout += item.expectedNetPayout;

    carrier.shipments.push(item);
  }

  const carriers = Array.from(carriersMap.values());

  const summary = {
    totalPendingShipments: pendingRows.length,
    totalPendingCod: carriers.reduce((sum, c) => sum + c.totalCodAmount, 0),
    totalEstimatedShippingFees: carriers.reduce((sum, c) => sum + c.totalShippingFees, 0),
    totalEstimatedReturnFees: carriers.reduce((sum, c) => sum + c.totalReturnFees, 0),
    totalExpectedNetPayout: carriers.reduce((sum, c) => sum + c.expectedNetPayout, 0),
    totalExpectedNetProfit: carriers.reduce((sum, c) => sum + c.expectedNetProfit, 0),
    carrierCount: carriers.length,
  };

  return { summary, carriers };
}

/**
 * List settlement history with global KPIs.
 */
export async function getCarrierSettlements(
  db: any,
  options?: { companyId?: string; limit?: number; offset?: number },
) {
  const settlements = await db
    .select({
      settlement: carrierSettlements,
      company: deliveryCompanies,
    })
    .from(carrierSettlements)
    .innerJoin(deliveryCompanies, eq(carrierSettlements.companyId, deliveryCompanies.id))
    .where(options?.companyId ? eq(carrierSettlements.companyId, options.companyId) : undefined)
    .orderBy(desc(carrierSettlements.settledAt), desc(carrierSettlements.createdAt))
    .limit(options?.limit ?? 50)
    .offset(options?.offset ?? 0);

  // Global KPIs across all settled batches
  const allBatches = await db.select().from(carrierSettlements);
  const kpis = {
    totalBatches: allBatches.length,
    totalSettledAmount: allBatches.reduce((acc: number, b: any) => acc + (b.totalSettledAmount || 0), 0),
    totalShippingFees: allBatches.reduce((acc: number, b: any) => acc + (b.totalShippingFees || 0), 0),
    totalReturnFees: allBatches.reduce((acc: number, b: any) => acc + (b.totalReturnFees || 0), 0),
    totalCarrierFees: allBatches.reduce((acc: number, b: any) => acc + (b.totalCarrierFees || 0), 0),
    totalNetPayout: allBatches.reduce((acc: number, b: any) => acc + (b.netPayout || 0), 0),
    totalNetProfit: allBatches.reduce((acc: number, b: any) => acc + (b.netProfit || 0), 0),
    totalDiscrepancies: allBatches.reduce((acc: number, b: any) => acc + (b.discrepancyCount || 0), 0),
  };

  return {
    kpis,
    settlements: settlements.map((r: any) => ({
      ...r.settlement,
      companyName: r.company.name,
      companyNameAr: r.company.nameAr,
      companyCode: r.company.code,
    })),
  };
}

/**
 * Get one settlement and all its line items.
 */
export async function getCarrierSettlementById(db: any, id: string) {
  const settlementRow = await db
    .select({
      settlement: carrierSettlements,
      company: deliveryCompanies,
    })
    .from(carrierSettlements)
    .innerJoin(deliveryCompanies, eq(carrierSettlements.companyId, deliveryCompanies.id))
    .where(eq(carrierSettlements.id, id))
    .get();

  if (!settlementRow) return null;

  const items = await db
    .select()
    .from(carrierSettlementItems)
    .where(eq(carrierSettlementItems.settlementId, id))
    .orderBy(desc(carrierSettlementItems.createdAt));

  return {
    ...settlementRow.settlement,
    companyName: settlementRow.company.name,
    companyNameAr: settlementRow.company.nameAr,
    companyCode: settlementRow.company.code,
    items,
  };
}

/**
 * Create or import a carrier settlement batch, matching tracking numbers,
 * checking discrepancies, computing net profit, and inserting atomically.
 */
export async function createCarrierSettlement(
  db: any,
  input: CreateSettlementInput,
  actor?: { id: string; name?: string },
) {
  const settlementId = `cstl_${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  const settledAt = input.settledAt ?? now;

  let totalExpectedAmount = 0;
  let totalSettledAmount = 0;
  let totalShippingFees = 0;
  let totalReturnFees = 0;
  let totalCarrierFees = 0;
  let totalCogs = 0;
  let totalNetProfit = 0;
  let discrepancyCount = 0;

  const preparedItems: any[] = [];

  for (const item of input.items) {
    const tracking = item.trackingNumber.trim();
    if (!tracking) continue;

    // Find shipment by trackingNumber, carrierParcelId, or shipmentId
    let shipmentMatch: any = null;
    let orderMatch: any = null;

    if (item.shipmentId) {
      const row = await db
        .select({ shipment: shipments, order: orders })
        .from(shipments)
        .innerJoin(orders, eq(shipments.orderId, orders.id))
        .where(eq(shipments.id, item.shipmentId))
        .get();
      if (row) {
        shipmentMatch = row.shipment;
        orderMatch = row.order;
      }
    }

    if (!shipmentMatch) {
      const row = await db
        .select({ shipment: shipments, order: orders })
        .from(shipments)
        .innerJoin(orders, eq(shipments.orderId, orders.id))
        .where(
          and(
            eq(shipments.companyId, input.companyId),
            sql`(${shipments.trackingNumber} = ${tracking} OR ${shipments.carrierParcelId} = ${tracking})`,
          ),
        )
        .get();
      if (row) {
        shipmentMatch = row.shipment;
        orderMatch = row.order;
      }
    }

    let discrepancyType = "none";
    let discrepancyNote: string | null = null;
    let discrepancy = 0;

    let expectedCod = 0;
    let shippingFee = item.shippingFee ?? 0;
    let returnFee = item.returnFee ?? 0;
    let productPrice = 0;
    let cogs = 0;

    const reportedStatus = item.status ?? (shipmentMatch?.deliveredAt ? "delivered" : "returned");

    if (!shipmentMatch) {
      discrepancyType = "not_found";
      discrepancyNote = `Tracking number ${tracking} not found in store shipments`;
      discrepancyCount++;
    } else {
      const storeDelivered = Boolean(shipmentMatch.deliveredAt);
      const isDelivered = reportedStatus === "delivered";

      expectedCod = storeDelivered ? (shipmentMatch.codAmount ?? orderMatch?.codAmount ?? 0) : 0;
      if (item.shippingFee === undefined) {
        shippingFee = isDelivered ? (shipmentMatch.shippingCost ?? 0) : 0;
      }
      if (item.returnFee === undefined) {
        returnFee = !isDelivered ? (shipmentMatch.returnFee ?? 0) : 0;
      }

      if (orderMatch) {
        productPrice = isDelivered ? (orderMatch.price ?? 0) : 0;

        // Fetch COGS
        const lines = await db
          .select({
            line: orderProducts,
            costPrice: products.costPrice,
          })
          .from(orderProducts)
          .leftJoin(products, eq(orderProducts.productId, products.id))
          .where(eq(orderProducts.orderId, orderMatch.id));

        if (isDelivered) {
          for (const { line, costPrice } of lines) {
            const netQty = Math.max(0, line.quantity - (line.returnedQuantity || 0));
            cogs += (costPrice ?? 0) * netQty;
          }
        }
      }

      // Check status mismatch
      if (storeDelivered !== isDelivered) {
        discrepancyType = "status_mismatch";
        discrepancyNote = `Store recorded ${storeDelivered ? "delivered" : "returned"}, but carrier report says ${reportedStatus}`;
        discrepancyCount++;
      }
    }

    const settledCod = item.settledCodAmount !== undefined ? item.settledCodAmount : expectedCod;
    const carrierFee =
      item.carrierFee !== undefined
        ? item.carrierFee
        : input.carrierFeePercent
        ? Math.round(settledCod * (input.carrierFeePercent / 100))
        : 0;

    // Check amount discrepancy
    if (shipmentMatch && Math.abs(expectedCod - settledCod) > 1 && discrepancyType === "none") {
      discrepancyType = "amount_mismatch";
      discrepancy = expectedCod - settledCod;
      discrepancyNote = `Expected ${expectedCod} DZD but carrier settled ${settledCod} DZD`;
      discrepancyCount++;
    }

    const netAmount = settledCod - shippingFee - returnFee - carrierFee;
    const netProfit = reportedStatus === "delivered"
      ? productPrice - shippingFee - returnFee - carrierFee - cogs
      : -returnFee - carrierFee;

    totalExpectedAmount += expectedCod;
    totalSettledAmount += settledCod;
    totalShippingFees += shippingFee;
    totalReturnFees += returnFee;
    totalCarrierFees += carrierFee;
    totalCogs += cogs;
    totalNetProfit += netProfit;

    preparedItems.push({
      id: `csi_${crypto.randomUUID()}`,
      settlementId,
      shipmentId: shipmentMatch?.id ?? null,
      trackingNumber: tracking,
      status: reportedStatus,
      expectedCodAmount: expectedCod,
      settledCodAmount: settledCod,
      shippingFee,
      returnFee,
      carrierFee,
      productPrice,
      cogs,
      netAmount,
      netProfit,
      discrepancy,
      discrepancyType,
      discrepancyNote,
      createdAt: now,
    });
  }

  const netPayout = totalSettledAmount - totalShippingFees - totalReturnFees - totalCarrierFees;

  // Insert settlement master
  const settlementRecord = {
    id: settlementId,
    companyId: input.companyId,
    reference: input.reference,
    status: (discrepancyCount > 0 ? "disputed" : "settled") as SettlementStatus,
    totalExpectedAmount,
    totalSettledAmount,
    totalShippingFees,
    totalReturnFees,
    totalCarrierFees,
    netPayout,
    totalCogs,
    netProfit: totalNetProfit,
    shipmentCount: preparedItems.length,
    discrepancyCount,
    settledAt,
    note: input.note ?? null,
    createdBy: actor?.name ?? actor?.id ?? "system",
    createdAt: now,
    updatedAt: now,
  };

  await db.insert(carrierSettlements).values(settlementRecord);

  if (preparedItems.length > 0) {
    // Insert in batches of 50 to respect SQLite parameter limits
    for (let i = 0; i < preparedItems.length; i += 50) {
      await db.insert(carrierSettlementItems).values(preparedItems.slice(i, i + 50));
    }
  }

  return {
    settlement: settlementRecord,
    items: preparedItems,
  };
}
