import {
  STOREFRONT_THEMES,
  STOREFRONT_THEME_REGISTRY,
  type StorefrontThemeId,
} from "../themes/registry";
import {
  NICHE_DESIGN_PRESETS,
  NICHE_OPTION_SCHEMAS,
  NICHE_PRESET_KEYS,
  type NicheOptionSchema,
  type NichePresetKey,
} from "./niche-presets";
import {
  FRAMER_MOTION_BADGE,
  type MotionBadgeLabel,
  type MotionShowcaseComponentName,
} from "./showcase-resolver";
import {
  STOREFRONT_TEMPLATES,
  STOREFRONT_TEMPLATE_REGISTRY,
  type ProductImageStagePreset,
  type StorefrontTemplateKey,
} from "./solene-3d-ring";

export type BrumeSkincareProductSlot =
  | "face-serum"
  | "face-cream"
  | "cleanser"
  | "face-moisturizer"
  | "facial-oil"
  | "body-lotion";

export interface BrumeSkincareConfig {
  id: "brume-skincare";
  name: string;
  tier: "modern";
  layout: "editorial-skincare-showcase";
  features: {
    announcementBarAndCompactHeader: boolean;
    sixSkincareSlots: BrumeSkincareProductSlot[];
    atmosphericPerProductPalette: boolean;
    translucentBackdropTypography: boolean;
    ingredientPillsVolumeAndPrice: boolean;
    bottomThumbnailsWithPlayPause: boolean;
    touchMouseAndKeyboardNav: boolean;
    slideOutCartDrawerWithFreeDeliveryBar: boolean;
    explicitDemoCheckoutDisclosure: boolean;
    editorialSectionsBelowFold: Array<
      | "philosophy"
      | "ingredient-standards"
      | "routine-recommendations"
      | "featured-collections"
      | "product-info"
    >;
    dataDrivenStructuredCatalog: true;
    quantityBundles: "inherit" | "custom" | "disabled";
    scarcityIndicator: boolean;
    cod69Wilayas: true;
    shippingModes: Array<"domicile" | "stop-desk">;
    currency: "DZD";
    priceDirection: "ltr";
    floatingQuickBarBottomLeft: true;
  };
}

export const BRUME_SKINCARE_TEMPLATE: BrumeSkincareConfig = {
  id: "brume-skincare",
  name: "BRUME Skincare",
  tier: "modern",
  layout: "editorial-skincare-showcase",
  features: {
    announcementBarAndCompactHeader: true,
    sixSkincareSlots: [
      "face-serum",
      "face-cream",
      "cleanser",
      "face-moisturizer",
      "facial-oil",
      "body-lotion",
    ],
    atmosphericPerProductPalette: true,
    translucentBackdropTypography: true,
    ingredientPillsVolumeAndPrice: true,
    bottomThumbnailsWithPlayPause: true,
    touchMouseAndKeyboardNav: true,
    slideOutCartDrawerWithFreeDeliveryBar: true,
    explicitDemoCheckoutDisclosure: true,
    editorialSectionsBelowFold: [
      "philosophy",
      "ingredient-standards",
      "routine-recommendations",
      "featured-collections",
      "product-info",
    ],
    dataDrivenStructuredCatalog: true,
    quantityBundles: "inherit",
    scarcityIndicator: true,
    cod69Wilayas: true,
    shippingModes: ["domicile", "stop-desk"],
    currency: "DZD",
    priceDirection: "ltr",
    floatingQuickBarBottomLeft: true,
  },
};

export type CosmosFootwearNavKey =
  | "men"
  | "women"
  | "kids"
  | "sneakers"
  | "boots"
  | "classic-shoes"
  | "sandals"
  | "new-arrivals"
  | "sale";

export interface CosmosFootwearConfig {
  id: "cosmos-footwear";
  name: string;
  tier: "modern";
  layout: "footwear-editorial-storefront";
  features: {
    announcementBar: boolean;
    megaMenuCategories: CosmosFootwearNavKey[];
    heroAndFeaturedCollections: boolean;
    newArrivalsBestSellersDiscounted: boolean;
    productDetailsGalleryAndStock: boolean;
    searchFilterSortAndFavorites: boolean;
    liveStoreCustomizationAndPreview: boolean;
    usesExistingPlatformModelsAndOrders: true;
    noHardcodedDemoProducts: true;
    quantityBundles: "inherit" | "custom" | "disabled";
    scarcityIndicator: boolean;
    cod69Wilayas: true;
    shippingModes: Array<"domicile" | "stop-desk">;
    currency: "DZD";
    priceDirection: "ltr";
    floatingQuickBarBottomLeft: true;
  };
}

export const COSMOS_FOOTWEAR_TEMPLATE: CosmosFootwearConfig = {
  id: "cosmos-footwear",
  name: "COSMOS — Premium Footwear",
  tier: "modern",
  layout: "footwear-editorial-storefront",
  features: {
    announcementBar: true,
    megaMenuCategories: [
      "men",
      "women",
      "kids",
      "sneakers",
      "boots",
      "classic-shoes",
      "sandals",
      "new-arrivals",
      "sale",
    ],
    heroAndFeaturedCollections: true,
    newArrivalsBestSellersDiscounted: true,
    productDetailsGalleryAndStock: true,
    searchFilterSortAndFavorites: true,
    liveStoreCustomizationAndPreview: true,
    usesExistingPlatformModelsAndOrders: true,
    noHardcodedDemoProducts: true,
    quantityBundles: "inherit",
    scarcityIndicator: true,
    cod69Wilayas: true,
    shippingModes: ["domicile", "stop-desk"],
    currency: "DZD",
    priceDirection: "ltr",
    floatingQuickBarBottomLeft: true,
  },
};

