import { apiFetch } from "@/lib/api";
import type {
  AdSpendEntryItem,
  CreateAdSpendInput,
  ProfitAnalyticsResult,
} from "./types";

export async function getProfitAnalytics(filter: {
  from?: string;
  to?: string;
  productId?: string;
} = {}): Promise<ProfitAnalyticsResult> {
  const params = new URLSearchParams();
  if (filter.from) params.set("from", filter.from);
  if (filter.to) params.set("to", filter.to);
  if (filter.productId) params.set("productId", filter.productId);
  const q = params.toString() ? `?${params.toString()}` : "";
  const res = await apiFetch<{ success: boolean; data: ProfitAnalyticsResult }>(
    `/api/analytics/profit${q}`
  );
  return res.data;
}

export async function listAdSpend(filter: {
  from?: string;
  to?: string;
  productId?: string;
} = {}): Promise<AdSpendEntryItem[]> {
  const params = new URLSearchParams();
  if (filter.from) params.set("from", filter.from);
  if (filter.to) params.set("to", filter.to);
  if (filter.productId) params.set("productId", filter.productId);
  const q = params.toString() ? `?${params.toString()}` : "";
  const res = await apiFetch<{ success: boolean; data: AdSpendEntryItem[] }>(
    `/api/analytics/ad-spend${q}`
  );
  return res.data;
}

export async function createAdSpend(
  input: CreateAdSpendInput
): Promise<AdSpendEntryItem> {
  const res = await apiFetch<{ success: boolean; data: AdSpendEntryItem }>(
    "/api/analytics/ad-spend",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    }
  );
  return res.data;
}

export async function deleteAdSpend(id: string): Promise<boolean> {
  await apiFetch<{ success: boolean }>(`/api/analytics/ad-spend/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  return true;
}
