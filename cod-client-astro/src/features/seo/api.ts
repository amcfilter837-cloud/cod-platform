import { apiFetch } from "@/lib/api";
import type { SeoFaqItem } from "../../../../cod-shared/seo/analyzer";

export interface GlobalSeoSettings {
  storeId: string;
  storeName: string;
  domain: string | null;
  siteMetaTitle: string;
  siteMetaDescription: string;
  googleSiteVerification: string;
  defaultOgImageUrl: string;
  autoFaqSchemaEnabled: boolean;
  indexnowApiKey: string;
}

export interface SeoRedirectItem {
  id: string;
  oldPath: string;
  newPath: string;
  entityType: "product" | "category" | "landing_page";
  createdAt: string;
}

export async function aiGenerateSeo(payload: {
  title: string;
  description?: string | null;
  priceDzd?: number | null;
}) {
  const res = await apiFetch<{
    success: boolean;
    data: {
      seoTitle: string;
      seoDescription: string;
      slug: string;
      seoKeywords: string;
      faqs: SeoFaqItem[];
    };
  }>("/api/seo/ai-generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function getGlobalSeoSettings() {
  const res = await apiFetch<{ success: boolean; data: GlobalSeoSettings }>("/api/seo/settings");
  return res.data;
}

export async function updateGlobalSeoSettings(
  payload: Partial<{
    siteMetaTitle: string | null;
    siteMetaDescription: string | null;
    googleSiteVerification: string | null;
    defaultOgImageUrl: string | null;
    autoFaqSchemaEnabled: boolean;
  }>
) {
  const res = await apiFetch<{ success: boolean; data: GlobalSeoSettings }>("/api/seo/settings", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function listSeoRedirects() {
  const res = await apiFetch<{ success: boolean; data: SeoRedirectItem[] }>("/api/seo/redirects");
  return res.data ?? [];
}

export async function createSeoRedirect(payload: {
  oldPath: string;
  newPath: string;
  entityType: "product" | "category" | "landing_page";
}) {
  const res = await apiFetch<{ success: boolean; data: SeoRedirectItem }>("/api/seo/redirects", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function deleteSeoRedirect(id: string) {
  return apiFetch<{ success: boolean }>(`/api/seo/redirects/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
