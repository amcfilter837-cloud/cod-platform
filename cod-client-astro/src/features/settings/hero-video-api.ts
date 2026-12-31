import { apiFetch } from "@/lib/api";
import {
  DEFAULT_HERO_VIDEO_CONFIG,
  normalizeHeroVideoConfig,
  type HeroVideoConfig,
} from "../../../../cod-shared/stores/hero-video";

export type { HeroVideoConfig };
export { DEFAULT_HERO_VIDEO_CONFIG };

export async function getHeroVideoSettings(): Promise<HeroVideoConfig> {
  const res = await apiFetch<{ success: boolean; data: HeroVideoConfig }>(
    "/api/settings/hero-video",
  );
  return normalizeHeroVideoConfig(res.data);
}

export async function saveHeroVideoSettings(
  config: HeroVideoConfig,
): Promise<HeroVideoConfig> {
  const res = await apiFetch<{ success: boolean; data: HeroVideoConfig }>(
    "/api/settings/hero-video",
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    },
  );
  return normalizeHeroVideoConfig(res.data);
}

export async function clearHeroVideoSettings(): Promise<HeroVideoConfig> {
  const res = await apiFetch<{ success: boolean; data: HeroVideoConfig }>(
    "/api/settings/hero-video",
    { method: "DELETE" },
  );
  return normalizeHeroVideoConfig(res.data);
}

export async function uploadHeroMediaAsset(
  file: File,
  kind: "video" | "poster",
): Promise<{ url: string; key: string; kind: "video" | "poster" }> {
  const form = new FormData();
  form.append("kind", kind);
  form.append("file", file);
  const res = await apiFetch<{
    success: boolean;
    data: { url: string; key: string; kind: "video" | "poster" };
  }>("/api/settings/hero-video/upload", {
    method: "POST",
    body: form,
  });
  if (!res.data?.url) {
    throw new Error("Upload failed");
  }
  return res.data;
}
