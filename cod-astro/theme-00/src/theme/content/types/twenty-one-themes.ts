export type ExpandedThemeId =
  | "accessories-bento"
  | "gifts-atelier"
  | "watches-chronograph"
  | "eyewear-optical"
  | "brume-skincare"
  | "cosmos-footwear"
  | "streetwear-3d-slider"
  | "maison-bento"
  | "nars-single-screen"
  | "muse-salon"
  | "atelier-editorial"
  | "bento-handbag"
  | "form-minimal"
  | "velvetica-luxury"
  | "dropso-street"
  | "soie-bento"
  | "carry-monumental"
  | "perfume-cinematic"
  | "vision-eyewear"
  | "handbag-podium"
  | "footwear-studio"
  | "skincare-chrome"
  | "elan-botanical"
  | "etsy-marketplace";

export interface ExpandedThemeLocaleItem {
  id: ExpandedThemeId;
  title: string;
  subtitle: string;
  ctaLabel: string;
  scarcityBadge: string;
}

export interface ExpandedThemesContent {
  themes: Record<ExpandedThemeId, ExpandedThemeLocaleItem>;
  bundles: {
    title: string;
    inheritLabel: string;
    customLabel: string;
    disabledLabel: string;
  };
  cod: {
    wilayaPlaceholder: string;
    communePlaceholder: string;
    domicileLabel: string;
    stopDeskLabel: string;
    currencyCode: "DZD";
    phonePlaceholder: string;
    invalidPhoneMessage: string;
    submitOrderLabel: string;
    postOrderSummaryTitle: string;
  };
  quickBar: {
    homeLabel: string;
    contactLabel: string;
  };
}
