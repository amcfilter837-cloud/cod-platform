import type { StoreConfig } from "@wocart/storefront";
import { resolveEffectiveTemplate } from "@/theme/utils/motion-surface";

export const THEME_LAYOUT_KEYS = [
  "cosmos-boutique",
  "vitrine-360",
  "hale-try-on",
  "solene-3d-ring",
  "urban-studio",
  "velvetica-dark",
  "dropso",
  "auto_motion",
] as const;

export type ThemeLayoutKey = (typeof THEME_LAYOUT_KEYS)[number];

export type ProductStagePreset =
  | "velvet-spotlight"
  | "orbit-3d"
  | "lookbook-3-4"
  | "geometric-crisp"
  | "dtc-minimal";

export interface ThemeStageVars {
  bg: string;
  surface: string;
  border: string;
  spotlight: string;
  frameRadius: string;
  frameShadow: string;
  ink: string;
  accent: string;
}

export interface ThemeLayoutPreset {
  layoutKey: ThemeLayoutKey;
  stagePreset: ProductStagePreset;
  isDark: boolean;
  cardAspect: string;
  galleryShape: "portrait" | "square";
  stageVars: ThemeStageVars;
}

const THEME_LAYOUT_ALIASES: Record<string, ThemeLayoutKey> = {
  "cosmos-boutique": "cosmos-boutique",
  cosmos_boutique: "cosmos-boutique",
  cosmos: "cosmos-boutique",
  "vitrine-360": "vitrine-360",
  vitrine_360_showroom: "vitrine-360",
  "vitrine-360-showroom": "vitrine-360",
  vitrine: "vitrine-360",
  "hale-try-on": "hale-try-on",
  hale_editorial_tryon: "hale-try-on",
  "hale-editorial-tryon": "hale-try-on",
  hale: "hale-try-on",
  "solene-3d-ring": "solene-3d-ring",
  solene_3d_ring: "solene-3d-ring",
  "solene-3d-ring-lookbook": "solene-3d-ring",
  solene: "solene-3d-ring",
  "urban-studio": "urban-studio",
  urban_studio_editorial: "urban-studio",
  "urban-studio-editorial": "urban-studio",
  urban_studio: "urban-studio",
  "velvetica-dark": "velvetica-dark",
  velvetica_dark_lookbook: "velvetica-dark",
  "velvetica-dark-lookbook": "velvetica-dark",
  velvetica: "velvetica-dark",
  dropso: "dropso",
  dropso_editorial_dtc: "dropso",
  "dropso-editorial-dtc": "dropso",
  auto_motion: "auto_motion",
  "auto-motion": "auto_motion",
};

