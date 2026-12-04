import { apiFetch } from "@/lib/api";

export interface StoreLegalSettings {
  storeId: string;
  storeName: string;
  privacyPolicy: string;
  returnExchangePolicy: string;
  termsOfService: string;
  aboutUs: string;
  contactPhone: string;
  contactEmail: string;
  businessAddress: string;
  returnWindowDays: number;
  customDomain: string | null;
  domainStatus: string;
  updatedAt: string;
  whatsappNumber: string;
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  snapchatUrl: string;
  supportPhone: string;
}

export interface DomainCheckResult {
  domain: string;
  targetCname: string;
  dnsResolved: boolean;
  sslActive: boolean;
  status: string;
  checkedAt: string;
}

export async function getStoreLegalSettings() {
  const res = await apiFetch<{ success: boolean; data: StoreLegalSettings }>("/api/settings/legal");
  return res.data;
}

export async function saveStoreLegalSettings(
  payload: Partial<{
    privacyPolicy: string;
    returnExchangePolicy: string;
    termsOfService: string;
    aboutUs: string;
    contactPhone: string;
    contactEmail: string;
    businessAddress: string;
    returnWindowDays: number;
    customDomain: string | null;
    domainStatus: string;
    whatsappNumber: string;
    facebookUrl: string;
    instagramUrl: string;
     tiktokUrl: string;
     snapchatUrl: string;
     supportPhone: string;
  }>
) {
  const res = await apiFetch<{ success: boolean; data: StoreLegalSettings }>("/api/settings/legal", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function generateStoreLegalPolicies(payload?: {
  contactPhone?: string;
  contactEmail?: string;
  businessAddress?: string;
  returnWindowDays?: number;
}) {
  const res = await apiFetch<{ success: boolean; data: StoreLegalSettings }>("/api/settings/legal/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload ?? {}),
  });
  return res.data;
}

export async function checkStoreDomain(domain?: string) {
  const qs = domain?.trim() ? `?domain=${encodeURIComponent(domain.trim())}` : "";
  const res = await apiFetch<{ success: boolean; data: DomainCheckResult }>(`/api/settings/domain-check${qs}`);
  return res.data;
}
