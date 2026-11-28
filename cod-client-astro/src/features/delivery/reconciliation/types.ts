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

export interface PendingRemittancesData {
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

export interface CarrierSettlement {
  id: string;
  companyId: string;
  companyName: string;
  companyNameAr?: string;
  companyCode: string;
  reference: string;
  status: "pending" | "settled" | "disputed";
  totalExpectedAmount: number;
  totalSettledAmount: number;
  totalShippingFees: number;
  totalReturnFees: number;
  totalCarrierFees: number;
  netPayout: number;
  totalCogs: number;
  netProfit: number;
  shipmentCount: number;
  discrepancyCount: number;
  settledAt: string | null;
  note: string | null;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CarrierSettlementItem {
  id: string;
  settlementId: string;
  shipmentId: string | null;
  trackingNumber: string;
  status: "delivered" | "returned" | "disputed" | "missing";
  expectedCodAmount: number;
  settledCodAmount: number;
  shippingFee: number;
  returnFee: number;
  carrierFee: number;
  productPrice: number;
  cogs: number;
  netAmount: number;
  netProfit: number;
  discrepancy: number;
  discrepancyType: "none" | "amount_mismatch" | "status_mismatch" | "not_found" | "unexpected_fee";
  discrepancyNote: string | null;
  createdAt: string;
}

export interface CarrierSettlementsData {
  kpis: {
    totalBatches: number;
    totalSettledAmount: number;
    totalShippingFees: number;
    totalReturnFees: number;
    totalCarrierFees: number;
    totalNetPayout: number;
    totalNetProfit: number;
    totalDiscrepancies: number;
  };
  settlements: CarrierSettlement[];
}

export interface CreateSettlementInput {
  companyId: string;
  reference: string;
  settledAt?: string;
  note?: string;
  carrierFeePercent?: number;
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
