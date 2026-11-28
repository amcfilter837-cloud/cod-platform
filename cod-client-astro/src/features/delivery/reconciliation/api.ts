import { apiFetch } from "@/lib/api";
import type {
  CarrierSettlement,
  CarrierSettlementItem,
  CarrierSettlementsData,
  CreateSettlementInput,
  PendingRemittancesData,
} from "./types";

export interface DataResponse<T> {
  success: boolean;
  data: T;
}

export async function getPendingRemittances(companyId?: string): Promise<PendingRemittancesData> {
  const query = companyId ? `?companyId=${encodeURIComponent(companyId)}` : "";
  const res = await apiFetch<DataResponse<PendingRemittancesData>>(`/api/shipments/reconciliation/pending${query}`);
  return res.data;
}

export async function listCarrierSettlements(companyId?: string): Promise<CarrierSettlementsData> {
  const query = companyId ? `?companyId=${encodeURIComponent(companyId)}` : "";
  const res = await apiFetch<DataResponse<CarrierSettlementsData>>(`/api/shipments/reconciliation/settlements${query}`);
  return res.data;
}

export async function getCarrierSettlement(id: string): Promise<CarrierSettlement & { items: CarrierSettlementItem[] }> {
  const res = await apiFetch<DataResponse<CarrierSettlement & { items: CarrierSettlementItem[] }>>(
    `/api/shipments/reconciliation/settlements/${encodeURIComponent(id)}`,
  );
  return res.data;
}

export async function createCarrierSettlement(input: CreateSettlementInput): Promise<{
  settlement: CarrierSettlement;
  items: CarrierSettlementItem[];
}> {
  const res = await apiFetch<DataResponse<{ settlement: CarrierSettlement; items: CarrierSettlementItem[] }>>(
    "/api/shipments/reconciliation/settlements",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    },
  );
  return res.data;
}
