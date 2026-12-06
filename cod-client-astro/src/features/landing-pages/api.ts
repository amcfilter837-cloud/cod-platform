import { apiFetch } from "@/lib/api";
import type {
  AbTestItem,
  AiGenerateLandingPageInput,
  CreateAbTestInput,
  CreateLandingPageInput,
  GeneratedLandingPageDocument,
  LandingPage,
  LandingPageImage,
  LandingPageListItem,
  LandingPageTracking,
  LandingPageTrackingState,
  SaveLandingPageImageInput,
  SaveLandingPageTrackingInput,
  UpdateLandingPageInput,
} from "./types";

interface ListEnvelope<T> {
  success: boolean;
  data: T[];
  count?: number;
}

interface DataEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
}

function json(init: RequestInit = {}): RequestInit {
  return {
    ...init,
    headers: { "Content-Type": "application/json", ...(init.headers ?? {}) },
  };
}

function id(id: string) {
  return encodeURIComponent(id);
}

export async function listLandingPages(filters: { productId?: string; status?: string } = {}) {
  const params = new URLSearchParams();
  if (filters.productId) params.set("productId", filters.productId);
  if (filters.status) params.set("status", filters.status);
  const qs = params.toString();
  return (
    await apiFetch<ListEnvelope<LandingPageListItem>>(`/api/landing-pages${qs ? `?${qs}` : ""}`)
  ).data;
}

export async function getLandingPage(lpId: string) {
  return (await apiFetch<DataEnvelope<LandingPage>>(`/api/landing-pages/${id(lpId)}`)).data;
}

export async function createLandingPage(body: CreateLandingPageInput) {
  return apiFetch<DataEnvelope<LandingPage>>("/api/landing-pages", json({ method: "POST", body: JSON.stringify(body) }));
}

export function updateLandingPage(lpId: string, body: UpdateLandingPageInput) {
  return apiFetch<DataEnvelope<LandingPage>>(`/api/landing-pages/${id(lpId)}`, json({ method: "PATCH", body: JSON.stringify(body) }));
}

export function duplicateLandingPage(lpId: string) {
  return apiFetch<DataEnvelope<LandingPage>>(`/api/landing-pages/${id(lpId)}/duplicate`, { method: "POST" });
}

export function deleteLandingPage(lpId: string) {
  return apiFetch<DataEnvelope<null>>(`/api/landing-pages/${id(lpId)}`, { method: "DELETE" });
}

export function publishLandingPage(lpId: string) {
  return apiFetch<DataEnvelope<LandingPage>>(`/api/landing-pages/${id(lpId)}/publish`, { method: "POST" });
}

export function unpublishLandingPage(lpId: string) {
  return apiFetch<DataEnvelope<LandingPage>>(`/api/landing-pages/${id(lpId)}/unpublish`, { method: "POST" });
}

export async function saveLandingPageImage(lpId: string, body: SaveLandingPageImageInput) {
  return (await apiFetch<ListEnvelope<LandingPageImage>>(`/api/landing-pages/${id(lpId)}/images`, json({ method: "POST", body: JSON.stringify(body) }))).data;
}

export async function reorderLandingPageImages(lpId: string, imageIds: string[]) {
  return (
    await apiFetch<ListEnvelope<LandingPageImage>>(
      `/api/landing-pages/${id(lpId)}/images/reorder`,
      json({ method: "PATCH", body: JSON.stringify({ imageIds }) }),
    )
  ).data;
}

export function deleteLandingPageImage(lpId: string, imageId: string) {
  return apiFetch<DataEnvelope<null>>(
    `/api/landing-pages/${id(lpId)}/images/${id(imageId)}`,
    { method: "DELETE" },
  );
}

// ─── Tracking override ────────────────────────────────────────────────────────

export async function getLandingPageTracking(landingPageId: string) {
  return (
    await apiFetch<DataEnvelope<LandingPageTrackingState>>(
      `/api/landing-pages/${id(landingPageId)}/tracking`,
    )
  ).data;
}

export async function saveLandingPageTracking(
  landingPageId: string,
  input: SaveLandingPageTrackingInput,
) {
  return (
    await apiFetch<DataEnvelope<LandingPageTracking>>(
      `/api/landing-pages/${id(landingPageId)}/tracking`,
      json({ method: "PUT", body: JSON.stringify(input) }),
    )
  ).data;
}

