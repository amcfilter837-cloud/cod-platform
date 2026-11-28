import { apiFetch } from "@/lib/api";

export interface InventoryVariantItem {
  id: string;
  sku: string;
  variations: string;
  price: number;
  purchasePriceDzd: number;
  stockQuantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  lowStockThreshold: number;
}

export interface InventoryProductItem {
  id: string;
  name: string;
  sku: string | null;
  price?: number;
  packagingCostDzd?: number;
  hasVariants: boolean;
  variantMode?: string;
  depletedColors?: string[];
  depletedSizes?: string[];
  trackInventory: boolean;
  lowStockThreshold: number;
  purchasePriceDzd: number;
  stockQuantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  variants: InventoryVariantItem[];
}

export interface InventoryKpis {
  totalPhysicalUnits: number;
  totalStockValueDzd: number;
  reservedUnits: number;
  lowStockCount: number;
}

export interface InventoryOverviewResponse {
  kpis: InventoryKpis;
  items: InventoryProductItem[];
}

export interface InventoryMovementItem {
  id: string;
  productId: string;
  productName: string;
  variantId: string | null;
  variantLabel: string | null;
  type: string;
  delta: number;
  qtyBefore: number;
  qtyAfter: number;
  reason: string | null;
  reference: string | null;
  carrier: string | null;
  trackingId: string | null;
  unitCostDzd?: number | null;
  totalBatchCostDzd?: number | null;
  previousAvgCostDzd?: number | null;
  newAvgCostDzd?: number | null;
  supplierName?: string | null;
  createdByName: string;
  createdAt: string;
}

export async function getInventoryOverview(q = "") {
  const qs = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : "";
  return (
    await apiFetch<{ success: boolean; data: InventoryOverviewResponse }>(
      `/api/inventory${qs}`,
    )
  ).data;
}

export async function adjustInventoryStock(body: {
  productId: string;
  variantId?: string | null;
  mode: "add" | "set";
  quantity: number;
  reason?: string;
  movementType?: "supplier_restock" | "manual_adjustment";
  batchUnitCostDzd?: number;
  supplierName?: string;
  updateAverageCost?: boolean;
}) {
  return (
    await apiFetch<{ success: boolean; data: { qtyBefore: number; qtyAfter: number; delta: number } }>(
      "/api/inventory/adjust",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
    )
  ).data;
}

export async function listInventoryMovements(filter = "all") {
  return (
    await apiFetch<{ success: boolean; data: InventoryMovementItem[] }>(
      `/api/inventory/movements?filter=${encodeURIComponent(filter)}`,
    )
  ).data;
}

export async function bulkRestockInventory(payload: {
  productId: string;
  batchUnitCostDzd: number;
  supplierName?: string | null;
  updateAverageCost?: boolean;
  reason?: string;
  entries: Array<{ variantId?: string | null; quantity: number }>;
}) {
  return apiFetch<{ success: boolean; data: { updatedCount: number } }>("/api/inventory/bulk-restock", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}