export type StreetwearHoodieColorway =
  | "OBSIDIAN"
  | "BONE"
  | "STONE"
  | "FOREST"
  | "SAND"
  | "CRIMSON";

export interface Streetwear3dSliderConfig {
  id: "streetwear-3d-slider";
  name: string;
  tier: "modern";
  layout: "single-screen-3d-slider";
  features: {
    singleViewportDesktop: true;
    noAutoSlideshow: true;
    infinite3dHorizontalSlider: boolean;
    colorways: StreetwearHoodieColorway[];
    dragSwipeAndKeyboardNav: boolean;
    springPhysicsAndParallax: boolean;
    dynamicColorwayBackground: boolean;
    sizeAndColorSelection: boolean;
    addToBagAndSlideOutCart: boolean;
    quantityBundles: "inherit" | "custom" | "disabled";
    scarcityIndicator: boolean;
    cod69Wilayas: true;
    shippingModes: Array<"domicile" | "stop-desk">;
    currency: "DZD";
    priceDirection: "ltr";
    floatingQuickBarBottomLeft: true;
  };
}

export const STREETWEAR_3D_SLIDER_TEMPLATE: Streetwear3dSliderConfig = {
  id: "streetwear-3d-slider",
  name: "Streetwear 3D Slider",
  tier: "modern",
  layout: "single-screen-3d-slider",
  features: {
    singleViewportDesktop: true,
    noAutoSlideshow: true,
    infinite3dHorizontalSlider: true,
    colorways: ["OBSIDIAN", "BONE", "STONE", "FOREST", "SAND", "CRIMSON"],
    dragSwipeAndKeyboardNav: true,
    springPhysicsAndParallax: true,
    dynamicColorwayBackground: true,
    sizeAndColorSelection: true,
    addToBagAndSlideOutCart: true,
    quantityBundles: "inherit",
    scarcityIndicator: true,
    cod69Wilayas: true,
    shippingModes: ["domicile", "stop-desk"],
    currency: "DZD",
    priceDirection: "ltr",
    floatingQuickBarBottomLeft: true,
  },
};

export interface MaisonBentoConfig {
  id: "maison-bento";
  name: string;
  tier: "modern";
  layout: "bento-ghost-mannequin";
  features: {
    smartSearch: boolean;
    categoryNavigation: boolean;
    instantFilters: boolean;
    ghostMannequinViewer: boolean;
    viewerAngles: Array<"front" | "back" | "side" | "on-model" | "detail">;
    colorAndSizeSelection: boolean;
    reviewsAndFitFeedback: boolean;
    favoritesAndCart: boolean;
    instantStateSyncNoReload: true;
    quantityBundles: "inherit" | "custom" | "disabled";
    scarcityIndicator: boolean;
    cod69Wilayas: true;
    shippingModes: Array<"domicile" | "stop-desk">;
    currency: "DZD";
    priceDirection: "ltr";
    floatingQuickBarBottomLeft: true;
  };
}

export const MAISON_BENTO_TEMPLATE: MaisonBentoConfig = {
  id: "maison-bento",
  name: "MAISON Bento",
  tier: "modern",
  layout: "bento-ghost-mannequin",
  features: {
    smartSearch: true,
    categoryNavigation: true,
    instantFilters: true,
    ghostMannequinViewer: true,
    viewerAngles: ["front", "back", "side", "on-model", "detail"],
    colorAndSizeSelection: true,
    reviewsAndFitFeedback: true,
    favoritesAndCart: true,
    instantStateSyncNoReload: true,
    quantityBundles: "inherit",
    scarcityIndicator: true,
    cod69Wilayas: true,
    shippingModes: ["domicile", "stop-desk"],
    currency: "DZD",
    priceDirection: "ltr",
    floatingQuickBarBottomLeft: true,
  },
};

export interface NarsSingleScreenConfig {
  id: "nars-single-screen";
  name: string;
  tier: "modern";
  layout: "single-screen-pure-desire";
  features: {
    singleFullscreenViewport: true;
    noDesktopVerticalClutter: true;
    fourItemHorizontalGallery: boolean;
    shadeSwatches: boolean;
    singlePrimaryBlackCta: boolean;
    slideOverDrawers: Array<"details" | "cart" | "checkout">;
    iosSpringTransitions: boolean;
    explicitDemoCheckoutLabel: boolean;
    quantityBundles: "inherit" | "custom" | "disabled";
    scarcityIndicator: boolean;
    cod69Wilayas: true;
    shippingModes: Array<"domicile" | "stop-desk">;
    currency: "DZD";
    priceDirection: "ltr";
    floatingQuickBarBottomLeft: true;
  };
}

export const NARS_SINGLE_SCREEN_TEMPLATE: NarsSingleScreenConfig = {
  id: "nars-single-screen",
  name: "NARS Single Screen",
  tier: "modern",
  layout: "single-screen-pure-desire",
  features: {
    singleFullscreenViewport: true,
    noDesktopVerticalClutter: true,
    fourItemHorizontalGallery: true,
    shadeSwatches: true,
    singlePrimaryBlackCta: true,
    slideOverDrawers: ["details", "cart", "checkout"],
    iosSpringTransitions: true,
    explicitDemoCheckoutLabel: true,
    quantityBundles: "inherit",
    scarcityIndicator: true,
    cod69Wilayas: true,
    shippingModes: ["domicile", "stop-desk"],
    currency: "DZD",
    priceDirection: "ltr",
    floatingQuickBarBottomLeft: true,
  },
};

