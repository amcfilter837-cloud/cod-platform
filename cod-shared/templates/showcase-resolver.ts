export type ShowcaseType =
  | "apparel_rail"
  | "perfume_atelier"
  | "diagonal_staircase"
  | "luxury_pedestal"
  | "luxury_velvet_box"
  | "tech_showcase"
  | "editorial_showcase"
  | "kids_playful_stage"
  | "bridal_runway"
  | "gift_box_unveil"
  | "cosmetics_swatch_studio"
  | "trousseau_lingerie"
  | "appliances_tech"
  | "skincare"
  | "press_on_nails"
  | "hale_editorial_tryon"
  | "vitrine_360_showroom"
  | "solene_3d_ring"
  | "urban_studio_editorial"
  | "velvetica_dark_lookbook"
  | "dropso_editorial_dtc"
  | "maison_bento"
  | "nars_atelier"
  | "streetwear_3d"
  | "streetwear_3d_slider"
  | "cosmos_footwear"
  | "brume_skincare"
  | "forme_hoodies"
  | "handbags_pedestal"
  | "eyewear_one_frame"
  | "sole_bento"
  | "atelier_editorial"
  | "muse_salon"
  | "nars_single_screen"
  | "fitness"
  | "grid";

export type MotionShowcaseComponentName =
  | "ApparelRailMotion"
  | "PerfumeAtelierMotion"
  | "DiagonalStaircaseMotion"
  | "LuxuryPedestalMotion"
  | "KidsPlayfulStageMotion"
  | "BridalRunwayMotion"
  | "GiftBoxUnveilMotion"
  | "CosmeticsSwatchStudioMotion"
  | "TechShowcaseMotion"
  | "EditorialShowcaseMotion"
  | "TrousseauSilkAtelierMotion"
  | "AppliancesTechAtelierMotion"
  | "SkincareRitualMotion"
  | "PressOnNailsStudioMotion"
  | "HaleEditorialTryOnMotion"
  | "Vitrine360ShowroomMotion"
  | "Solene3DRingLookbookMotion"
  | "UrbanStudioStorefrontMotion"
  | "VelveticaDarkLookbookMotion"
  | "DropsoEditorialDtcMotion"
  | "MaisonBentoMotion"
  | "NarsAtelierMotion"
  | "Streetwear3dMotion"
  | "Streetwear3dSliderMotion"
  | "CosmosFootwearMotion"
  | "BrumeSkincareMotion"
  | "FormeHoodiesMotion"
  | "HandbagsPedestalMotion"
  | "EyewearOneFrameMotion"
  | "SoleBentoMotion"
  | "AtelierEditorialMotion"
  | "MuseSalonMotion"
  | "NarsSingleScreenMotion"
  | "FitnessMotion";

export interface MotionBadgeLabel {
  ar: string;
  fr: string;
  en: string;
}

export const FRAMER_MOTION_BADGE: MotionBadgeLabel = {
  ar: "✨ مدعوم بـ Framer Motion",
  fr: "✨ Propulsé par Framer Motion",
  en: "✨ Powered by Framer Motion",
};

export const CATEGORY_SHOWCASE_KEYS = [
  "apparel",
  "perfumes",
  "footwear",
  "watches_accessories",
  "kids_baby",
  "robe_blanche",
  "trousseau_lingerie",
  "gifts_boxes",
  "cosmetics_makeup",
  "skincare",
  "press_on_nails",
  "appliances_electronics",
  "computers_tech",
  "fitness",
  "editorial_general",
] as const;

export type CategoryShowcaseKey = (typeof CATEGORY_SHOWCASE_KEYS)[number];

export const CATEGORY_MOTION_SHOWCASES: Record<
  CategoryShowcaseKey,
  { showcaseType: ShowcaseType; component: MotionShowcaseComponentName }
