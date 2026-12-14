import { apiFetch } from "@/lib/api";
import type { StorefrontMotionMode } from "../../../../cod-shared/templates/solene-3d-ring";
import type { UnifiedCatalogEntry } from "../../../../cod-shared/templates/unified-catalog";
import type {
  ThemeMeta,
  ThemeDraft,
  SaveThemeDraftInput,
  PublishThemeResult,
  ThemePublicationItem,
} from "./types";

interface DataEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
  activeThemeId?: string;
  activeStorefrontTemplate?: string;
  activeStoreSector?: string;
  activeMotionMode?: StorefrontMotionMode;
  catalog?: UnifiedCatalogEntry[];
  source?: string;
}

function json(init: RequestInit = {}): RequestInit {
  return {
    ...init,
    headers: { "Content-Type": "application/json", ...(init.headers ?? {}) },
  };
}

export async function listThemes(): Promise<{
  themes: ThemeMeta[];
  activeThemeId: string;
  activeStorefrontTemplate?: string;
  activeStoreSector?: string;
  activeMotionMode?: StorefrontMotionMode;
  catalog?: UnifiedCatalogEntry[];
}> {
  const res = await apiFetch<DataEnvelope<ThemeMeta[]>>("/api/themes");
  return {
    themes: res.data,
    activeThemeId: res.activeThemeId || "theme-00",
    activeStorefrontTemplate: res.activeStorefrontTemplate,
    activeStoreSector: res.activeStoreSector,
    activeMotionMode: res.activeMotionMode,
    catalog: res.catalog,
  };
}

export async function getActiveTheme(): Promise<{
  themeId: string;
  meta: ThemeMeta;
  live: any;
  draft: ThemeDraft | null;
}> {
  const res = await apiFetch<DataEnvelope<{
    themeId: string;
    meta: ThemeMeta;
    live: any;
    draft: ThemeDraft | null;
  }>>("/api/themes/active");
  return res.data;
}

export async function getThemeManifest(themeId?: string): Promise<{ manifest: any; source: string }> {
  const path = themeId ? `/api/themes/${themeId}/manifest` : "/api/themes/manifest";
  const res = await apiFetch<DataEnvelope<any>>(path);
  return { manifest: res.data, source: res.source || "storefront" };
}

export async function getThemeDraft(themeId: string): Promise<ThemeDraft> {
  const res = await apiFetch<DataEnvelope<ThemeDraft>>(`/api/themes/${themeId}/draft`);
  return res.data;
}

export async function saveThemeDraft(themeId: string, input: SaveThemeDraftInput): Promise<ThemeDraft> {
  const res = await apiFetch<DataEnvelope<ThemeDraft>>(
    `/api/themes/${themeId}/draft`,
    json({ method: "PUT", body: JSON.stringify(input) }),
  );
  return res.data;
}

export async function publishThemeDraft(themeId: string): Promise<PublishThemeResult> {
  const res = await apiFetch<DataEnvelope<PublishThemeResult>>(
    `/api/themes/${themeId}/publish`,
    json({ method: "POST" }),
  );
  return res.data;
}

export async function listThemePublications(themeId: string): Promise<ThemePublicationItem[]> {
  const res = await apiFetch<DataEnvelope<ThemePublicationItem[]>>(`/api/themes/${themeId}/publications`);
  return res.data;
}

export async function revalidateStorefront(themeId: string): Promise<{ revalidated: boolean; status: string }> {
  const res = await apiFetch<DataEnvelope<{ revalidated: boolean; status: string }>>(
    `/api/themes/${themeId}/revalidate`,
    json({ method: "POST" }),
  );
  return res.data;
}

export async function activateTheme(themeId: string): Promise<{ success: boolean; activeThemeId: string }> {
  const res = await apiFetch<DataEnvelope<{ activeThemeId: string }>>(
    `/api/themes/${themeId}/activate`,
    json({ method: "POST" }),
  );
  return { success: res.success, activeThemeId: res.data?.activeThemeId || themeId };
}

export async function exportThemePreset(themeId: string): Promise<any> {
  const res = await apiFetch<DataEnvelope<any>>(`/api/themes/${themeId}/preset`);
  return res.data;
}

export async function importThemePreset(
  themeId: string,
  preset: {
    format?: string;
    version?: number;
    presetName?: string;
    settings?: Record<string, any>;
    documents?: Record<string, any>;
    content?: Record<string, any>;
    activate?: boolean;
    publish?: boolean;
  },
): Promise<{ success: boolean; data: any }> {
  const res = await apiFetch<DataEnvelope<any>>(
    `/api/themes/${themeId}/preset`,
    json({ method: "POST", body: JSON.stringify(preset) }),
  );
  return { success: res.success, data: res.data };
}