export interface MuseSalonConfig {
  id: "muse-salon";
  name: string;
  tier: "modern";
  layout: "single-screen-three-column-bento";
  features: {
    verticalCategoryNav: boolean;
    categories: Array<
      | "hair"
      | "manicure"
      | "pedicure"
      | "makeup"
      | "brows"
      | "lashes"
      | "skincare"
      | "specialists"
      | "portfolio"
      | "reviews"
      | "contacts"
    >;
    instantTabSwitchNoReload: true;
    specialistSelector: boolean;
    serviceDurationAndPrice: boolean;
    interactiveVisualGallery: boolean;
    springTransitions: boolean;
    quantityBundles: "inherit" | "custom" | "disabled";
    scarcityIndicator: boolean;
    cod69Wilayas: true;
    shippingModes: Array<"domicile" | "stop-desk">;
    currency: "DZD";
    priceDirection: "ltr";
    floatingQuickBarBottomLeft: true;
  };
}

export const MUSE_SALON_TEMPLATE: MuseSalonConfig = {
  id: "muse-salon",
  name: "Muse Salon",
  tier: "modern",
  layout: "single-screen-three-column-bento",
  features: {
    verticalCategoryNav: true,
    categories: [
      "hair",
      "manicure",
      "pedicure",
      "makeup",
      "brows",
      "lashes",
      "skincare",
      "specialists",
      "portfolio",
      "reviews",
      "contacts",
    ],
    instantTabSwitchNoReload: true,
    specialistSelector: true,
    serviceDurationAndPrice: true,
    interactiveVisualGallery: true,
    springTransitions: true,
    quantityBundles: "inherit",
    scarcityIndicator: true,
    cod69Wilayas: true,
    shippingModes: ["domicile", "stop-desk"],
    currency: "DZD",
    priceDirection: "ltr",
    floatingQuickBarBottomLeft: true,
  },
};

export interface AtelierEditorialConfig {
  id: "atelier-editorial";
  name: string;
  tier: "modern";
  layout: "single-screen-editorial";
  features: {
    editorialAndCollectionModes: boolean;
    noBentoCards: true;
    interactiveAngles: boolean;
    craftsmanshipAndInteriorViews: boolean;
    fashionModelView: boolean;
    collectionSearchAndFilter: boolean;
    persistentFavorites: boolean;
    quantityBundles: "inherit" | "custom" | "disabled";
    scarcityIndicator: boolean;
    cod69Wilayas: true;
    shippingModes: Array<"domicile" | "stop-desk">;
    currency: "DZD";
    priceDirection: "ltr";
    floatingQuickBarBottomLeft: true;
  };
}

export const ATELIER_EDITORIAL_TEMPLATE: AtelierEditorialConfig = {
  id: "atelier-editorial",
  name: "Atelier Editorial",
  tier: "modern",
  layout: "single-screen-editorial",
  features: {
    editorialAndCollectionModes: true,
    noBentoCards: true,
    interactiveAngles: true,
    craftsmanshipAndInteriorViews: true,
    fashionModelView: true,
    collectionSearchAndFilter: true,
    persistentFavorites: true,
    quantityBundles: "inherit",
    scarcityIndicator: true,
    cod69Wilayas: true,
    shippingModes: ["domicile", "stop-desk"],
    currency: "DZD",
    priceDirection: "ltr",
    floatingQuickBarBottomLeft: true,
  },
};

export interface SoleBentoConfig {
  id: "sole-bento";
  name: string;
  tier: "modern";
  layout: "single-screen-bento";
  features: {
    interactiveAngles: boolean;
    macroDetails: boolean;
    fullscreenViewer: boolean;
    bottomCarousel: boolean;
    expandableSpecs: boolean;
    reviewsDrawer: boolean;
    persistentFavorites: boolean;
    quantityBundles: "inherit" | "custom" | "disabled";
    scarcityIndicator: boolean;
    cod69Wilayas: true;
    shippingModes: Array<"domicile" | "stop-desk">;
    currency: "DZD";
    priceDirection: "ltr";
    floatingQuickBarBottomLeft: true;
  };
}

export const SOLE_BENTO_TEMPLATE: SoleBentoConfig = {
  id: "sole-bento",
  name: "Sole Bento",
  tier: "modern",
  layout: "single-screen-bento",
  features: {
    interactiveAngles: true,
    macroDetails: true,
    fullscreenViewer: true,
    bottomCarousel: true,
    expandableSpecs: true,
    reviewsDrawer: true,
    persistentFavorites: true,
    quantityBundles: "inherit",
    scarcityIndicator: true,
    cod69Wilayas: true,
    shippingModes: ["domicile", "stop-desk"],
    currency: "DZD",
    priceDirection: "ltr",
    floatingQuickBarBottomLeft: true,
  },
};

