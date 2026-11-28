export type AdSpendPlatform = "facebook" | "tiktok" | "instagram" | "google" | "other";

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

export interface CreateAdSpendInput {
  date: string;
  platform: AdSpendPlatform;
  productId?: string | null;
  amountDzd: number;
  notes?: string | null;
}
