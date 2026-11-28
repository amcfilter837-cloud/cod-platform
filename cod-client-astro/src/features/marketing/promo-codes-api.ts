import { apiFetch } from "@/lib/api";

export type PromoDiscountType = "percentage" | "fixed_dzd" | "free_shipping";

export interface PromoCodeItem {
  id: string;
  code: string;
  influencerName: string;
  discountType: PromoDiscountType;
  discountValue: number;
  minOrderDzd: number;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
  deliveredOrdersCount: number;
  totalSalesDzd: number;
}

export async function listPromoCodes() {
  const res = await apiFetch<{ success: boolean; data: PromoCodeItem[] }>("/api/promo-codes");
  return res.data ?? [];
}

export async function createPromoCode(payload: {
  code: string;
  influencerName: string;
  discountType: PromoDiscountType;
  discountValue: number;
  minOrderDzd?: number;
  maxUses?: number | null;
  expiresAt?: string | null;
  isActive?: boolean;
}) {
  const res = await apiFetch<{ success: boolean; data: PromoCodeItem }>("/api/promo-codes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updatePromoCode(id: string, payload: { isActive?: boolean }) {
  const res = await apiFetch<{ success: boolean; data: PromoCodeItem }>(`/api/promo-codes/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function deletePromoCode(id: string) {
  return apiFetch<{ success: boolean }>(`/api/promo-codes/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