export const NICHE_RECOMMENDED_TEMPLATES: Record<NichePresetKey, readonly StorefrontTemplateKey[]> = {
  apparel: ["cosmos_footwear", "streetwear_3d_slider", "maison_bento", "atelier_editorial", "sole_bento", "forme_hoodies", "streetwear_3d", "hale_editorial_tryon", "urban_studio_editorial", "velvetica_dark_lookbook", "auto_motion"],
  "traditional-wear": ["hale_editorial_tryon", "velvetica_dark_lookbook", "auto_motion"],
  perfume: ["nars_single_screen", "nars_atelier", "solene_3d_ring", "vitrine_360_showroom", "auto_motion"],
  electronics: ["dropso_editorial_dtc", "vitrine_360_showroom", "auto_motion"],
  "home-appliances": ["dropso_editorial_dtc", "vitrine_360_showroom", "auto_motion"],
  gaming: ["urban_studio_editorial", "dropso_editorial_dtc", "auto_motion"],
  "home-decor": ["vitrine_360_showroom", "auto_motion", "cosmos_boutique"],
  fitness: ["urban_studio_editorial", "dropso_editorial_dtc", "auto_motion"],
  wellness: ["brume_skincare", "muse_salon", "dropso_editorial_dtc", "auto_motion", "cosmos_boutique"],
  cosmetics: ["brume_skincare", "nars_single_screen", "muse_salon", "nars_atelier", "dropso_editorial_dtc", "auto_motion"],
  watches: ["solene_3d_ring", "vitrine_360_showroom", "auto_motion"],
  eyewear: ["eyewear_one_frame", "solene_3d_ring", "vitrine_360_showroom", "auto_motion"],
  kids: ["auto_motion", "cosmos_boutique"],
  food: ["dropso_editorial_dtc", "auto_motion"],
  footwear: ["cosmos_footwear", "sole_bento", "streetwear_3d_slider", "streetwear_3d", "urban_studio_editorial", "auto_motion", "cosmos_boutique"],
  accessories: ["maison_bento", "atelier_editorial", "handbags_pedestal", "solene_3d_ring", "vitrine_360_showroom", "auto_motion"],
  general: ["sole_bento", "auto_motion", "cosmos_boutique"],
  trousseau: ["velvetica_dark_lookbook", "hale_editorial_tryon", "auto_motion"],
  bridal: ["hale_editorial_tryon", "solene_3d_ring", "auto_motion"],
  gifts: ["dropso_editorial_dtc", "auto_motion"],
  skincare: ["brume_skincare", "nars_single_screen", "muse_salon", "nars_atelier", "dropso_editorial_dtc", "auto_motion"],
  nails: ["nars_single_screen", "muse_salon", "nars_atelier", "dropso_editorial_dtc", "auto_motion"],
  "maison-bento": ["maison_bento", "hale_editorial_tryon", "auto_motion"],
  "nars-atelier": ["nars_atelier", "dropso_editorial_dtc", "auto_motion"],
  "streetwear-3d": ["streetwear_3d_slider", "streetwear_3d", "maison_bento", "urban_studio_editorial", "auto_motion"],
  "forme-hoodies": ["forme_hoodies", "streetwear_3d_slider", "streetwear_3d", "maison_bento", "auto_motion"],
  "handbags-pedestal": ["handbags_pedestal", "solene_3d_ring", "maison_bento", "auto_motion"],
  "eyewear-one-frame": ["eyewear_one_frame", "solene_3d_ring", "vitrine_360_showroom", "auto_motion"],
  "sole-bento": ["sole_bento", "streetwear_3d", "maison_bento", "auto_motion"],
  "atelier-editorial": ["atelier_editorial", "handbags_pedestal", "solene_3d_ring", "auto_motion"],
  "muse-salon": ["muse_salon", "nars_atelier", "dropso_editorial_dtc", "auto_motion"],
  "nars-single-screen": ["nars_single_screen", "nars_atelier", "dropso_editorial_dtc", "auto_motion"],
  "streetwear-3d-slider": ["streetwear_3d_slider", "forme_hoodies", "streetwear_3d", "maison_bento", "auto_motion"],
  "cosmos-footwear": ["cosmos_footwear", "sole_bento", "urban_studio_editorial", "auto_motion"],
  "brume-skincare": ["brume_skincare", "nars_single_screen", "muse_salon", "nars_atelier", "auto_motion"],
};

export const TEMPLATE_LINKED_NICHES: Record<StorefrontTemplateKey, readonly NichePresetKey[]> = {
  cosmos_boutique: ["general", "home-decor", "kids", "footwear"],
  auto_motion: ["general", "apparel", "perfume", "electronics", "fitness"],
  hale_editorial_tryon: ["apparel", "traditional-wear", "bridal", "trousseau"],
  vitrine_360_showroom: ["watches", "eyewear", "perfume", "home-decor", "electronics"],
  solene_3d_ring: ["watches", "eyewear", "accessories", "perfume", "bridal"],
  urban_studio_editorial: ["apparel", "footwear", "gaming", "fitness", "streetwear-3d"],
  velvetica_dark_lookbook: ["apparel", "traditional-wear", "trousseau"],
  dropso_editorial_dtc: ["electronics", "home-appliances", "fitness", "wellness", "gifts", "food"],
  maison_bento: ["maison-bento", "apparel", "accessories", "streetwear-3d"],
  nars_atelier: ["nars-atelier", "cosmetics", "skincare", "nails", "perfume"],
  streetwear_3d_slider: ["streetwear-3d-slider", "apparel", "forme-hoodies", "streetwear-3d"],
  cosmos_footwear: ["cosmos-footwear", "footwear", "apparel", "general"],
  brume_skincare: ["brume-skincare", "skincare", "cosmetics", "wellness"],
  streetwear_3d: ["streetwear-3d", "apparel", "footwear"],
  forme_hoodies: ["forme-hoodies", "apparel", "streetwear-3d"],
  handbags_pedestal: ["handbags-pedestal", "accessories", "apparel"],
  eyewear_one_frame: ["eyewear-one-frame", "eyewear", "accessories", "apparel"],
  sole_bento: ["sole-bento", "footwear", "apparel", "general"],
  atelier_editorial: ["atelier-editorial", "accessories", "handbags-pedestal", "apparel"],
  muse_salon: ["muse-salon", "cosmetics", "skincare", "nails", "wellness"],
  nars_single_screen: ["nars-single-screen", "cosmetics", "skincare", "perfume", "nails"],
};