/** Return the page to the store pixel. */
export async function deleteLandingPageTracking(landingPageId: string) {
  await apiFetch<DataEnvelope<unknown>>(`/api/landing-pages/${id(landingPageId)}/tracking`, {
    method: "DELETE",
  });
}

/**
 * Generate high-converting copy and section structure using AI.
 */
export async function aiGenerateLandingPage(input: AiGenerateLandingPageInput) {
  return (
    await apiFetch<DataEnvelope<GeneratedLandingPageDocument>>(
      "/api/landing-pages/ai-generate",
      json({ method: "POST", body: JSON.stringify(input) }),
    )
  ).data;
}

import type {
  BuilderBlockType,
  LandingTemplateRecord,
  SavedLandingSection,
  SavedSectionCategory,
} from "../../../../cod-shared/landing-pages/builder";

export async function listSavedLandingSections(category?: SavedSectionCategory) {
  const qs = category ? `?category=${encodeURIComponent(category)}` : "";
  return (
    await apiFetch<ListEnvelope<SavedLandingSection>>(
      `/api/landing-pages/saved-sections${qs}`,
    )
  ).data;
}

export async function createSavedLandingSection(input: {
  name: string;
  category: SavedSectionCategory;
  blockType: BuilderBlockType;
  content: Record<string, unknown>;
  style?: Record<string, unknown>;
}) {
  return (
    await apiFetch<DataEnvelope<SavedLandingSection>>(
      "/api/landing-pages/saved-sections",
      json({ method: "POST", body: JSON.stringify(input) }),
    )
  ).data;
}

export async function deleteSavedLandingSection(sectionId: string) {
  await apiFetch<DataEnvelope<null>>(
    `/api/landing-pages/saved-sections/${id(sectionId)}`,
    { method: "DELETE" },
  );
}

export async function listLandingTemplates() {
  return (
    await apiFetch<ListEnvelope<LandingTemplateRecord>>(
      "/api/landing-pages/templates",
    )
  ).data;
}

export async function uploadLandingTemplate(formData: FormData) {
  return (
    await apiFetch<DataEnvelope<LandingTemplateRecord>>(
      "/api/landing-pages/templates/upload",
      { method: "POST", body: formData },
    )
  ).data;
}

export async function deleteLandingTemplate(templateId: string) {
  await apiFetch<DataEnvelope<null>>(
    `/api/landing-pages/templates/${id(templateId)}`,
    { method: "DELETE" },
  );
}

export type ProductShowcaseStyleOption =
  | "grid"
  | "clothing_rail"
  | "cinematic_aura"
  | "lookbook_hotspots"
  | "diagonal_staircase";

export interface BrandShowcaseSettingsData {
  storeId?: string;
  marqueeItems: string[];
  cardQuickOrderMode: "instant_modal" | "open_landing_page";
  cartAddBehavior?: "open_drawer" | "toast_only";
  productShowcaseStyle?: ProductShowcaseStyleOption;
  updatedAt?: string | null;
}

export async function getBrandShowcaseSettings() {
  return (
    await apiFetch<DataEnvelope<BrandShowcaseSettingsData>>(
      "/api/landing-pages/brand-showcase-settings",
    )
  ).data;
}

export async function updateBrandShowcaseSettings(payload: {
  marqueeItems?: string[];
  cardQuickOrderMode?: "instant_modal" | "open_landing_page";
  cartAddBehavior?: "open_drawer" | "toast_only";
  productShowcaseStyle?: ProductShowcaseStyleOption;
}) {
  return (
    await apiFetch<DataEnvelope<BrandShowcaseSettingsData>>(
      "/api/landing-pages/brand-showcase-settings",
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    )
  ).data;
}

// ─── A/B Split Tests ──────────────────────────────────────────────────────────

export async function listAbTests() {
  return (await apiFetch<ListEnvelope<AbTestItem>>("/api/ab-tests")).data;
}

export async function createAbTest(body: CreateAbTestInput) {
  return (
    await apiFetch<DataEnvelope<AbTestItem>>(
      "/api/ab-tests",
      json({ method: "POST", body: JSON.stringify(body) }),
    )
  ).data;
}

export async function updateAbTest(
  testId: string,
  body: { status?: "active" | "completed"; winner_template?: string | null; traffic_split?: number },
) {
  return (
    await apiFetch<DataEnvelope<AbTestItem>>(
      `/api/ab-tests/${id(testId)}`,
      json({ method: "PATCH", body: JSON.stringify(body) }),
    )
  ).data;
}