> = {
  apparel: { showcaseType: "apparel_rail", component: "ApparelRailMotion" },
  perfumes: { showcaseType: "perfume_atelier", component: "PerfumeAtelierMotion" },
  footwear: { showcaseType: "diagonal_staircase", component: "DiagonalStaircaseMotion" },
  watches_accessories: { showcaseType: "luxury_pedestal", component: "LuxuryPedestalMotion" },
  kids_baby: { showcaseType: "kids_playful_stage", component: "KidsPlayfulStageMotion" },
  robe_blanche: { showcaseType: "bridal_runway", component: "BridalRunwayMotion" },
  trousseau_lingerie: { showcaseType: "trousseau_lingerie", component: "TrousseauSilkAtelierMotion" },
  gifts_boxes: { showcaseType: "gift_box_unveil", component: "GiftBoxUnveilMotion" },
  cosmetics_makeup: { showcaseType: "cosmetics_swatch_studio", component: "CosmeticsSwatchStudioMotion" },
  skincare: { showcaseType: "skincare", component: "SkincareRitualMotion" },
  press_on_nails: { showcaseType: "press_on_nails", component: "PressOnNailsStudioMotion" },
  appliances_electronics: { showcaseType: "appliances_tech", component: "AppliancesTechAtelierMotion" },
  computers_tech: { showcaseType: "tech_showcase", component: "TechShowcaseMotion" },
  fitness: { showcaseType: "fitness", component: "FitnessMotion" },
  editorial_general: { showcaseType: "editorial_showcase", component: "EditorialShowcaseMotion" },
};

export const CATEGORY_COMPANION_COMPONENTS: Partial<Record<CategoryShowcaseKey, readonly string[]>> = {
  apparel: ["ApparelRailMotion", "TryTheLookMotion"],
};

export const SHOWCASE_COMPONENT_MAP: Record<ShowcaseType, MotionShowcaseComponentName> = {
  apparel_rail: "ApparelRailMotion",
  perfume_atelier: "PerfumeAtelierMotion",
  diagonal_staircase: "DiagonalStaircaseMotion",
  luxury_pedestal: "LuxuryPedestalMotion",
  luxury_velvet_box: "LuxuryPedestalMotion",
  kids_playful_stage: "KidsPlayfulStageMotion",
  bridal_runway: "BridalRunwayMotion",
  trousseau_lingerie: "TrousseauSilkAtelierMotion",
  gift_box_unveil: "GiftBoxUnveilMotion",
  cosmetics_swatch_studio: "CosmeticsSwatchStudioMotion",
  skincare: "SkincareRitualMotion",
  press_on_nails: "PressOnNailsStudioMotion",
  appliances_tech: "AppliancesTechAtelierMotion",
  tech_showcase: "TechShowcaseMotion",
  editorial_showcase: "EditorialShowcaseMotion",
  hale_editorial_tryon: "HaleEditorialTryOnMotion",
  vitrine_360_showroom: "Vitrine360ShowroomMotion",
  solene_3d_ring: "Solene3DRingLookbookMotion",
  urban_studio_editorial: "UrbanStudioStorefrontMotion",
  velvetica_dark_lookbook: "VelveticaDarkLookbookMotion",
  dropso_editorial_dtc: "DropsoEditorialDtcMotion",
  maison_bento: "MaisonBentoMotion",
  nars_atelier: "NarsAtelierMotion",
  streetwear_3d: "Streetwear3dMotion",
  streetwear_3d_slider: "Streetwear3dSliderMotion",
  cosmos_footwear: "CosmosFootwearMotion",
  brume_skincare: "BrumeSkincareMotion",
  forme_hoodies: "FormeHoodiesMotion",
  handbags_pedestal: "HandbagsPedestalMotion",
  eyewear_one_frame: "EyewearOneFrameMotion",
  sole_bento: "SoleBentoMotion",
  atelier_editorial: "AtelierEditorialMotion",
  muse_salon: "MuseSalonMotion",
  nars_single_screen: "NarsSingleScreenMotion",
  fitness: "FitnessMotion",
  grid: "EditorialShowcaseMotion",
};