export const TEMPLATE_SWATCHES: Record<StorefrontTemplateKey, readonly string[]> = {
  cosmos_boutique: ["#FAFAFA", "#FFFFFF", "#111315", "#6366F1"],
  auto_motion: ["#FAFAFA", "#FFFFFF", "#111315", "#10B981"],
  hale_editorial_tryon: ["#FAF8F5", "#FFFFFF", "#1C1917", "#D97706"],
  vitrine_360_showroom: ["#F8FAFC", "#FFFFFF", "#0F172A", "#38BDF8"],
  solene_3d_ring: ["#FCFBF9", "#F4F0EA", "#1F1B16", "#9C7A44"],
  urban_studio_editorial: ["#F5F5F4", "#FFFFFF", "#18181B", "#111111"],
  velvetica_dark_lookbook: ["#191919", "#242424", "#F5F2EB", "#C8A96E"],
  dropso_editorial_dtc: ["#FFFFFF", "#F7F7F8", "#111827", "#FCE7F3"],
  maison_bento: ["#F6F4EF", "#FFFFFF", "#18181B", "#EDE9E0"],
  nars_atelier: ["#FFFFFF", "#FAFAFA", "#0A0A0A", "#E5E5E5"],
  streetwear_3d_slider: ["#0D0D0F", "#F4F2EE", "#A8A29E", "#24382B", "#C6B6A0", "#8B1E24"],
  cosmos_footwear: ["#FAF9F6", "#FFFFFF", "#141414", "#B45309"],
  brume_skincare: ["#F6E7B4", "#DCEAF5", "#FBF7EE", "#F3D3C4", "#D8DEC9", "#3B241B"],
  streetwear_3d: ["#090A0D", "#12141A", "#F8FAFC", "#CCFF00"],
  forme_hoodies: ["#111111", "#F7F6F3", "#A8A29E", "#2E4233", "#C2B29F", "#8B1E24"],
  handbags_pedestal: ["#F5EFE6", "#FFFDF9", "#C46D45", "#1F1A17", "#E6D8C5", "#8C4A2B"],
  eyewear_one_frame: ["#FFFFFF", "#F8F8F7", "#111111", "#3F3F46", "#D4D4D8", "#09090B"],
  sole_bento: ["#F2F2F0", "#FFFFFF", "#E5E4DF", "#171717"],
  atelier_editorial: ["#FAF8F5", "#FFFFFF", "#EFECE6", "#181615", "#8C6D46"],
  muse_salon: ["#FAF7F2", "#FFFFFF", "#EDE6DA", "#5D6652", "#252320"],
  nars_single_screen: ["#FFFFFF", "#F7F7F7", "#0A0A0A", "#E5E5E5"],
};

export const BASE_THEME_LINKED_NICHES: Record<StorefrontThemeId, readonly NichePresetKey[]> = {
  "theme-00": ["cosmos-footwear", "general", "home-decor", "gifts"],
  "theme-01": ["apparel", "footwear", "traditional-wear", "cosmos-footwear", "streetwear-3d-slider", "streetwear-3d", "forme-hoodies", "handbags-pedestal", "eyewear-one-frame", "sole-bento", "atelier-editorial"],
  "theme-02": ["electronics", "home-appliances", "gaming"],
  "theme-03": ["cosmetics", "skincare", "perfume", "wellness", "nails", "brume-skincare", "muse-salon", "nars-single-screen"],
  "theme-04": ["general", "electronics", "home-appliances", "fitness"],
  "theme-05": ["gifts", "fitness", "wellness", "food"],
};

export const BASE_THEME_PALETTES: Record<StorefrontThemeId, readonly string[]> = {
  "theme-00": ["#FFFFFF", "#F9FAFB", "#111827", "#4B5563"],
  "theme-01": ["#FAF8F5", "#FEF3C7", "#111827", "#96742E"],
  "theme-02": ["#F8FAFC", "#F1F5F9", "#0F172A", "#0284C7"],
  "theme-03": ["#FFF1F2", "#FFFFFF", "#1F2937", "#F43F5E"],
  "theme-04": ["#F4F4F5", "#FFFFFF", "#18181B", "#EA580C"],
  "theme-05": ["#FFFFFF", "#FEF2F2", "#111827", "#DC2626"],
};

export const BASE_THEME_STAGE_PRESET: Record<StorefrontThemeId, ProductImageStagePreset> = {
  "theme-00": "geometric-crisp",
  "theme-01": "lookbook-3-4",
  "theme-02": "dtc-minimal",
  "theme-03": "nars-atelier",
  "theme-04": "geometric-crisp",
  "theme-05": "dtc-minimal",
};

