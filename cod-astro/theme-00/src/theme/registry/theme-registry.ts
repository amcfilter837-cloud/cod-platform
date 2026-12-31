export type ThemeArchetype =
  | "editorial-minimal"
  | "elan-botanical"
  | "etsy-marketplace"
  | "arco-handbags"
  | "linea-furniture"
  | "sole-bento"
  | "maison-bento"
  | "kord-streetwear"
  | "cosmos-algerie"
  | "maison-dor"
  | "perry-ellis"
  | "mytheresa"
  | "pinkish"
  | "farfetch"
  | "childsplay"
  | "click-dz"
  | "nish-gift"
  | "watch-store-16"
  | "cocyta"
  | "niceone"
  | "rail-streetwear"
  | "orbit-sneaker"
  | "domiye-beauty"
  | "domiye-box"
  | "rail-minimal"
  | "cotton-essentials"
  | "aurel-jewelry"
  | "velle-handbags"
  | "nue-cosmetics"
  | "cosmos-boutique"
  | "dropso-dtc"
  | "motion-showcase";

export type HeaderVariant =
  | "centered-minimal"
  | "search-marketplace"
  | "boutique-rule"
  | "dtc-bold"
  | "studio-pure";

export type FooterVariant =
  | "minimal-links"
  | "marketplace-grid"
  | "boutique-light"
  | "dtc-dark"
  | "studio-quiet";

export interface ThemeHeroVideoMeta {
  heroVideoUrl?: string;
  heroVideoPosterUrl?: string;
  heroVideoEnabled?: boolean;
  heroVideoMuted?: boolean;
  heroVideoLoop?: boolean;
}

export interface ThemeRegistryEntry {
  folder: string;
  archetype: ThemeArchetype;
  headerVariant: HeaderVariant;
  footerVariant: FooterVariant;
  heroVideo?: ThemeHeroVideoMeta;
}

const DEFAULT_ENTRY: ThemeRegistryEntry = {
  folder: "theme-00",
  archetype: "editorial-minimal",
  headerVariant: "centered-minimal",
  footerVariant: "minimal-links",
};

export const THEME_REGISTRY: Record<string, ThemeRegistryEntry> = {
  "theme-00": DEFAULT_ENTRY,
  "theme-01": { folder: "theme-01", archetype: "rail-streetwear", headerVariant: "centered-minimal", footerVariant: "minimal-links" },
  "theme-02": { folder: "theme-02", archetype: "click-dz", headerVariant: "boutique-rule", footerVariant: "dtc-dark" },
  "theme-03": { folder: "theme-03", archetype: "domiye-beauty", headerVariant: "studio-pure", footerVariant: "studio-quiet" },
  "theme-04": { folder: "theme-04", archetype: "cosmos-boutique", headerVariant: "boutique-rule", footerVariant: "boutique-light" },
  "theme-05": { folder: "theme-05", archetype: "dropso-dtc", headerVariant: "dtc-bold", footerVariant: "dtc-dark" },
  "theme-06": { folder: "theme-06", archetype: "nish-gift", headerVariant: "boutique-rule", footerVariant: "boutique-light" },
  "theme-07": { folder: "theme-07", archetype: "childsplay", headerVariant: "centered-minimal", footerVariant: "minimal-links" },
  "theme-08": { folder: "theme-08", archetype: "watch-store-16", headerVariant: "boutique-rule", footerVariant: "dtc-dark" },
  "theme-09": { folder: "theme-09", archetype: "cocyta", headerVariant: "studio-pure", footerVariant: "studio-quiet" },
  "theme-10": { folder: "theme-10", archetype: "niceone", headerVariant: "studio-pure", footerVariant: "minimal-links" },
  "theme-11": { folder: "theme-11", archetype: "cosmos-algerie", headerVariant: "boutique-rule", footerVariant: "boutique-light" },
  "theme-12": { folder: "theme-12", archetype: "kord-streetwear", headerVariant: "studio-pure", footerVariant: "studio-quiet" },
  "theme-13": { folder: "theme-13", archetype: "maison-bento", headerVariant: "studio-pure", footerVariant: "studio-quiet" },
  "theme-14": { folder: "theme-14", archetype: "domiye-box", headerVariant: "studio-pure", footerVariant: "studio-quiet" },
  "theme-15": { folder: "theme-15", archetype: "pinkish", headerVariant: "centered-minimal", footerVariant: "boutique-light" },
  "theme-16": { folder: "theme-16", archetype: "perry-ellis", headerVariant: "centered-minimal", footerVariant: "minimal-links" },
  "theme-17": { folder: "theme-17", archetype: "farfetch", headerVariant: "studio-pure", footerVariant: "studio-quiet" },
  "theme-18": { folder: "theme-18", archetype: "rail-minimal", headerVariant: "studio-pure", footerVariant: "studio-quiet" },
  "theme-19": { folder: "theme-19", archetype: "mytheresa", headerVariant: "boutique-rule", footerVariant: "boutique-light" },
  "theme-20": { folder: "theme-20", archetype: "orbit-sneaker", headerVariant: "dtc-bold", footerVariant: "dtc-dark" },
  "theme-21": { folder: "theme-21", archetype: "motion-showcase", headerVariant: "centered-minimal", footerVariant: "boutique-light" },
  "theme-22": { folder: "theme-22", archetype: "linea-furniture", headerVariant: "studio-pure", footerVariant: "studio-quiet" },
  "theme-23": { folder: "theme-23", archetype: "maison-dor", headerVariant: "boutique-rule", footerVariant: "dtc-dark" },
  "theme-24": { folder: "theme-24", archetype: "motion-showcase", headerVariant: "studio-pure", footerVariant: "studio-quiet" },
  "theme-25": { folder: "theme-25", archetype: "motion-showcase", headerVariant: "studio-pure", footerVariant: "studio-quiet" },
  "theme-26": { folder: "theme-26", archetype: "sole-bento", headerVariant: "studio-pure", footerVariant: "studio-quiet" },
  "theme-27": { folder: "theme-27", archetype: "motion-showcase", headerVariant: "studio-pure", footerVariant: "studio-quiet" },
  "theme-28": { folder: "theme-28", archetype: "elan-botanical", headerVariant: "centered-minimal", footerVariant: "boutique-light" },
  "theme-29": { folder: "theme-29", archetype: "etsy-marketplace", headerVariant: "search-marketplace", footerVariant: "marketplace-grid" },
  "theme-30": { folder: "theme-30", archetype: "arco-handbags", headerVariant: "studio-pure", footerVariant: "studio-quiet" },
  "theme-31": { folder: "theme-31", archetype: "cotton-essentials", headerVariant: "studio-pure", footerVariant: "minimal-links" },
  "theme-32": { folder: "theme-32", archetype: "aurel-jewelry", headerVariant: "studio-pure", footerVariant: "studio-quiet" },
  "theme-33": { folder: "theme-33", archetype: "velle-handbags", headerVariant: "studio-pure", footerVariant: "studio-quiet" },
  "theme-34": { folder: "theme-34", archetype: "nue-cosmetics", headerVariant: "centered-minimal", footerVariant: "boutique-light" },
};

export function resolveThemeRegistryEntry(folder?: string | null): ThemeRegistryEntry {
  if (!folder) return DEFAULT_ENTRY;
  return THEME_REGISTRY[folder] ?? DEFAULT_ENTRY;
}