export interface ShowcaseProductInput {
  name?: string | null;
  title?: string | null;
  sector?: string | null;
  categoryName?: string | null;
  category?: { name?: string | null; slug?: string | null } | string | null;
}

export type ShowcaseCategoryInput = { name?: string | null; slug?: string | null } | string | null | undefined;

function extractShowcaseText(
  productOrSector: ShowcaseProductInput | string | null | undefined,
  categoryOrTitle?: ShowcaseCategoryInput,
): string {
  const parts: string[] = [];
  if (typeof productOrSector === "string") {
    parts.push(productOrSector);
  } else if (productOrSector) {
    if (productOrSector.sector) parts.push(productOrSector.sector);
    if (productOrSector.categoryName) parts.push(productOrSector.categoryName);
    if (typeof productOrSector.category === "string") {
      parts.push(productOrSector.category);
    } else if (productOrSector.category) {
      if (productOrSector.category.slug) parts.push(productOrSector.category.slug);
      if (productOrSector.category.name) parts.push(productOrSector.category.name);
    }
    if (productOrSector.name) parts.push(productOrSector.name);
    if (productOrSector.title) parts.push(productOrSector.title);
  }
  if (typeof categoryOrTitle === "string") {
    parts.push(categoryOrTitle);
  } else if (categoryOrTitle) {
    if (categoryOrTitle.slug) parts.push(categoryOrTitle.slug);
    if (categoryOrTitle.name) parts.push(categoryOrTitle.name);
  }
  return parts.join(" ").toLowerCase();
}

