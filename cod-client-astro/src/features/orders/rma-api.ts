import { apiFetch } from "@/lib/api";

export type RmaType = "exchange" | "return";
export type RmaStatus = "pending" | "approved" | "carrier_dispatched" | "completed" | "rejected";

export interface RmaItemDetail {
  id: string;
  rmaId: string;
  orderItemId: string;
  productId: string | null;
  productName: string;
  oldVariantId: string | null;
  oldVariantLabel: string | null;
  newVariantId: string | null;
  newVariantLabel: string | null;
  newVariantPrice: number | null;
  quantity: number;
  unitPrice: number;
}

export interface RmaRequestRow {
  id: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  wilayaId: number;
  communeId: string | null;
  address: string | null;
  deliveryType: "home" | "stop_desk";
  type: RmaType;
  status: RmaStatus;
  reason: string;
  customerNotes: string | null;
  photoUrls: string[];
  priceDifferenceDzd: number;
  exchangeShippingFeeDzd: number;
  newTrackingId: string | null;
  carrierCompanyId: string | null;
  carrierName: string | null;
  adminNotes: string | null;
  stockReservedAt?: string | null;
  stockReturnedAt?: string | null;
  returnCondition?: "sellable" | "damaged_worn" | null;
  inspectionNotes?: string | null;
  createdAt: string;
  updatedAt: string;
  items: RmaItemDetail[];
}

export async function listRmaRequests(params: { status?: RmaStatus; search?: string } = {}) {
  const query = new URLSearchParams();
  if (params.status) query.set("status", params.status);
  if (params.search?.trim()) query.set("search", params.search.trim());
  const qs = query.toString();
  return apiFetch<{ success: boolean; data: RmaRequestRow[] }>(`/api/rma${qs ? `?${qs}` : ""}`);
}

export async function updateRmaRequest(
  id: string,
  payload: {
    status?: RmaStatus;
    adminNotes?: string | null;
    exchangeShippingFeeDzd?: number;
    carrierCompanyId?: string | null;
    createCourierExchange?: boolean;
    returnCondition?: "sellable" | "damaged_worn";
    inspectionNotes?: string | null;
  },
) {
  return apiFetch<{
    success: boolean;
    data: {
      id: string;
      status: RmaStatus;
      newTrackingId: string | null;
      carrierCompanyId: string | null;
      exchangeShippingFeeDzd: number;
      stockReservedAt?: string | null;
      stockReturnedAt?: string | null;
      returnCondition?: string | null;
      inspectionNotes?: string | null;
      whatsappNotification?: {
        phoneDigits: string;
        message: string;
        url: string;
      } | null;
    };
  }>(`/api/rma/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}