export const NICHE_PRESET_LABELS: Record<NichePresetKey, { ar: string; fr: string; en: string }> = {
  apparel: { ar: "ملابس وأزياء", fr: "Mode & Vêtements", en: "Apparel & Fashion" },
  "traditional-wear": { ar: "لباس تقليدي وقفطان", fr: "Tenues Traditionnelles", en: "Traditional Wear & Caftans" },
  perfume: { ar: "دار العطور الفاخرة", fr: "Haute Parfumerie", en: "Haute Parfumerie" },
  electronics: { ar: "إلكترونيات وتقنية", fr: "Électronique & Tech", en: "Electronics & Tech" },
  "home-appliances": { ar: "أجهزة كهرومنزلية", fr: "Électroménager", en: "Home Appliances" },
  gaming: { ar: "ألعاب وتجهيزات الغيمنغ", fr: "Gaming & Esports", en: "Gaming & Esports" },
  "home-decor": { ar: "أثاث وديكور منزلي", fr: "Maison & Décoration", en: "Home & Decor" },
  fitness: { ar: "المكملات والرياضة", fr: "Fitness & Nutrition", en: "Fitness & Nutrition" },
  wellness: { ar: "العافية والزيوت العطرية", fr: "Bien-être & Aromathérapie", en: "Wellness & Aromatherapy" },
  cosmetics: { ar: "مكياج وتجميل", fr: "Cosmétiques & Maquillage", en: "Cosmetics & Makeup" },
  watches: { ar: "ساعات فاخرة", fr: "Montres de Luxe", en: "Luxury Watches" },
  eyewear: { ar: "نظارات وبصريات", fr: "Lunettes & Optique", en: "Eyewear & Optics" },
  kids: { ar: "أطفال ومواليد", fr: "Enfants & Bébés", en: "Kids & Baby" },
  food: { ar: "مأكولات ومقاهي", fr: "Gastronomie & Café", en: "Food & Gourmet" },
  footwear: { ar: "أحذية وسنيكرز", fr: "Chaussures & Sneakers", en: "Footwear & Sneakers" },
  accessories: { ar: "إكسسوارات وحقائب", fr: "Accessoires & Sacs", en: "Accessories & Bags" },
  general: { ar: "متجر عام", fr: "Boutique Générale", en: "General Store" },
  trousseau: { ar: "جهاز العروس واللانجري", fr: "Trousseau & Lingerie", en: "Bridal Trousseau" },
  bridal: { ar: "فساتين الأعراس", fr: "Robes de Mariée", en: "Bridal & Wedding" },
  gifts: { ar: "صناديق الهدايا", fr: "Coffrets Cadeaux", en: "Gift Boxes" },
  skincare: { ar: "العناية بالبشرة", fr: "Soins de la Peau", en: "Skincare & Serums" },
  nails: { ar: "الأظافر المركبة", fr: "Faux Ongles", en: "Press-On Nails" },
  "maison-bento": { ar: "ميزون بينتو التحريري", fr: "Maison Bento Éditorial", en: "Maison Bento Editorial" },
  "nars-atelier": { ar: "أتيليه نارس للجمال", fr: "Nars Atelier Beauté", en: "Nars Atelier Beauty" },
  "streetwear-3d": { ar: "ستريت وير 3D", fr: "Streetwear 3D", en: "Streetwear 3D" },
  "forme-hoodies": { ar: "فورم هوديز", fr: "Forme Hoodies", en: "Forme Hoodies" },
  "handbags-pedestal": { ar: "منصة الحقائب الفاخرة", fr: "Sacs sur Piédestal", en: "Handbags Pedestal" },
  "eyewear-one-frame": { ar: "نظارات ون فريم", fr: "Eyewear One Frame", en: "Eyewear One Frame" },
  "sole-bento": { ar: "سول بينتو", fr: "Sole Bento", en: "Sole Bento" },
  "atelier-editorial": { ar: "أتيليه التحريري", fr: "Atelier Éditorial", en: "Atelier Editorial" },
  "muse-salon": { ar: "ميوز صالون", fr: "Muse Salon", en: "Muse Salon" },
  "nars-single-screen": { ar: "نارس بيور ديزاير", fr: "Nars Pure Desire", en: "Nars Single Screen" },
  "streetwear-3d-slider": { ar: "ستريت وير 3D سلايدر", fr: "Streetwear 3D Slider", en: "Streetwear 3D Slider" },
  "cosmos-footwear": { ar: "كوزموس — متجر الأحذية الفاخرة", fr: "COSMOS — Chaussures Premium", en: "COSMOS — Premium Footwear" },
  "brume-skincare": { ar: "بروم — العناية الفاخرة بالبشرة", fr: "BRUME — Soins de la Peau", en: "BRUME — Luxury Skincare" },
};

export type UnifiedCatalogKind = "template" | "niche" | "theme";

export interface UnifiedCatalogEntry {
  id: string;
  kind: UnifiedCatalogKind;
  key: string;
  title: { ar: string; fr: string; en: string };
  description: { ar: string; fr: string; en: string };
  linkedNiches: readonly NichePresetKey[];
  linkedTemplate: StorefrontTemplateKey;
  swatches: readonly string[];
  optionSchema: NicheOptionSchema;
  motionBadge: MotionBadgeLabel;
  motionComponent: MotionShowcaseComponentName;
  stagePreset: ProductImageStagePreset;
  previewQuery: string;
}

const HERO_STYLE_LABELS: Record<string, { ar: string; fr: string; en: string }> = {
  "editorial-split": { ar: "عرض تحريري متوازن", fr: "Présentation éditoriale", en: "Editorial showcase" },
  "haute-parfumerie": { ar: "عرض عطور فاخر", fr: "Haute parfumerie", en: "Luxury perfumery" },
  "velvet-atelier": { ar: "عرض مخملي فاخر", fr: "Atelier velours", en: "Velvet atelier" },
  "tech-spec": { ar: "عرض تقني دقيق", fr: "Présentation technique", en: "Technical showcase" },
  "kinetic-dark": { ar: "عرض داكن ديناميكي", fr: "Scène sombre dynamique", en: "Dynamic dark stage" },
  "swatch-studio": { ar: "استوديو درجات الألوان", fr: "Studio de teintes", en: "Color swatch studio" },
  "clean-commerce": { ar: "واجهة تجارة واضحة", fr: "Boutique épurée", en: "Clean commerce" },
  "playful-pastel": { ar: "عرض باستيل ناعم", fr: "Présentation pastel", en: "Soft pastel stage" },
  "bridal-couture": { ar: "عرض أزياء راقية", fr: "Haute couture", en: "Couture showcase" },
  "soft-pastel": { ar: "عرض هادئ ناعم", fr: "Ambiance douce", en: "Soft aesthetic" },
};