export const THEME_LAYOUT_PRESETS: Record<ThemeLayoutKey, ThemeLayoutPreset> = {
  "cosmos-boutique": {
    layoutKey: "cosmos-boutique",
    stagePreset: "geometric-crisp",
    isDark: false,
    cardAspect: "3 / 4",
    galleryShape: "portrait",
    stageVars: {
      bg: "#FAFAFA",
      surface: "#FFFFFF",
      border: "#111315",
      spotlight: "linear-gradient(180deg, rgba(17, 19, 21, 0.03) 0%, rgba(17, 19, 21, 0) 100%)",
      frameRadius: "0.25rem",
      frameShadow: "0 10px 28px -12px rgba(17, 19, 21, 0.14)",
      ink: "#0D0F12",
      accent: "#111315",
    },
  },
  "urban-studio": {
    layoutKey: "urban-studio",
    stagePreset: "geometric-crisp",
    isDark: false,
    cardAspect: "3 / 4",
    galleryShape: "portrait",
    stageVars: {
      bg: "#F5F5F4",
      surface: "#FFFFFF",
      border: "#18181B",
      spotlight: "linear-gradient(135deg, rgba(24, 24, 27, 0.04) 0%, rgba(24, 24, 27, 0) 65%)",
      frameRadius: "0.125rem",
      frameShadow: "0 12px 30px -14px rgba(24, 24, 27, 0.18)",
      ink: "#18181B",
      accent: "#18181B",
    },
  },
  "velvetica-dark": {
    layoutKey: "velvetica-dark",
    stagePreset: "velvet-spotlight",
    isDark: true,
    cardAspect: "3 / 4",
    galleryShape: "portrait",
    stageVars: {
      bg: "#191919",
      surface: "#222222",
      border: "rgba(245, 242, 235, 0.16)",
      spotlight: "radial-gradient(circle at 50% 38%, rgba(200, 169, 110, 0.22) 0%, rgba(25, 25, 25, 0.94) 68%, #191919 100%)",
      frameRadius: "0.5rem",
      frameShadow: "0 26px 60px -18px rgba(0, 0, 0, 0.72)",
      ink: "#F5F2EB",
      accent: "#C8A96E",
    },
  },
  "solene-3d-ring": {
    layoutKey: "solene-3d-ring",
    stagePreset: "orbit-3d",
    isDark: false,
    cardAspect: "1 / 1",
    galleryShape: "square",
    stageVars: {
      bg: "#FCFBF9",
      surface: "#F4F0EA",
      border: "rgba(181, 148, 91, 0.35)",
      spotlight: "radial-gradient(circle at 50% 45%, rgba(255, 255, 255, 0.95) 0%, rgba(244, 240, 234, 0.7) 65%, rgba(226, 217, 203, 0.5) 100%)",
      frameRadius: "1rem",
      frameShadow: "0 22px 48px -18px rgba(84, 66, 39, 0.2)",
      ink: "#1F1B16",
      accent: "#9C7A44",
    },
  },
  "vitrine-360": {
    layoutKey: "vitrine-360",
    stagePreset: "orbit-3d",
    isDark: false,
    cardAspect: "1 / 1",
    galleryShape: "square",
    stageVars: {
      bg: "#F8FAFC",
      surface: "#FFFFFF",
      border: "rgba(15, 23, 42, 0.14)",
      spotlight: "radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.1) 0%, rgba(248, 250, 252, 0.8) 65%, #F1F5F9 100%)",
      frameRadius: "1rem",
      frameShadow: "0 20px 44px -16px rgba(15, 23, 42, 0.14)",
      ink: "#0F172A",
      accent: "#0F172A",
    },
  },
  "hale-try-on": {
    layoutKey: "hale-try-on",
    stagePreset: "lookbook-3-4",
    isDark: false,
    cardAspect: "3 / 4",
    galleryShape: "portrait",
    stageVars: {
      bg: "#FAF8F5",
      surface: "#FFFFFF",
      border: "rgba(28, 25, 23, 0.14)",
      spotlight: "linear-gradient(180deg, rgba(250, 248, 245, 0.3) 0%, rgba(28, 25, 23, 0.04) 100%)",
      frameRadius: "0.75rem",
      frameShadow: "0 16px 36px -16px rgba(28, 25, 23, 0.14)",
      ink: "#1C1917",
      accent: "#292524",
    },
  },
  dropso: {
    layoutKey: "dropso",
    stagePreset: "dtc-minimal",
    isDark: false,
    cardAspect: "1 / 1",
    galleryShape: "square",
    stageVars: {
      bg: "#FFFFFF",
      surface: "#F7F7F8",
      border: "rgba(17, 24, 39, 0.12)",
      spotlight: "radial-gradient(circle at 50% 45%, rgba(255, 255, 255, 0.9) 0%, rgba(243, 244, 246, 0.9) 100%)",
      frameRadius: "1rem",
      frameShadow: "0 14px 32px -14px rgba(17, 24, 39, 0.12)",
      ink: "#111827",
      accent: "#111827",
    },
  },
  auto_motion: {
    layoutKey: "auto_motion",
    stagePreset: "dtc-minimal",
    isDark: false,
    cardAspect: "3 / 4",
    galleryShape: "portrait",
    stageVars: {
      bg: "#FAFAFA",
      surface: "#FFFFFF",
      border: "rgba(17, 19, 21, 0.14)",
      spotlight: "linear-gradient(180deg, rgba(17, 19, 21, 0.02) 0%, rgba(17, 19, 21, 0.05) 100%)",
      frameRadius: "0.75rem",
      frameShadow: "0 14px 32px -14px rgba(17, 19, 21, 0.12)",
      ink: "#111315",
      accent: "#111315",
    },
  },
};

export function resolveThemeLayoutKey(raw?: string | null): ThemeLayoutKey {
  if (!raw) return "cosmos-boutique";
  const normalized = raw.trim().toLowerCase();
  if (!normalized || normalized === "auto-parts" || normalized === "auto_parts") {
    return "cosmos-boutique";
  }
  return THEME_LAYOUT_ALIASES[normalized] ?? "cosmos-boutique";
}

export function resolveStoreThemeLayout(
  url: URL,
  config: StoreConfig,
  opts?: { abTemplate?: string | null; builderTemplateId?: string | null },
): ThemeLayoutPreset {
  const effectiveTemplate = resolveEffectiveTemplate({
    url,
    config,
    abTemplate: opts?.abTemplate,
    builderTemplateId: opts?.builderTemplateId,
  });
  const key = resolveThemeLayoutKey(effectiveTemplate);
  return THEME_LAYOUT_PRESETS[key];
}

export function themeStageStyleString(preset: ThemeLayoutPreset): string {
  const v = preset.stageVars;
  return [
    `--theme-stage-bg: ${v.bg}`,
    `--theme-stage-surface: ${v.surface}`,
    `--theme-stage-border: ${v.border}`,
    `--theme-stage-spotlight: ${v.spotlight}`,
    `--theme-stage-radius: ${v.frameRadius}`,
    `--theme-stage-shadow: ${v.frameShadow}`,
    `--theme-stage-ink: ${v.ink}`,
    `--theme-stage-accent: ${v.accent}`,
    `--theme-stage-aspect: ${preset.cardAspect}`,
  ].join("; ");
}
