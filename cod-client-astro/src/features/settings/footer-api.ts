import { apiFetch } from "@/lib/api";
import type { FooterConfig } from "../../../../cod-shared/stores/footer";

export type { FooterConfig };

export async function getStoreFooterConfig(): Promise<FooterConfig> {
  const res = await apiFetch<{ success: boolean; data: FooterConfig }>("/api/settings/footer");
  return res.data;
}

export async function saveStoreFooterConfig(payload: FooterConfig): Promise<FooterConfig> {
  const res = await apiFetch<{ success: boolean; data: FooterConfig }>("/api/settings/footer", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.data;
}