export function getUnifiedTemplatesCatalog(): UnifiedCatalogEntry[] {
  const entries: UnifiedCatalogEntry[] = [];

  for (const templateKey of STOREFRONT_TEMPLATES) {
    const meta = STOREFRONT_TEMPLATE_REGISTRY[templateKey];
    const linkedNiches = TEMPLATE_LINKED_NICHES[templateKey];
    const primaryNiche = linkedNiches[0] ?? "general";

    entries.push({
      id: `template:${templateKey}`,
      kind: "template",
      key: templateKey,
      title: meta.label,
      description: meta.description,
      linkedNiches,
      linkedTemplate: templateKey,
      swatches: TEMPLATE_SWATCHES[templateKey],
      optionSchema: NICHE_OPTION_SCHEMAS[primaryNiche],
      motionBadge: meta.motionBadge,
      motionComponent: meta.motionComponent,
      stagePreset: meta.stagePreset,
      previewQuery: `?template=${encodeURIComponent(meta.previewParam)}`,
    });
  }

  for (const themeId of STOREFRONT_THEMES) {
    const meta = STOREFRONT_THEME_REGISTRY[themeId];
    const linkedNiches = BASE_THEME_LINKED_NICHES[themeId];
    const primaryNiche = linkedNiches[0] ?? "general";
    const recommendedTemplate = NICHE_RECOMMENDED_TEMPLATES[primaryNiche]?.[0] ?? "auto_motion";

    entries.push({
      id: `theme:${themeId}`,
      kind: "theme",
      key: themeId,
      title: meta.name,
      description: meta.description,
      linkedNiches,
      linkedTemplate: recommendedTemplate,
      swatches: BASE_THEME_PALETTES[themeId],
      optionSchema: NICHE_OPTION_SCHEMAS[primaryNiche],
      motionBadge: meta.motionBadge,
      motionComponent: meta.motionComponent,
      stagePreset: BASE_THEME_STAGE_PRESET[themeId],
      previewQuery: `?theme=${encodeURIComponent(themeId)}`,
    });
  }

  for (const nicheKey of NICHE_PRESET_KEYS) {
    const preset = NICHE_DESIGN_PRESETS[nicheKey];
    const recommendedTemplates = NICHE_RECOMMENDED_TEMPLATES[nicheKey];
    const primaryTemplate = recommendedTemplates[0] ?? "auto_motion";
    const templateMeta = STOREFRONT_TEMPLATE_REGISTRY[primaryTemplate];

    const heroLabel = HERO_STYLE_LABELS[preset.heroStyle] ?? {
      ar: "عرض متجر احترافي",
      fr: "Vitrine professionnelle",
      en: "Editorial storefront",
    };

    entries.push({
      id: `niche:${nicheKey}`,
      kind: "niche",
      key: nicheKey,
      title: NICHE_PRESET_LABELS[nicheKey],
      description: {
        ar: `${heroLabel.ar} • ${templateMeta.label.ar}`,
        fr: `${heroLabel.fr} • ${templateMeta.label.fr}`,
        en: `${heroLabel.en} • ${templateMeta.label.en}`,
      },
      linkedNiches: [nicheKey],
      linkedTemplate: primaryTemplate,
      swatches: [preset.bg, preset.surface, preset.ink, preset.accent],
      optionSchema: preset.optionSchema,
      motionBadge: FRAMER_MOTION_BADGE,
      motionComponent: preset.motionComponent,
      stagePreset: templateMeta.stagePreset,
      previewQuery: `?niche=${encodeURIComponent(nicheKey)}`,
    });
  }

  return entries;
}

export type CatalogThemeId =
  | "theme-01"
  | "theme-02"
  | "theme-03"
  | "theme-04"
  | "theme-05"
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
  | "etsy-marketplace"
  | "arco-handbags"
  | "cotton-essentials"
  | "aurel-jewelry"
  | "velle-handbags"
  | "nue-cosmetics";

export interface UnifiedThemeEntry {
  id: CatalogThemeId;
  folder?: string;
  labelAr: string;
  labelEn: string;
  labelFr: string;
  niche: string;
  featured: boolean;
}

export const THEME_FOLDER_BY_ID: Record<CatalogThemeId, string> = {
  "theme-01": "theme-01",
  "theme-02": "theme-02",
  "theme-03": "theme-03",
  "theme-04": "theme-04",
  "theme-05": "theme-05",
  "accessories-bento": "theme-06",
  "gifts-atelier": "theme-07",
  "watches-chronograph": "theme-08",
  "eyewear-optical": "theme-09",
  "brume-skincare": "theme-10",
  "cosmos-footwear": "theme-11",
  "streetwear-3d-slider": "theme-12",
  "maison-bento": "theme-13",
  "nars-single-screen": "theme-14",
  "muse-salon": "theme-15",
  "atelier-editorial": "theme-16",
  "bento-handbag": "theme-17",
  "form-minimal": "theme-18",
  "velvetica-luxury": "theme-19",
  "dropso-street": "theme-20",
  "soie-bento": "theme-21",
  "carry-monumental": "theme-22",
  "perfume-cinematic": "theme-23",
  "vision-eyewear": "theme-24",
  "handbag-podium": "theme-25",
  "footwear-studio": "theme-26",
  "skincare-chrome": "theme-27",
  "elan-botanical": "theme-28",
  "etsy-marketplace": "theme-29",
  "arco-handbags": "theme-30",
  "cotton-essentials": "theme-31",
  "aurel-jewelry": "theme-32",
  "velle-handbags": "theme-33",
  "nue-cosmetics": "theme-34",
};

export function resolveThemeFolder(id: CatalogThemeId): string {
  return THEME_FOLDER_BY_ID[id];
}

