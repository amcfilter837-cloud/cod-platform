import { z } from "zod";

export const HERO_VIDEO_THEME_KEY = "hero_video";

export const ALLOWED_HERO_VIDEO_TYPES = ["video/mp4", "video/webm"] as const;
export const ALLOWED_HERO_POSTER_TYPES = [
  "image/webp",
  "image/jpeg",
  "image/png",
  "image/avif",
] as const;

export const MAX_HERO_VIDEO_BYTES = 15 * 1024 * 1024;
export const MAX_HERO_POSTER_BYTES = 5 * 1024 * 1024;

export const heroVideoConfigSchema = z.object({
  heroVideoUrl: z.string().max(1000).optional(),
  heroVideoPosterUrl: z.string().max(1000).optional(),
  heroVideoEnabled: z.boolean().default(false),
  heroVideoMuted: z.boolean().default(true),
  heroVideoLoop: z.boolean().default(true),
});

export type HeroVideoConfig = z.infer<typeof heroVideoConfigSchema>;

export const DEFAULT_HERO_VIDEO_CONFIG: HeroVideoConfig = {
  heroVideoUrl: "",
  heroVideoPosterUrl: "",
  heroVideoEnabled: false,
  heroVideoMuted: true,
  heroVideoLoop: true,
};

function isSafeMediaUrl(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/media/")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return trimmed;
    }
  } catch {
    return "";
  }
  return "";
}

export function normalizeHeroVideoConfig(raw: unknown): HeroVideoConfig {
  const input = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
  const heroVideoUrl = isSafeMediaUrl(input.heroVideoUrl);
  const heroVideoPosterUrl = isSafeMediaUrl(input.heroVideoPosterUrl);
  return {
    heroVideoUrl,
    heroVideoPosterUrl,
    heroVideoEnabled: Boolean(input.heroVideoEnabled) && Boolean(heroVideoUrl),
    heroVideoMuted: input.heroVideoMuted !== false,
    heroVideoLoop: input.heroVideoLoop !== false,
  };
}

export function tenantHeroVideoPrefix(tenantId: string): string {
  const safe = tenantId.trim().replace(/[^a-zA-Z0-9_-]/g, "");
  return `tenants/${safe || "default"}/videos/`;
}

export function validateHeroVideoUpload(input: {
  mimeType: string;
  sizeBytes: number;
}): { ok: true; ext: "mp4" | "webm" } | { ok: false; reason: string } {
  const mime = input.mimeType.trim().toLowerCase();
  if (mime !== "video/mp4" && mime !== "video/webm") {
    return { ok: false, reason: "Unsupported video type. Please upload MP4 or WebM." };
  }
  if (!Number.isFinite(input.sizeBytes) || input.sizeBytes <= 0) {
    return { ok: false, reason: "Empty video file." };
  }
  if (input.sizeBytes > MAX_HERO_VIDEO_BYTES) {
    return { ok: false, reason: "Video exceeds the 15 MB maximum file size." };
  }
  return { ok: true, ext: mime === "video/webm" ? "webm" : "mp4" };
}

export function validateHeroPosterUpload(input: {
  mimeType: string;
  sizeBytes: number;
}): { ok: true; ext: "webp" | "jpg" | "png" | "avif" } | { ok: false; reason: string } {
  const mime = input.mimeType.trim().toLowerCase();
  if (!(ALLOWED_HERO_POSTER_TYPES as readonly string[]).includes(mime)) {
    return { ok: false, reason: "Unsupported poster image type. Use WebP, JPG, PNG, or AVIF." };
  }
  if (!Number.isFinite(input.sizeBytes) || input.sizeBytes <= 0) {
    return { ok: false, reason: "Empty image file." };
  }
  if (input.sizeBytes > MAX_HERO_POSTER_BYTES) {
    return { ok: false, reason: "Poster image exceeds the 5 MB maximum file size." };
  }
  const ext =
    mime === "image/webp" ? "webp" : mime === "image/png" ? "png" : mime === "image/avif" ? "avif" : "jpg";
  return { ok: true, ext };
}
