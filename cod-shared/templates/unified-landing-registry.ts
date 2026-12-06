import { LANDING_TEMPLATES } from "../landing-pages/builder";
import { ECOMMERCE_TEMPLATES_50 } from "./catalog-50";
import { NICHE_LANDING_THEMES_6 } from "./niche-landing-themes-6";
import { SECTORS_16 } from "./sectors-16";
import {
  FRAMER_MOTION_BADGE,
  type MotionBadgeLabel,
  type MotionShowcaseComponentName,
} from "./showcase-resolver";

export type UnifiedLandingTemplateSource = "studio" | "niche" | "sector" | "catalog50";

export interface UnifiedLandingTemplateEntry {
  id: string;
  source: UnifiedLandingTemplateSource;
  niche: string;
  name: { ar: string; fr: string; en: string };
  motionEnabled: true;
  motionComponent: MotionShowcaseComponentName;
  motionBadge: MotionBadgeLabel;
}

const studioEntries: UnifiedLandingTemplateEntry[] = LANDING_TEMPLATES.map((t) => ({
  id: t.id,
  source: "studio",
  niche: t.sector ?? "general",
  name: { ar: t.nameAr, fr: t.nameFr, en: t.nameEn },
  motionEnabled: true,
  motionComponent: t.motionComponent,
  motionBadge: FRAMER_MOTION_BADGE,
}));

const nicheEntries: UnifiedLandingTemplateEntry[] = NICHE_LANDING_THEMES_6.map((t) => ({
  id: `niche:${t.id}`,
  source: "niche",
  niche: t.id,
  name: { ar: t.nameAr, fr: t.nameFr, en: t.nameEn },
  motionEnabled: true,
  motionComponent: t.motionComponent,
  motionBadge: FRAMER_MOTION_BADGE,
}));

const sectorEntries: UnifiedLandingTemplateEntry[] = SECTORS_16.map((s) => ({
  id: `sector:${s.key}`,
  source: "sector",
  niche: s.key,
  name: { ar: s.nameAr, fr: s.nameFr, en: s.nameEn },
  motionEnabled: true,
  motionComponent: s.motionComponent,
  motionBadge: FRAMER_MOTION_BADGE,
}));

const catalog50Entries: UnifiedLandingTemplateEntry[] = ECOMMERCE_TEMPLATES_50.map((t) => ({
  id: `catalog50:${t.id}`,
  source: "catalog50",
  niche: t.category,
  name: { ar: t.nameAr, fr: t.nameFr, en: t.nameFr },
  motionEnabled: true,
  motionComponent: t.motionComponent,
  motionBadge: FRAMER_MOTION_BADGE,
}));

export const UNIFIED_LANDING_TEMPLATES: readonly UnifiedLandingTemplateEntry[] = [
  ...studioEntries,
  ...nicheEntries,
  ...sectorEntries,
  ...catalog50Entries,
];

export const UNIFIED_LANDING_TEMPLATE_REGISTRY: Record<string, UnifiedLandingTemplateEntry> =
  Object.fromEntries(UNIFIED_LANDING_TEMPLATES.map((entry) => [entry.id, entry]));

export function getUnifiedLandingTemplateById(id: string): UnifiedLandingTemplateEntry | undefined {
  return (
    UNIFIED_LANDING_TEMPLATE_REGISTRY[id] ??
    UNIFIED_LANDING_TEMPLATE_REGISTRY[`niche:${id}`] ??
    UNIFIED_LANDING_TEMPLATE_REGISTRY[`sector:${id}`] ??
    UNIFIED_LANDING_TEMPLATE_REGISTRY[`catalog50:${id}`]
  );
}
