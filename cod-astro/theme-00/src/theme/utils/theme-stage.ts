import type { StoreConfig } from "@wocart/storefront";
import { resolveEffectiveTemplate } from "@/theme/utils/motion-surface";
import { resolveTwentyOneThemeTemplate } from "@/theme/utils/twenty-one-themes";

export const THEME_LAYOUT_KEYS = [
  "brume-skincare",
  "cosmos-footwear",
  "streetwear-3d-slider",
  "maison-bento",
  "nars-single-screen",
  "muse-salon",
  "atelier-editorial",
  "sole-bento",
  "handbags-pedestal",
  "forme-hoodies",
  "streetwear-3d",
  "nars-atelier",
  "eyewear-one-frame",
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
  | "dtc-minimal"
  | "maison-bento"
  | "nars-atelier"
  | "streetwear-3d"
  | "forme-hoodies"
  | "handbags-pedestal"
  | "eyewear-one-frame"
  | "sole-bento"
  | "atelier-editorial"
  | "muse-salon"
  | "nars-single-screen"
  | "streetwear-3d-slider"
  | "cosmos-footwear"
  | "brume-skincare";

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
  "maison-bento": "maison-bento",
  maison_bento: "maison-bento",
  maison: "maison-bento",
  "nars-atelier": "nars-atelier",
  nars_atelier: "nars-atelier",
  nars: "nars-atelier",
  beauty: "nars-atelier",
  cosmetics: "nars-atelier",
  cosmetics_makeup: "nars-atelier",
  cosmetics_swatch_studio: "nars-atelier",
  cosmetics_swatch_studio_motion: "nars-atelier",
  skincare: "nars-atelier",
  skincare_ritual: "nars-atelier",
  perfume: "nars-atelier",
  perfumes: "nars-atelier",
  perfume_atelier: "nars-atelier",
  perfume_atelier_motion: "nars-atelier",
  beauty_perfumes_salons: "nars-atelier",
  "streetwear-3d": "streetwear-3d",
  streetwear_3d: "streetwear-3d",
  streetwear: "forme-hoodies",
  fashion: "forme-hoodies",
  apparel: "forme-hoodies",
  "casual-streetwear": "forme-hoodies",
  casual_streetwear: "forme-hoodies",
  "forme-hoodies": "forme-hoodies",
  forme_hoodies: "forme-hoodies",
  forme: "forme-hoodies",
  hoodies: "forme-hoodies",
  hoodie: "forme-hoodies",
  "handbags-pedestal": "handbags-pedestal",
  handbags_pedestal: "handbags-pedestal",
  handbags: "handbags-pedestal",
  handbag: "handbags-pedestal",
  "eyewear-one-frame": "eyewear-one-frame",
  eyewear_one_frame: "eyewear-one-frame",
  "one-frame": "eyewear-one-frame",
  "sole-bento": "sole-bento",
  sole_bento: "sole-bento",
  sole: "sole-bento",
  "atelier-editorial": "atelier-editorial",
  atelier_editorial: "atelier-editorial",
  atelier: "atelier-editorial",
  "muse-salon": "muse-salon",
  muse_salon: "muse-salon",
  muse: "muse-salon",
  "nars-single-screen": "nars-single-screen",
  nars_single_screen: "nars-single-screen",
  "streetwear-3d-slider": "streetwear-3d-slider",
  streetwear_3d_slider: "streetwear-3d-slider",
  "cosmos-footwear": "cosmos-footwear",
  cosmos_footwear: "cosmos-footwear",
  "brume-skincare": "brume-skincare",
  brume_skincare: "brume-skincare",
  brume: "brume-skincare",
  "accessories-bento": "maison-bento",
  accessories_bento: "maison-bento",
  "gifts-atelier": "dropso",
  gifts_atelier: "dropso",
  "watches-chronograph": "solene-3d-ring",
  watches_chronograph: "solene-3d-ring",
  "eyewear-optical": "eyewear-one-frame",
  eyewear_optical: "eyewear-one-frame",
  "bento-handbag": "handbags-pedestal",
  bento_handbag: "handbags-pedestal",
  "form-minimal": "forme-hoodies",
  form_minimal: "forme-hoodies",
  "velvetica-luxury": "velvetica-dark",
  velvetica_luxury: "velvetica-dark",
  "dropso-street": "dropso",
  dropso_street: "dropso",
  "soie-bento": "sole-bento",
  "carry-monumental": "handbags-pedestal",
  "perfume-cinematic": "nars-single-screen",
  "vision-eyewear": "eyewear-one-frame",
  "handbag-podium": "handbags-pedestal",
  "footwear-studio": "sole-bento",
  "skincare-chrome": "brume-skincare",
  "elan-botanical": "brume-skincare",
  "etsy-marketplace": "cosmos-boutique",
  "arco-handbags": "handbags-pedestal",
  "cotton-essentials": "maison-bento",
  "aurel-jewelry": "solene-3d-ring",
  "velle-handbags": "handbags-pedestal",
  "nue-cosmetics": "brume-skincare",
  soie_bento: "sole-bento",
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
  "maison-bento": {
    layoutKey: "maison-bento",
    stagePreset: "maison-bento",
    isDark: false,
    cardAspect: "4 / 5",
    galleryShape: "portrait",
    stageVars: {
      bg: "#F6F4EF",
      surface: "#FFFFFF",
      border: "rgba(24, 24, 27, 0.09)",
      spotlight: "radial-gradient(circle at 50% 42%, rgba(255, 255, 255, 0.96) 0%, rgba(244, 241, 234, 0.85) 72%, #EDE9E0 100%)",
      frameRadius: "1.25rem",
      frameShadow: "0 1px 2px rgba(24, 24, 27, 0.04), 0 12px 32px -16px rgba(24, 24, 27, 0.08)",
      ink: "#18181B",
      accent: "#18181B",
    },
  },
  "nars-atelier": {
    layoutKey: "nars-atelier",
    stagePreset: "nars-atelier",
    isDark: false,
    cardAspect: "3 / 4",
    galleryShape: "portrait",
    stageVars: {
      bg: "#FFFFFF",
      surface: "#FAFAFA",
      border: "rgba(10, 10, 10, 0.1)",
      spotlight: "linear-gradient(180deg, #FAFAFA 0%, #FFFFFF 100%)",
      frameRadius: "0.25rem",
      frameShadow: "none",
      ink: "#0A0A0A",
      accent: "#0A0A0A",
    },
  },
  "streetwear-3d": {
    layoutKey: "streetwear-3d",
    stagePreset: "streetwear-3d",
    isDark: true,
    cardAspect: "3 / 4",
    galleryShape: "portrait",
    stageVars: {
      bg: "#090A0D",
      surface: "#12141A",
      border: "rgba(255, 255, 255, 0.14)",
      spotlight: "radial-gradient(circle at 50% 42%, rgba(204, 255, 0, 0.14) 0%, rgba(18, 20, 26, 0.96) 68%, #090A0D 100%)",
      frameRadius: "0.75rem",
      frameShadow: "0 28px 64px -18px rgba(0, 0, 0, 0.85)",
      ink: "#F8FAFC",
      accent: "#CCFF00",
    },
  },
  "forme-hoodies": {
    layoutKey: "forme-hoodies",
    stagePreset: "forme-hoodies",
    isDark: false,
    cardAspect: "3 / 4",
    galleryShape: "portrait",
    stageVars: {
      bg: "#F7F6F3",
      surface: "#FFFFFF",
      border: "rgba(17, 17, 17, 0.12)",
      spotlight: "radial-gradient(circle at 50% 44%, #FFFFFF 0%, #F7F6F3 70%, #ECE9E2 100%)",
      frameRadius: "1.25rem",
      frameShadow: "0 22px 50px -20px rgba(17, 17, 17, 0.14)",
      ink: "#111111",
      accent: "#111111",
    },
  },
  "handbags-pedestal": {
    layoutKey: "handbags-pedestal",
    stagePreset: "handbags-pedestal",
    isDark: false,
    cardAspect: "3 / 4",
    galleryShape: "portrait",
    stageVars: {
      bg: "#F5EFE6",
      surface: "#FFFDF9",
      border: "rgba(31, 26, 23, 0.12)",
      spotlight: "radial-gradient(circle at 50% 44%, #FFFDF9 0%, #F5EFE6 72%, #E6D8C5 100%)",
      frameRadius: "1.25rem",
      frameShadow: "0 22px 50px -20px rgba(31, 26, 23, 0.14)",
      ink: "#1F1A17",
      accent: "#C46D45",
    },
  },
  "eyewear-one-frame": {
    layoutKey: "eyewear-one-frame",
    stagePreset: "eyewear-one-frame",
    isDark: false,
    cardAspect: "4 / 3",
    galleryShape: "square",
    stageVars: {
      bg: "#FFFFFF",
      surface: "#F8F8F7",
      border: "rgba(17, 17, 17, 0.12)",
      spotlight: "radial-gradient(circle at 50% 44%, #FFFFFF 0%, #F8F8F7 72%, #EFEFEF 100%)",
      frameRadius: "0.75rem",
      frameShadow: "0 20px 44px -20px rgba(17, 17, 17, 0.12)",
      ink: "#111111",
      accent: "#111111",
    },
  },
  "sole-bento": {
    layoutKey: "sole-bento",
    stagePreset: "sole-bento",
    isDark: false,
    cardAspect: "4 / 3",
    galleryShape: "square",
    stageVars: {
      bg: "#F2F2F0",
      surface: "#FFFFFF",
      border: "rgba(23, 23, 23, 0.1)",
      spotlight: "radial-gradient(circle at 50% 46%, #FFFFFF 0%, #E5E4DF 78%, #DFDDD7 100%)",
      frameRadius: "1.5rem",
      frameShadow: "0 24px 56px -24px rgba(23, 23, 23, 0.16)",
      ink: "#171717",
      accent: "#171717",
    },
  },
  "atelier-editorial": {
    layoutKey: "atelier-editorial",
    stagePreset: "atelier-editorial",
    isDark: false,
    cardAspect: "3 / 4",
    galleryShape: "portrait",
    stageVars: {
      bg: "#FAF8F5",
      surface: "#FFFFFF",
      border: "rgba(24, 22, 21, 0.12)",
      spotlight: "radial-gradient(circle at 50% 44%, #FFFFFF 0%, #EFECE6 80%, #E8E3DA 100%)",
      frameRadius: "0px",
      frameShadow: "0 20px 44px -24px rgba(24, 22, 21, 0.14)",
      ink: "#181615",
      accent: "#8C6D46",
    },
  },
  "muse-salon": {
    layoutKey: "muse-salon",
    stagePreset: "muse-salon",
    isDark: false,
    cardAspect: "4 / 5",
    galleryShape: "portrait",
    stageVars: {
      bg: "#FAF7F2",
      surface: "#FFFFFF",
      border: "rgba(37, 35, 32, 0.1)",
      spotlight: "radial-gradient(circle at 50% 46%, #FFFFFF 0%, #EDE6DA 82%, #E5DDD0 100%)",
      frameRadius: "1.5rem",
      frameShadow: "0 18px 40px -22px rgba(37, 35, 32, 0.14)",
      ink: "#252320",
      accent: "#5D6652",
    },
  },
  "nars-single-screen": {
    layoutKey: "nars-single-screen",
    stagePreset: "nars-single-screen",
    isDark: false,
    cardAspect: "4 / 5",
    galleryShape: "portrait",
    stageVars: {
      bg: "#FFFFFF",
      surface: "#FFFFFF",
      border: "#E5E5E5",
      spotlight: "#F7F7F7",
      frameRadius: "0px",
      frameShadow: "none",
      ink: "#0A0A0A",
      accent: "#0A0A0A",
    },
  },
  "streetwear-3d-slider": {
    layoutKey: "streetwear-3d-slider",
    stagePreset: "streetwear-3d-slider",
    isDark: true,
    cardAspect: "3 / 4",
    galleryShape: "portrait",
    stageVars: {
      bg: "#0D0D0F",
      surface: "#17171B",
      border: "rgba(244, 242, 238, 0.14)",
      spotlight: "#17171B",
      frameRadius: "24px",
      frameShadow: "none",
      ink: "#F4F2EE",
      accent: "#F4F2EE",
    },
  },
  "cosmos-footwear": {
    layoutKey: "cosmos-footwear",
    stagePreset: "cosmos-footwear",
    isDark: false,
    cardAspect: "4 / 5",
    galleryShape: "portrait",
    stageVars: {
      bg: "#FAF9F6",
      surface: "#FFFFFF",
      border: "rgba(20, 20, 20, 0.12)",
      spotlight: "#F1EFEA",
      frameRadius: "16px",
      frameShadow: "none",
      ink: "#141414",
      accent: "#141414",
    },
  },
  "brume-skincare": {
    layoutKey: "brume-skincare",
    stagePreset: "brume-skincare",
    isDark: false,
    cardAspect: "4 / 5",
    galleryShape: "portrait",
    stageVars: {
      bg: "#F6E7B4",
      surface: "#FFFDF8",
      border: "rgba(47, 30, 24, 0.16)",
      spotlight: "#FBF7EE",
      frameRadius: "24px",
      frameShadow: "none",
      ink: "#2F1E18",
      accent: "#2F1E18",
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
  const mappedTemplate = resolveTwentyOneThemeTemplate(normalized);
  if (mappedTemplate && THEME_LAYOUT_ALIASES[mappedTemplate]) {
    return THEME_LAYOUT_ALIASES[mappedTemplate];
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
  const hasExplicitQueryTheme = Boolean(
    url.searchParams.get("template") ||
      url.searchParams.get("theme") ||
      url.searchParams.get("themeFolder"),
  );
  if (key === "cosmos-boutique" && !hasExplicitQueryTheme) {
    const cfg = config as StoreConfig & { storeSector?: string };
    const nicheCandidate = url.searchParams.get("niche") ?? cfg.storeSector;
    const nicheLayoutKey = nicheCandidate ? resolveThemeLayoutKey(nicheCandidate) : null;
    if (nicheLayoutKey === "nars-atelier" || nicheLayoutKey === "streetwear-3d" || nicheLayoutKey === "streetwear-3d-slider" || nicheLayoutKey === "cosmos-footwear" || nicheLayoutKey === "brume-skincare" || nicheLayoutKey === "forme-hoodies" || nicheLayoutKey === "handbags-pedestal" || nicheLayoutKey === "eyewear-one-frame" || nicheLayoutKey === "sole-bento" || nicheLayoutKey === "atelier-editorial" || nicheLayoutKey === "muse-salon" || nicheLayoutKey === "nars-single-screen") {
      return THEME_LAYOUT_PRESETS[nicheLayoutKey];
    }
  }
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