export function resolveCategoryShowcaseType(
  productOrSector: ShowcaseProductInput | string | null | undefined,
  categoryOrTitle?: ShowcaseCategoryInput,
): ShowcaseType {
  const c = extractShowcaseText(productOrSector, categoryOrTitle);
  if (c.includes("hale_editorial_tryon") || c.includes("hale-editorial-tryon")) return "hale_editorial_tryon";
  if (c.includes("vitrine_360_showroom") || c.includes("vitrine-360-showroom")) return "vitrine_360_showroom";
  if (c.includes("solene_3d_ring") || c.includes("solene-3d-ring")) return "solene_3d_ring";
  if (c.includes("urban_studio_editorial") || c.includes("urban-studio-editorial")) return "urban_studio_editorial";
  if (c.includes("velvetica_dark_lookbook") || c.includes("velvetica-dark-lookbook")) return "velvetica_dark_lookbook";
  if (c.includes("dropso_editorial_dtc") || c.includes("dropso-editorial-dtc")) return "dropso_editorial_dtc";
  if (c.includes("maison_bento") || c.includes("maison-bento")) return "maison_bento";
  if (c.includes("nars_atelier") || c.includes("nars-atelier")) return "nars_atelier";
  if (c.includes("forme_hoodies") || c.includes("forme-hoodies") || c.includes("hoodie") || c.includes("هودي")) return "forme_hoodies";
  if (c.includes("handbags_pedestal") || c.includes("handbags-pedestal") || c.includes("handbag") || c.includes("sac à main") || c.includes("حقيبة يد")) return "handbags_pedestal";
  if (c.includes("eyewear_one_frame") || c.includes("eyewear-one-frame")) return "eyewear_one_frame";
  if (c.includes("sole_bento") || c.includes("sole-bento")) return "sole_bento";
  if (c.includes("atelier_editorial") || c.includes("atelier-editorial")) return "atelier_editorial";
  if (c.includes("muse_salon") || c.includes("muse-salon")) return "muse_salon";
  if (c.includes("nars_single_screen") || c.includes("nars-single-screen")) return "nars_single_screen";
  if (c.includes("brume_skincare") || c.includes("brume-skincare") || c.includes("brume")) return "brume_skincare";
  if (c.includes("cosmos_footwear") || c.includes("cosmos-footwear")) return "cosmos_footwear";
  if (c.includes("streetwear_3d_slider") || c.includes("streetwear-3d-slider") || c.includes("dropso-street") || c.includes("dropso_street")) return "streetwear_3d_slider";
  if (c.includes("accessories-bento") || c.includes("accessories_bento")) return "maison_bento";
  if (c.includes("gifts-atelier") || c.includes("gifts_atelier")) return "gift_box_unveil";
  if (c.includes("watches-chronograph") || c.includes("watches_chronograph")) return "solene_3d_ring";
  if (c.includes("eyewear-optical") || c.includes("eyewear_optical")) return "eyewear_one_frame";
  if (c.includes("bento-handbag") || c.includes("bento_handbag")) return "handbags_pedestal";
  if (c.includes("form-minimal") || c.includes("form_minimal")) return "forme_hoodies";
  if (c.includes("velvetica-luxury") || c.includes("velvetica_luxury")) return "velvetica_dark_lookbook";
  if (c.includes("soie-bento") || c.includes("soie_bento")) return "sole_bento";
  if (c.includes("carry-monumental") || c.includes("carry_monumental")) return "handbags_pedestal";
  if (c.includes("perfume-cinematic") || c.includes("perfume_cinematic")) return "nars_single_screen";
  if (c.includes("vision-eyewear") || c.includes("vision_eyewear")) return "eyewear_one_frame";
  if (c.includes("handbag-podium") || c.includes("handbag_podium")) return "handbags_pedestal";
  if (c.includes("footwear-studio") || c.includes("footwear_studio")) return "sole_bento";
  if (c.includes("skincare-chrome") || c.includes("skincare_chrome")) return "brume_skincare";
  if (c.includes("elan-botanical") || c.includes("elan_botanical")) return "brume_skincare";
  if (c.includes("etsy-marketplace") || c.includes("etsy_marketplace")) return "editorial_showcase";
  if (c.includes("arco-handbags") || c.includes("arco_handbags")) return "handbags_pedestal";
  if (c.includes("cotton-essentials") || c.includes("cotton_essentials")) return "editorial_showcase";
  if (c.includes("aurel-jewelry") || c.includes("aurel_jewelry")) return "solene_3d_ring";
  if (c.includes("velle-handbags") || c.includes("velle_handbags")) return "handbags_pedestal";
  if (c.includes("nue-cosmetics") || c.includes("nue_cosmetics")) return "brume_skincare";
  if (c.includes("streetwear_3d") || c.includes("streetwear-3d") || c.includes("streetwear") || c.includes("ستريت وير")) return "streetwear_3d";
  if (c.includes("luxury_velvet_box")) return "luxury_velvet_box";
  if (
    c.includes("trousseau_lingerie") ||
    c.includes("trousseau") ||
    c.includes("lingerie") ||
    c.includes("pyjama") ||
    c.includes("pajama") ||
    c.includes("nuisette") ||
    c.includes("satin") ||
    c.includes("جهاز العروس") ||
    c.includes("تجهيزات العروس") ||
    c.includes("لانجري") ||
    c.includes("بيجاما") ||
    c.includes("روب ساتان") ||
    c.includes("ملابس داخلية نسائية") ||
    c.includes("ساتان")
  ) {
    return "trousseau_lingerie";
  }
  if (c.includes("brid") || c.includes("robe_blanche") || c.includes("wedding") || c.includes("mari") || c.includes("زفاف") || c.includes("عروس")) {
    return "bridal_runway";
  }
  if (c.includes("kids") || c.includes("baby") || c.includes("enfant") || c.includes("bébé") || c.includes("أطفال") || c.includes("رضيع") || c.includes("بيبي")) {
    return "kids_playful_stage";
  }
  if (c.includes("gift") || c.includes("box") || c.includes("cadeau") || c.includes("coffret") || c.includes("هدية") || c.includes("هدايا") || c.includes("بوكس")) {
    return "gift_box_unveil";
  }
  if (
    c.includes("press_on_nails") ||
    c.includes("press-on nails") ||
    c.includes("faux ongles") ||
    c.includes("ongles") ||
    c.includes("manucure") ||
    c.includes("nails") ||
    c.includes("أظافر مركبة") ||
    c.includes("اضافر مركبة") ||
    c.includes("أظافر صناعية") ||
    c.includes("جل أظافر") ||
    c.includes("مانيكير") ||
    c.includes("أظافر") ||
    c.includes("اضافر")
  ) {
    return "press_on_nails";
  }
  if (
    c.includes("wellness") ||
    c.includes("bien-être") ||
    c.includes("bien-etre") ||
    c.includes("massage") ||
    c.includes("relaxation") ||
    c.includes("تدليك") ||
    c.includes("استرخاء") ||
    c.includes("عافية") ||
    c.includes("مساج") ||
    c.includes("skincare") ||
    c.includes("soin visage") ||
    c.includes("sérum") ||
    c.includes("crème") ||
    c.includes("écran solaire") ||
    c.includes("nettoyant") ||
    c.includes("acné") ||
    c.includes("عناية بالبشرة") ||
    c.includes("بشرة") ||
    c.includes("سيروم") ||
    c.includes("غسول") ||
    c.includes("مرطب") ||
    c.includes("واقي شمس") ||
    c.includes("كريم وجه") ||
    c.includes("تفتيح") ||
    c.includes("حب الشباب")
  ) {
    return "skincare";
  }
  if (c.includes("editorial_general") || c.includes("editorial-general")) {
    return "editorial_showcase";
  }
  if (c.includes("cosmetics_makeup") || c.includes("cosmetics-makeup") || c.includes("cosmetic") || c.includes("makeup") || c.includes("maquill") || c.includes("مكياج") || c.includes("روج") || c.includes("فون دو تان") || c.includes("ماسكارا") || c.includes("كريم") || c.includes("تجميل")) {
    return "cosmetics_swatch_studio";
  }
  if (c.includes("perfumes") || c.includes("perfume") || c.includes("beauty") || c.includes("parfum") || c.includes("fragrance") || c.includes("عطر") || c.includes("عطور") || c.includes("برفان")) {
    return "perfume_atelier";
  }
  if (c.includes("staircase") || c.includes("footwear") || c.includes("chaussure") || c.includes("shoes") || c.includes("sneaker") || c.includes("boots") || c.includes("حذاء") || c.includes("أحذية") || c.includes("صباط") || c.includes("باسكات") || c.includes("سبادري")) {
    return "diagonal_staircase";
  }
  if (
    c.includes("traditional-wear") ||
    c.includes("traditional_wear") ||
    c.includes("caftan") ||
    c.includes("karakou") ||
    c.includes("gandoura") ||
    c.includes("قفطان") ||
    c.includes("كاراكو") ||
    c.includes("apparel") ||
    c.includes("clothing") ||
    c.includes("fashion") ||
    c.includes("vêtement") ||
    c.includes("vetement") ||
    c.includes("t-shirt") ||
    c.includes("hoodie") ||
    c.includes("veste") ||
    c.includes("pantalon") ||
    c.includes("abaya") ||
    c.includes("قميص") ||
    c.includes("سروال") ||
    c.includes("هودي") ||
    c.includes("جاكيت") ||
    c.includes("ملابس") ||
    c.includes("فستان") ||
    c.includes("عباية") ||
    c.includes("قندورة")
  ) {
    return "apparel_rail";
  }
  if (
    c.includes("home-appliances") ||
    c.includes("home_appliances") ||
    c.includes("appliances_electronics") ||
    c.includes("appliances-electronics") ||
    c.includes("appliances_tech") ||
    c.includes("appliances") ||
    c.includes("electromenager") ||
    c.includes("électroménager") ||
    c.includes("air fryer") ||
    c.includes("cafetière") ||
    c.includes("aspirateur") ||
    c.includes("blender") ||
    c.includes("micro-ondes") ||
    c.includes("climatiseur") ||
    c.includes("أجهزة منزلية") ||
    c.includes("كهرومنزلية") ||
    c.includes("مقلاة هوائية") ||
    c.includes("آلة قهوة") ||
    c.includes("خلاط") ||
    c.includes("مكنسة") ||
    c.includes("مكيف") ||
    c.includes("فرن") ||
    c.includes("ميكروويف") ||
    c.includes("إلكترونيات") ||
    c.includes("تلفاز") ||
    c.includes("غسالة") ||
    c.includes("ثلاجة")
  ) {
    return "appliances_tech";
  }
  if (
    c.includes("computers_tech") ||
    c.includes("computers-tech") ||
    c.includes("tech_showcase") ||
    c.includes("phone") ||
    c.includes("smartphone") ||
    c.includes("téléphone") ||
    c.includes("computer") ||
    c.includes("ordinateur") ||
    c.includes("laptop") ||
    c.includes("macbook") ||
    c.includes("pc") ||
    c.includes("smartwatch") ||
    c.includes("écouteurs") ||
    c.includes("ecouteurs") ||
    c.includes("casque") ||
    c.includes("clavier") ||
    c.includes("souris") ||
    c.includes("keyboard") ||
    c.includes("mouse") ||
    c.includes("gaming") ||
    c.includes("manette") ||
    c.includes("playstation") ||
    c.includes("xbox") ||
    c.includes("console") ||
    c.includes("tech") ||
    c.includes("ألعاب") ||
    c.includes("بلايستيشن") ||
    c.includes("جيمنج") ||
    c.includes("جيمينج") ||
    c.includes("حاسوب") ||
    c.includes("لابتوب") ||
    c.includes("كمبيوتر") ||
    c.includes("هاتف") ||
    c.includes("سماعات") ||
    c.includes("ساعة ذكية") ||
    c.includes("شاشة") ||
    c.includes("باور بانك") ||
    c.includes("ماوس") ||
    c.includes("كيبورد")
  ) {
    return "tech_showcase";
  }
  if (
    c.includes("fitness") ||
    c.includes("nutrition") ||
    c.includes("sport") ||
    c.includes("gym") ||
    c.includes("whey") ||
    c.includes("creatine") ||
    c.includes("protein") ||
    c.includes("protéine") ||
    c.includes("créatine") ||
    c.includes("musculation") ||
    c.includes("مكملات") ||
    c.includes("بروتين") ||
    c.includes("كرياتين") ||
    c.includes("رياضة") ||
    c.includes("لياقة") ||
    c.includes("فيتنس")
  ) {
    return "fitness";
  }
  if (
    c.includes("eyewear") ||
    c.includes("sunglasses") ||
    c.includes("glasses") ||
    c.includes("نظارة") ||
    c.includes("watches_accessories") ||
    c.includes("watches-accessories") ||
    c.includes("watch") ||
    c.includes("jewelry") ||
    c.includes("bijoux") ||
    c.includes("accessoire") ||
    c.includes("montre") ||
    c.includes("lunettes") ||
    c.includes("sac") ||
    c.includes("ساعة") ||
    c.includes("ساعات") ||
    c.includes("مجوهرات") ||
    c.includes("نظارات") ||
    c.includes("حقيبة") ||
    c.includes("إكسسوار")
  ) {
    return "luxury_pedestal";
  }
  return "editorial_showcase";
}

export function resolveCategoryShowcaseComponent(
  productOrSector: ShowcaseProductInput | string | null | undefined,
  categoryOrTitle?: ShowcaseCategoryInput,
): MotionShowcaseComponentName {
  return SHOWCASE_COMPONENT_MAP[resolveCategoryShowcaseType(productOrSector, categoryOrTitle)];
}