export const TWENTY_ONE_THEMES_CATALOG: UnifiedThemeEntry[] = [
  { id: "accessories-bento", labelAr: "إكسسوارات", labelEn: "Accessories", labelFr: "Accessoires", niche: "accessories", featured: true },
  { id: "gifts-atelier", labelAr: "هدايا", labelEn: "Gifts", labelFr: "Cadeaux", niche: "gifts", featured: true },
  { id: "watches-chronograph", labelAr: "ساعات", labelEn: "Watches", labelFr: "Montres", niche: "watches", featured: true },
  { id: "eyewear-optical", labelAr: "نظارات", labelEn: "Eyewear", labelFr: "Lunettes", niche: "eyewear", featured: true },
  { id: "brume-skincare", labelAr: "Brume", labelEn: "Brume", labelFr: "Brume", niche: "skincare", featured: true },
  { id: "cosmos-footwear", labelAr: "Cosmos", labelEn: "Cosmos", labelFr: "Cosmos", niche: "footwear", featured: true },
  { id: "streetwear-3d-slider", labelAr: "Streetwear", labelEn: "Streetwear", labelFr: "Streetwear", niche: "streetwear", featured: true },
  { id: "maison-bento", labelAr: "Maison Bento", labelEn: "Maison Bento", labelFr: "Maison Bento", niche: "fashion", featured: true },
  { id: "nars-single-screen", labelAr: "Nars", labelEn: "Nars", labelFr: "Nars", niche: "cosmetics", featured: true },
  { id: "muse-salon", labelAr: "Muse", labelEn: "Muse", labelFr: "Muse", niche: "beauty-salon", featured: true },
  { id: "atelier-editorial", labelAr: "Atelier", labelEn: "Atelier", labelFr: "Atelier", niche: "editorial-fashion", featured: true },
  { id: "bento-handbag", labelAr: "Bento Handbag", labelEn: "Bento Handbag", labelFr: "Bento Handbag", niche: "handbags", featured: true },
  { id: "form-minimal", labelAr: "Form", labelEn: "Form", labelFr: "Form", niche: "minimal-design", featured: true },
  { id: "velvetica-luxury", labelAr: "Velvetica", labelEn: "Velvetica", labelFr: "Velvetica", niche: "luxury", featured: true },
  { id: "dropso-street", labelAr: "Dropso", labelEn: "Dropso", labelFr: "Dropso", niche: "street-drops", featured: true },
  { id: "soie-bento", labelAr: "Soie Bento", labelEn: "Soie Bento", labelFr: "Soie Bento", niche: "silk-fashion", featured: true },
  { id: "carry-monumental", labelAr: "Carry Monumental", labelEn: "Carry Monumental", labelFr: "Carry Monumental", niche: "handbags", featured: true },
  { id: "perfume-cinematic", labelAr: "Perfume Cinematic", labelEn: "Perfume Cinematic", labelFr: "Perfume Cinematic", niche: "perfume", featured: true },
  { id: "vision-eyewear", labelAr: "Vision Eyewear", labelEn: "Vision Eyewear", labelFr: "Vision Eyewear", niche: "eyewear", featured: true },
  { id: "handbag-podium", labelAr: "Handbag Podium", labelEn: "Handbag Podium", labelFr: "Handbag Podium", niche: "handbags", featured: true },
  { id: "footwear-studio", labelAr: "Footwear Studio", labelEn: "Footwear Studio", labelFr: "Footwear Studio", niche: "footwear", featured: true },
  { id: "skincare-chrome", labelAr: "Skincare Chrome", labelEn: "Skincare Chrome", labelFr: "Skincare Chrome", niche: "skincare", featured: true },
  { id: "elan-botanical", labelAr: "Elan Botanical", labelEn: "Elan Botanical", labelFr: "Elan Botanical", niche: "skincare", featured: true },
  { id: "etsy-marketplace", labelAr: "Etsy Marketplace", labelEn: "Etsy Marketplace", labelFr: "Etsy Marketplace", niche: "general", featured: true },
  { id: "arco-handbags", labelAr: "Arco حقائب اليد", labelEn: "Arco Handbags", labelFr: "Arco Sacs à main", niche: "handbags", featured: true },
  { id: "cotton-essentials", labelAr: "Cotton أزياء أساسية", labelEn: "Cotton Essentials", labelFr: "Cotton Essentiels", niche: "fashion", featured: true },
  { id: "aurel-jewelry", labelAr: "Aurel مجوهرات فاخرة", labelEn: "Aurel Jewelry", labelFr: "Aurel Joaillerie", niche: "jewelry", featured: true },
  { id: "velle-handbags", labelAr: "Velle حقائب اليد", labelEn: "Velle Handbags", labelFr: "Velle Sacs à main", niche: "handbags", featured: true },
  { id: "nue-cosmetics", labelAr: "NUÉ مستحضرات التجميل والعناية", labelEn: "NUÉ Cosmetics", labelFr: "NUÉ Cosmétiques", niche: "cosmetics", featured: true },
  { id: "theme-01", labelAr: "Theme 01", labelEn: "Theme 01", labelFr: "Theme 01", niche: "fashion", featured: false },
  { id: "theme-02", labelAr: "Theme 02", labelEn: "Theme 02", labelFr: "Theme 02", niche: "electronics", featured: false },
  { id: "theme-03", labelAr: "Theme 03", labelEn: "Theme 03", labelFr: "Theme 03", niche: "cosmetics", featured: false },
  { id: "theme-04", labelAr: "Theme 04", labelEn: "Theme 04", labelFr: "Theme 04", niche: "general", featured: false },
  { id: "theme-05", labelAr: "Theme 05", labelEn: "Theme 05", labelFr: "Theme 05", niche: "general", featured: false },
];
