import type { Product, ProductDetail, ProductList, StoreConfig } from "@wocart/storefront";
import { getProductListView, getProductView, storefrontPath } from "@wocart/storefront";
import type { ReadCache } from "@wocart/theme";
import type { StoreFrontContent } from "@/theme/content/types";
import type { NicheMotionTemplate } from "@/theme/components/motion/NicheMotionLoader";
import { CATALOG_READ } from "@/theme/catalog/shared";
import { imageSource } from "@/theme/utils/images";
import { formatCurrency } from "@/theme/utils/money";
import { buildUrbanStudioShowcaseData } from "@/theme/utils/urban-studio";
import { buildVelveticaShowcaseData } from "@/theme/utils/velvetica-lookbook";
import { storeWhatsApp } from "@/theme/utils/whatsapp";
import { resolveColorHex } from "@/theme/utils/showcase-mode";
import { filterOptionsForNiche, getNichePreset, resolveStoreNichePreset } from "@/theme/utils/niche-presets";
import { resolveTwentyOneThemeTemplate } from "@/theme/utils/twenty-one-themes";
import type { NarsAtelierMotionMode, QuantityBundlesConfig, ScarcityOfferConfig, Streetwear3dMotionMode } from "@/theme/types";

type ConfigWithTemplates = StoreConfig & {
  storefront_template?: string;
  storefrontTemplate?: string;
  themeLayout?: string;
  productShowcaseStyle?: string;
  storeSector?: string;
  social?: {
    facebook?: string | null;
    instagram?: string | null;
    tiktok?: string | null;
    snapchat?: string | null;
    facebookUrl?: string | null;
    instagramUrl?: string | null;
    tiktokUrl?: string | null;
    snapchatUrl?: string | null;
  };
};

export async function loadCatalogProductsForMotion(
  client: { products: { list: (opts?: { limit?: number }) => Promise<ProductList[]> } },
  reads?: ReadCache,
  limit = 24,
): Promise<ProductList[]> {
  if (reads) {
    return reads.get(CATALOG_READ, () => client.products.list({ limit }).catch(() => [])).catch(() => []);
  }
  return client.products.list({ limit }).catch(() => []);
}

export function resolveEffectiveTemplate(params: {
  url: URL;
  config: StoreConfig;
  abTemplate?: string | null;
  builderTemplateId?: string | null;
}): string {
  const templateParam = params.url.searchParams.get("template");
  const themeParam = params.url.searchParams.get("theme") ?? params.url.searchParams.get("themeFolder");
  const resolvedQueryTemplate =
    templateParam ?? (themeParam ? resolveTwentyOneThemeTemplate(themeParam) ?? themeParam : null);
  const cfg = params.config as ConfigWithTemplates & { themeId?: string };
  const savedTemplate =
    params.builderTemplateId ||
    cfg.storefront_template ||
    cfg.storefrontTemplate ||
    cfg.themeLayout ||
    (typeof cfg.themeSettings?.themeLayout === "string" ? cfg.themeSettings.themeLayout : undefined) ||
    (cfg.themeId ? resolveTwentyOneThemeTemplate(cfg.themeId) : undefined);
  return resolvedQueryTemplate ?? params.abTemplate ?? savedTemplate ?? "cosmos_boutique";
}

function matchNicheFromValue(value: string): NicheMotionTemplate | null {
  const v = value.trim().toLowerCase();
  if (!v) return null;
  if (
    v === "vitrine" ||
    v === "vitrine_360_showroom" ||
    v === "vitrine-360-showroom" ||
    v === "vitrine-360"
  ) {
    return "vitrine";
  }
  if (
    v === "solene" ||
    v === "solene_3d_ring" ||
    v === "solene-3d-ring-lookbook" ||
    v === "solene-3d-ring"
  ) {
    return "solene";
  }
  if (
    v === "hale" ||
    v === "hale_editorial_tryon" ||
    v === "hale-editorial-tryon"
  ) {
    return "hale";
  }
  if (
    v === "urban-studio" ||
    v === "urban_studio_editorial" ||
    v === "urban-studio-editorial"
  ) {
    return "urban_studio";
  }
  if (
    v === "velvetica" ||
    v === "velvetica_dark_lookbook" ||
    v === "velvetica-dark-lookbook"
  ) {
    return "velvetica";
  }
  if (
    v === "dropso" ||
    v === "dropso_editorial_dtc" ||
    v === "dropso-editorial-dtc"
  ) {
    return "dropso";
  }
  if (
    v === "watch-box" ||
    v === "eyewear" ||
    v === "luxury_velvet_box" ||
    v === "luxury_velvet_box_motion" ||
    v === "luxury_pedestal" ||
    v === "luxury-watch-velvet-box" ||
    v === "watches_accessories"
  ) {
    return "watch_box";
  }
  if (
    v === "trousseau" ||
    v === "trousseau_lingerie" ||
    v === "trousseau_lingerie_motion" ||
    v === "trousseau-bridal-pack" ||
    v === "luxury-satin-pajamas" ||
    v === "boutique-lingerie-set"
  ) {
    return "trousseau";
  }
  if (
    v === "appliances" ||
    v === "home-appliances" ||
    v === "home_appliances" ||
    v === "tech" ||
    v === "appliances_tech" ||
    v === "appliances_electronics" ||
    v === "appliance-smart-airfryer" ||
    v === "appliance-espresso-barista" ||
    v === "electronics-anc-smartwatch" ||
    v === "electronics-pro-device"
  ) {
    return "appliances";
  }
  if (
    v === "gaming" ||
    v === "audio_gaming" ||
    v === "tech_showcase" ||
    v === "tech_showcase_motion"
  ) {
    return "tech_showcase";
  }
  if (
    v === "wellness" ||
    v === "fitness_wellness"
  ) {
    return "skincare";
  }
  if (
    v === "skincare" ||
    v === "skincare_ritual" ||
    v === "skincare-glow-serum" ||
    v === "skincare-clear-routine" ||
    v === "skincare-spf-shield"
  ) {
    return "nars_atelier";
  }
  if (
    v === "nails" ||
    v === "press_on_nails" ||
    v === "press-on-nails" ||
    v === "nails-classic-french" ||
    v === "nails-glossy-almond" ||
    v === "nails-3box-bundle"
  ) {
    return "nails";
  }
  if (v === "apparel" || v === "fashion" || v === "streetwear" || v === "casual-streetwear" || v === "casual_streetwear") {
    return "forme_hoodies";
  }
  if (
    v === "traditional-wear" ||
    v === "traditional_wear" ||
    v === "apparel_rail" ||
    v === "apparel_rail_motion" ||
    v === "clothing_rail" ||
    v === "rail"
  ) {
    return "apparel";
  }
  if (
    v === "perfume" ||
    v === "perfumes" ||
    v === "perfume_atelier" ||
    v === "perfume_atelier_motion" ||
    v === "beauty_perfumes_salons"
  ) {
    return "nars_atelier";
  }
  if (
    v === "footwear" ||
    v === "diagonal_staircase" ||
    v === "diagonal_staircase_motion" ||
    v === "diagonal"
  ) {
    return "footwear";
  }
  if (
    v === "kids" ||
    v === "kids_baby" ||
    v === "kids_playful_stage" ||
    v === "kids_playful_stage_motion"
  ) {
    return "kids_baby";
  }
  if (
    v === "bridal" ||
    v === "robe_blanche" ||
    v === "bridal_runway" ||
    v === "bridal_runway_motion"
  ) {
    return "robe_blanche";
  }
  if (
    v === "gifts" ||
    v === "gifts_boxes" ||
    v === "gift_box_unveil" ||
    v === "gift_box_unveil_motion"
  ) {
    return "gifts_boxes";
  }
  if (
    v === "cosmetics" ||
    v === "cosmetics_makeup" ||
    v === "cosmetics_swatch_studio" ||
    v === "cosmetics_swatch_studio_motion"
  ) {
    return "nars_atelier";
  }
  if (
    v === "fitness" ||
    v === "fitness_motion" ||
    v === "fitness-motion" ||
    v === "fitness_performance" ||
    v === "fitness-wellness"
  ) {
    return "fitness";
  }
  if (v === "editorial" || v === "editorial_showcase_motion" || v === "editorial_general") {
    return "editorial";
  }
  if (v === "maison-bento" || v === "maison_bento" || v === "maison") {
    return "maison_bento";
  }
  if (v === "nars-atelier" || v === "nars_atelier" || v === "nars" || v === "beauty") {
    return "nars_atelier";
  }
  if (
    v === "streetwear-3d" ||
    v === "streetwear_3d"
  ) {
    return "streetwear_3d";
  }
  if (
    v === "forme-hoodies" ||
    v === "forme_hoodies" ||
    v === "forme" ||
    v === "hoodie" ||
    v === "hoodies"
  ) {
    return "forme_hoodies";
  }
  if (
    v === "handbags-pedestal" ||
    v === "handbags_pedestal" ||
    v === "handbags" ||
    v === "handbag"
  ) {
    return "handbags_pedestal";
  }
  if (
    v === "eyewear-one-frame" ||
    v === "eyewear_one_frame" ||
    v === "one-frame"
  ) {
    return "eyewear_one_frame";
  }
  if (
    v === "sole-bento" ||
    v === "sole_bento" ||
    v === "sole"
  ) {
    return "sole_bento";
  }
  if (
    v === "atelier-editorial" ||
    v === "atelier_editorial" ||
    v === "atelier"
  ) {
    return "atelier_editorial";
  }
  if (
    v === "muse-salon" ||
    v === "muse_salon" ||
    v === "muse"
  ) {
    return "muse_salon";
  }
  if (
    v === "nars-single-screen" ||
    v === "nars_single_screen"
  ) {
    return "nars_single_screen";
  }
  if (
    v === "streetwear-3d-slider" ||
    v === "streetwear_3d_slider"
  ) {
    return "streetwear_3d_slider";
  }
  if (
    v === "cosmos-footwear" ||
    v === "cosmos_footwear"
  ) {
    return "cosmos_footwear";
  }
  if (
    v === "brume-skincare" ||
    v === "brume_skincare" ||
    v === "brume"
  ) {
    return "brume_skincare";
  }
  if (v === "accessories-bento" || v === "accessories_bento") return "maison_bento";
  if (v === "gifts-atelier" || v === "gifts_atelier") return "gifts_boxes";
  if (v === "watches-chronograph" || v === "watches_chronograph") return "solene";
  if (v === "eyewear-optical" || v === "eyewear_optical") return "eyewear_one_frame";
  if (v === "bento-handbag" || v === "bento_handbag") return "handbags_pedestal";
  if (v === "form-minimal" || v === "form_minimal") return "forme_hoodies";
  if (v === "velvetica-luxury" || v === "velvetica_luxury") return "velvetica";
  if (v === "dropso-street" || v === "dropso_street") return "dropso";
  if (v === "soie-bento" || v === "soie_bento") return "sole_bento";
  if (v === "carry-monumental" || v === "carry_monumental") return "handbags_pedestal";
  if (v === "perfume-cinematic" || v === "perfume_cinematic") return "nars_single_screen";
  if (v === "vision-eyewear" || v === "vision_eyewear") return "eyewear_one_frame";
  if (v === "handbag-podium" || v === "handbag_podium") return "handbags_pedestal";
  if (v === "footwear-studio" || v === "footwear_studio") return "sole_bento";
  if (v === "skincare-chrome" || v === "skincare_chrome") return "brume_skincare";
  if (v === "elan-botanical" || v === "elan_botanical") return "brume_skincare";
  if (v === "etsy-marketplace" || v === "etsy_marketplace") return "editorial";
  if (v === "arco-handbags" || v === "arco_handbags") return "handbags_pedestal";
  if (v === "cotton-essentials" || v === "cotton_essentials") return "forme_hoodies";
  if (v === "aurel-jewelry" || v === "aurel_jewelry") return "solene";
  if (v === "velle-handbags" || v === "velle_handbags") return "handbags_pedestal";
  if (v === "nue-cosmetics" || v === "nue_cosmetics") return "brume_skincare";
  return null;
}

function matchNicheFromKeywords(text: string): NicheMotionTemplate | null {
  if (!text) return null;
  if (/trousseau|lingerie|pyjama|pajama|nuisette|satin|جهاز العروس|تجهيزات العروس|لانجري|بيجاما|روب ساتان|ساتان/i.test(text)) {
    return "trousseau";
  }
  if (/hoodie|hoodies|forme[-_\s]?hoodies|streetwear|sweatshirt|هودي|هوديز|سويت شيرت/i.test(text)) {
    return "forme_hoodies";
  }
  if (/handbags[-_\s]?pedestal|handbag|sac\s*[àa]\s*main|حقيبة\s*يد|حقائب\s*يد/i.test(text)) {
    return "handbags_pedestal";
  }
  if (/eyewear[-_\s]?one[-_\s]?frame|one[-_\s]?frame/i.test(text)) {
    return "eyewear_one_frame";
  }
  if (/sole[-_\s]?bento/i.test(text)) {
    return "sole_bento";
  }
  if (/atelier[-_\s]?editorial/i.test(text)) {
    return "atelier_editorial";
  }
  if (/muse[-_\s]?salon/i.test(text)) {
    return "muse_salon";
  }
  if (/brume[-_\s]?skincare|\bbrume\b/i.test(text)) {
    return "brume_skincare";
  }
  if (/cosmos[-_\s]?footwear/i.test(text)) {
    return "cosmos_footwear";
  }
  if (/streetwear[-_\s]?3d[-_\s]?slider/i.test(text)) {
    return "streetwear_3d_slider";
  }
  if (/nars[-_\s]?single[-_\s]?screen/i.test(text)) {
    return "nars_single_screen";
  }
  if (/traditional|caftan|abaya|karakou|gandoura|jebba|عباية|قفطان|قندورة|كاراكو|جبة|تقليدي/i.test(text)) {
    return "apparel";
  }
  if (/gaming|playstation|xbox|manette|console|esports|ألعاب|بلايستيشن|جيمنج|جيمينج/i.test(text)) {
    return "tech_showcase";
  }
  if (/appliances|home[-_\s]?appliance|air fryer|espresso|barista|smartwatch|anc|earbuds|headphones|coffee|blender|vacuum|laptop|smartphone|كهرومنزلية|أجهزة منزلية|مقلاة هوائية|آلة قهوة|إسبريسو|خلاط|مكنسة|مكيف|فرن|ميكروويف|إلكترونيات|ساعة ذكية|سماعات|باور بانك|هاتف|حاسوب|لابتوب|شاشة|cafetière|aspirateur|électroménager|electromenager/i.test(text)) {
    return "appliances";
  }
  if (/eyewear|glasses|sunglasses|watch|jewelry|bijoux|accessoire|montre|lunettes|sac|ساعة|ساعات|مجوهرات|نظارات|نظارة|حقيبة|إكسسوار/i.test(text)) {
    return "watch_box";
  }
  if (/wellness|bien[-_\s]?[eê]tre|massage|relaxation|spa|تدليك|استرخاء|عافية|مساج/i.test(text)) {
    return "skincare";
  }
  if (/skincare|serum|cleanser|moisturizer|sunscreen|spf|niacinamide|hyaluronic|ceramide|سيروم|غسول|مرطب|واقي شمس|عناية بالبشرة|بشرة|كريم وجه|soin visage/i.test(text)) {
    return "nars_atelier";
  }
  if (/press[-_\s]?on|nail|nails|manicure|أظافر|تركيب أظافر|مانيكير|فرنش|ongles|faux ongles/i.test(text)) {
    return "nails";
  }
  if (/perfume|parfum|عطر|عطور|برفان/i.test(text)) {
    return "nars_atelier";
  }
  if (/footwear|chaussure|sneaker|boots|حذاء|أحذية|باسكات|سبادري/i.test(text)) {
    return "footwear";
  }
  if (/kids|baby|enfant|bébé|أطفال|رضيع|بيبي/i.test(text)) {
    return "kids_baby";
  }
  if (/bridal|wedding|mari|robe_blanche|زفاف|عروس/i.test(text)) {
    return "robe_blanche";
  }
  if (/gift|cadeau|coffret|هدية|هدايا|بوكس/i.test(text)) {
    return "gifts_boxes";
  }
  if (/مكملات|بروتين|كرياتين|رياضة|رياضي|لياقة|فيتنس|whey|creatine|fitness|nutrition|sport|gym|protein|pre-?workout|bcaa|protéine|créatine|musculation/i.test(text)) {
    return "fitness";
  }
  if (/cosmetic|makeup|maquill|مكياج|روج|تجميل/i.test(text)) {
    return "nars_atelier";
  }
  return null;
}

export function resolveNarsMotionMode(url: URL, config: StoreConfig): NarsAtelierMotionMode {
  const param = (url.searchParams.get("motionMode") ?? url.searchParams.get("motion") ?? "").trim().toLowerCase();
  const cfg = config as ConfigWithTemplates & { motionMode?: unknown };
  const saved =
    typeof cfg.themeSettings?.motionMode === "string"
      ? cfg.themeSettings.motionMode.trim().toLowerCase()
      : typeof cfg.motionMode === "string"
        ? cfg.motionMode.trim().toLowerCase()
        : "";
  const candidate = param || saved;
  if (candidate === "editorial") return "editorial";
  if (candidate === "cine-storyboard" || candidate === "storyboard" || candidate === "cine_storyboard") {
    return "cine-storyboard";
  }
  return "cine-storyboard";
}

export function resolveStreetwear3dMotionMode(url: URL, config: StoreConfig): Streetwear3dMotionMode {
  const param = (url.searchParams.get("motionMode") ?? url.searchParams.get("motion") ?? "").trim().toLowerCase();
  const cfg = config as ConfigWithTemplates & { motionMode?: unknown };
  const saved =
    typeof cfg.themeSettings?.motionMode === "string"
      ? cfg.themeSettings.motionMode.trim().toLowerCase()
      : typeof cfg.motionMode === "string"
        ? cfg.motionMode.trim().toLowerCase()
        : "";
  const candidate = param || saved;
  if (candidate === "3d-stage" || candidate === "3d_stage" || candidate === "3d") return "3d-stage";
  if (candidate === "cine-storyboard" || candidate === "storyboard" || candidate === "cine_storyboard") {
    return "cine-storyboard";
  }
  return "cine-storyboard";
}

export function resolveMotionTemplateKey(params: {
  url: URL;
  config: StoreConfig;
  effectiveTemplate: string;
  categoryText?: string;
}): NicheMotionTemplate | null {
  const templateParam =
    params.url.searchParams.get("template") ||
    params.url.searchParams.get("theme") ||
    params.url.searchParams.get("themeFolder");
  const fromTemplate = matchNicheFromValue(params.effectiveTemplate);
  if (
    (templateParam ||
      fromTemplate === "maison_bento" ||
      fromTemplate === "nars_atelier" ||
      fromTemplate === "streetwear_3d" ||
      fromTemplate === "forme_hoodies" ||
      fromTemplate === "handbags_pedestal" ||
      fromTemplate === "eyewear_one_frame" ||
      fromTemplate === "sole_bento" ||
      fromTemplate === "atelier_editorial" ||
      fromTemplate === "muse_salon" ||
      fromTemplate === "nars_single_screen" ||
      fromTemplate === "streetwear_3d_slider" ||
      fromTemplate === "cosmos_footwear" ||
      fromTemplate === "brume_skincare") &&
    fromTemplate &&
    fromTemplate !== "editorial"
  ) {
    return fromTemplate;
  }

  const nicheParam = params.url.searchParams.get("niche");
  if (nicheParam) {
    return getNichePreset(nicheParam).motionTemplate;
  }

  const showcaseParam = params.url.searchParams.get("showcase");
  const cfg = params.config as ConfigWithTemplates;

  // 1. Explicit storefront template (if not cosmos_boutique or auto_motion)
  if (fromTemplate && fromTemplate !== "editorial") {
    return fromTemplate;
  }

  // 2. Explicit ?showcase= URL override
  if (showcaseParam) {
    const fromShowcase = matchNicheFromValue(showcaseParam);
    if (fromShowcase) return fromShowcase;
  }

  // 3. Saved niche / showcase style when no ?template= override forces cosmos/auto
  if (!templateParam) {
    const styleCandidate =
      cfg.productShowcaseStyle ||
      (typeof cfg.themeSettings?.productShowcaseStyle === "string" ? cfg.themeSettings.productShowcaseStyle : undefined);
    if (styleCandidate && styleCandidate !== "auto_motion" && styleCandidate !== "grid") {
      const fromStyle = matchNicheFromValue(styleCandidate);
      if (fromStyle) return fromStyle;
    }

    if (params.categoryText) {
      const fromKeywords = matchNicheFromKeywords(params.categoryText);
      if (fromKeywords) return fromKeywords;
    }

    if (cfg.storeSector) {
      const fromSector = matchNicheFromValue(cfg.storeSector);
      if (fromSector && fromSector !== "editorial") return fromSector;
      return getNichePreset(cfg.storeSector).motionTemplate;
    }
  }

  return "editorial";
}

export function buildMotionPayload(params: {
  template: NicheMotionTemplate;
  config: StoreConfig;
  content: StoreFrontContent;
  locale: string;
  url: URL;
  href: (path: string) => string;
  products: ProductList[];
  primaryProduct?: ProductDetail | Product | null;
  landingImages?: string[];
  productRoute?: "landing" | "product";
  quantityBundles?: QuantityBundlesConfig | null;
  scarcityOffer?: ScarcityOfferConfig | null;
}): Record<string, unknown> {
  const { template, config, content, locale, url, href, products, primaryProduct, landingImages = [], productRoute = "landing", quantityBundles = null, scarcityOffer = null } = params;
  const cfg = config as ConfigWithTemplates;
  const routeFor = (handle: string) =>
    href(productRoute === "landing" ? storefrontPath("landing", { slug: handle }) : storefrontPath("product", { handle }));

  if (template === "vitrine") {
    const listForVitrine = products.length > 0
      ? products
      : primaryProduct
        ? [primaryProduct as unknown as ProductList]
        : [];
    return {
      products: listForVitrine.map((product) => ({ product, href: routeFor(product.handle) })),
      labels: {
        all: content.allProductsSection,
        featured: content.featuredSection,
        newArrivals: content.newArrivalsSection,
        bestSellers: content.bestSellersSection,
        order: content.formSubmit,
        details: content.productDescriptionTitle,
        close: content.staircaseCloseQuickShop,
        previous: content.staircasePrevAria,
        next: content.staircaseNextAria,
        quantity: content.formDeliverySection,
        options: content.productDescriptionTitle,
        showroom: content.navProducts,
      },
    };
  }

  if (template === "solene") {
    const primarySolene = primaryProduct
      ? [{
          id: primaryProduct.id,
          name: primaryProduct.name,
          price: getProductView(primaryProduct as ProductDetail).basePrice,
          image: primaryProduct.images[0] ? imageSource(primaryProduct.images[0].url, config.media, 900) : null,
          sizes: primaryProduct.variantOptions?.find((opt) => /size|taille|مقاس/i.test(opt.name))?.values.slice(0, 5).map((v) => v.value),
        }]
      : [];
    const rest = products
      .filter((p) => p.id !== primaryProduct?.id)
      .map((product) => ({
        id: product.id,
        name: product.name,
        price: getProductListView(product).basePrice,
        image: product.coverImage ? imageSource(product.coverImage.url, config.media, 900) : null,
        sizes: product.variantOptions?.find((opt) => /size|taille|مقاس/i.test(opt.name))?.values.slice(0, 5).map((v) => v.value),
      }));
    return { products: [...primarySolene, ...rest] };
  }

  if (
    template === "watch_box" ||
    template === "trousseau" ||
    template === "appliances" ||
    template === "skincare" ||
    template === "nails" ||
    template === "fitness"
  ) {
    const primaryEntry = primaryProduct
      ? [{
          id: primaryProduct.id,
          name: primaryProduct.name,
          price: getProductView(primaryProduct as ProductDetail).basePrice,
          comparePrice: primaryProduct.compareAtPrice ?? undefined,
          image: landingImages[0] ?? (primaryProduct.images[0] ? imageSource(primaryProduct.images[0].url, config.media, 900) : null),
          images: [
            ...landingImages,
            ...primaryProduct.images.map((img) => imageSource(img.url, config.media, 900)),
          ].filter((img, idx, arr): img is string => Boolean(img) && arr.indexOf(img) === idx),
          variantId: getProductView(primaryProduct as ProductDetail).defaultVariant?.id ?? null,
          href: routeFor(primaryProduct.handle),
          capacities: template === "appliances" || template === "fitness"
            ? primaryProduct.variantOptions?.find((opt) => /size|weight|pack|serving|capacity|storage|edition|سعة|حجم|وزن|نكهة|ذاكرة/i.test(opt.name))?.values.slice(0, 4).map((v) => v.value)
            : undefined,
          flavors: template === "fitness"
            ? primaryProduct.variantOptions?.find((opt) => /flavor|flavour|taste|saveur|نكهة|طعم/i.test(opt.name))?.values.slice(0, 4).map((v) => v.value)
            : undefined,
        }]
      : [];
    const rest = products
      .filter((p) => p.id !== primaryProduct?.id)
      .map((product) => ({
        id: product.id,
        name: product.name,
        price: getProductListView(product).basePrice,
        comparePrice: product.compareAtPrice ?? undefined,
        image: product.coverImage ? imageSource(product.coverImage.url, config.media, 900) : null,
        href: routeFor(product.handle),
        capacities: template === "appliances" || template === "fitness"
          ? product.variantOptions?.find((opt) => /size|weight|pack|serving|capacity|storage|edition|سعة|حجم|وزن|نكهة|ذاكرة/i.test(opt.name))?.values.slice(0, 4).map((v) => v.value)
          : undefined,
        flavors: template === "fitness"
          ? product.variantOptions?.find((opt) => /flavor|flavour|taste|saveur|نكهة|طعم/i.test(opt.name))?.values.slice(0, 4).map((v) => v.value)
          : undefined,
      }));
    return { products: [...primaryEntry, ...rest] };
  }

  if (
    template === "apparel" ||
    template === "perfumes" ||
    template === "footwear" ||
    template === "kids_baby" ||
    template === "robe_blanche" ||
    template === "gifts_boxes" ||
    template === "cosmetics_makeup" ||
    template === "tech_showcase"
  ) {
    const list = products.map((p) => {
      const colorOpt = p.variantOptions?.find((opt) => /color|colour|couleur|لون|اللون/i.test(opt.name));
      const colors = colorOpt?.values.slice(0, 6).map((v) => ({
        label: v.value,
        hex: resolveColorHex(v.value, "var(--clr-primary)"),
      }));
      return {
        id: p.id,
        name: p.name,
        price: getProductListView(p).basePrice,
        comparePrice: p.compareAtPrice ?? undefined,
        images: p.coverImage ? [imageSource(p.coverImage.url, config.media, 900)].filter(Boolean) as string[] : [],
        href: routeFor(p.handle),
        colors: colors && colors.length > 0 ? colors : undefined,
      };
    });
    if (list.length === 0 && primaryProduct) {
      const colorOpt = primaryProduct.variantOptions?.find((opt) => /color|colour|couleur|لون|اللون/i.test(opt.name));
      const colors = colorOpt?.values.slice(0, 6).map((v) => ({
        label: v.value,
        hex: resolveColorHex(v.value, "var(--clr-primary)"),
      }));
      list.push({
        id: primaryProduct.id,
        name: primaryProduct.name,
        price: getProductView(primaryProduct as ProductDetail).basePrice,
        comparePrice: primaryProduct.compareAtPrice ?? undefined,
        images: primaryProduct.images.map((img) => imageSource(img.url, config.media, 900)).filter(Boolean) as string[],
        href: routeFor(primaryProduct.handle),
        colors: colors && colors.length > 0 ? colors : undefined,
      });
    }
    return { products: list };
  }

  if (template === "dropso") {
    const dropsoProducts = products.map((product) => ({
      id: product.id,
      name: product.name,
      price: getProductListView(product).basePrice,
      comparePrice: product.compareAtPrice ?? undefined,
      image: product.coverImage ? imageSource(product.coverImage.url, config.media, 900) : null,
      href: routeFor(product.handle),
    }));
    const primaryView = primaryProduct ? getProductView(primaryProduct as ProductDetail) : null;
    const primaryPayload = primaryProduct && primaryView
      ? {
          id: primaryProduct.id,
          name: primaryProduct.name,
          price: primaryView.basePrice,
          comparePrice: primaryProduct.compareAtPrice ?? undefined,
          image: landingImages[0] ?? (primaryProduct.images[0] ? imageSource(primaryProduct.images[0].url, config.media, 900) : null),
          description: primaryProduct.description ?? null,
          variantId: primaryView.defaultVariant?.id ?? null,
        }
      : dropsoProducts[0] ?? null;
    const social = cfg.social;
    return {
      products: dropsoProducts,
      primaryProduct: primaryPayload,
      crossSellProduct: dropsoProducts.find((p) => p.id !== primaryProduct?.id) ?? dropsoProducts[1] ?? null,
      storeName: config.name,
      homeHref: href("/"),
      catalogHref: href(storefrontPath("catalog")),
      socialLinks: {
        whatsapp: storeWhatsApp({ config, content }, primaryProduct ? { kind: "product", product: primaryProduct.name, url: url.href } : { kind: "general", url: url.href })?.href ?? null,
        facebook: social?.facebookUrl ?? social?.facebook ?? null,
        instagram: social?.instagramUrl ?? social?.instagram ?? null,
        tiktok: social?.tiktokUrl ?? social?.tiktok ?? null,
        snapchat: social?.snapchatUrl ?? social?.snapchat ?? null,
      },
    };
  }

  if (template === "urban_studio") {
    return {
      data: buildUrbanStudioShowcaseData(products, config.media, primaryProduct ?? null, landingImages),
    };
  }

  if (template === "velvetica") {
    return {
      data: buildVelveticaShowcaseData(products, config.media, content, primaryProduct ?? null, landingImages),
      storeName: config.name,
      homeHref: href("/"),
      catalogHref: href(storefrontPath("catalog")),
      searchHref: href(storefrontPath("search")),
    };
  }

  if (template === "hale" && primaryProduct) {
    const view = getProductView(primaryProduct as ProductDetail);
    const images = [
      ...landingImages,
      ...primaryProduct.images.map((img) => imageSource(img.url, config.media, 900)),
    ].filter((img, idx, arr): img is string => Boolean(img) && arr.indexOf(img) === idx).slice(0, 8);
    return {
      product: {
        id: primaryProduct.id,
        name: primaryProduct.name,
        price: formatCurrency(view.basePrice, config.currencySymbol, locale),
        currency: config.currencySymbol,
        images,
      },
    };
  }

  if (template === "maison_bento" || template === "nars_atelier" || template === "streetwear_3d" || template === "streetwear_3d_slider" || template === "cosmos_footwear" || template === "brume_skincare" || template === "forme_hoodies" || template === "handbags_pedestal" || template === "eyewear_one_frame" || template === "sole_bento" || template === "atelier_editorial" || template === "muse_salon" || template === "nars_single_screen") {
    const view = primaryProduct ? getProductView(primaryProduct as ProductDetail) : null;
    const nichePreset = resolveStoreNichePreset(url, config);
    const filteredOptions = primaryProduct
      ? filterOptionsForNiche(primaryProduct.variantOptions ?? [], nichePreset.optionSchema)
      : [];
    const primaryImages = primaryProduct
      ? [
          ...landingImages,
          ...primaryProduct.images.map((img) => imageSource(img.url, config.media, 900)),
        ].filter((img, idx, arr): img is string => Boolean(img) && arr.indexOf(img) === idx)
      : [];
    const catalogItems = products.slice(0, 24).map((p) => {
      const pExt = p as ProductList & { categoryName?: string | null; categorySlug?: string | null; category?: { name?: string; slug?: string } | null };
      return {
        id: p.id,
        name: p.name,
        price: getProductListView(p).basePrice,
        comparePrice: p.compareAtPrice ?? undefined,
        image: p.coverImage ? imageSource(p.coverImage.url, config.media, 900) : null,
        categoryName: pExt.category?.name ?? pExt.categoryName ?? null,
        categorySlug: pExt.category?.slug ?? pExt.categorySlug ?? p.categoryId ?? null,
        href: routeFor(p.handle),
      };
    });
    return {
      nicheKey: nichePreset.key,
      motionMode:
        template === "streetwear_3d"
          ? resolveStreetwear3dMotionMode(url, config)
          : resolveNarsMotionMode(url, config),
      storeName: config.name,
      homeHref: href("/"),
      catalogHref: href(storefrontPath("catalog")),
      quantityBundles,
      scarcityOffer,
      product: primaryProduct && view
        ? {
            id: primaryProduct.id,
            name: primaryProduct.name,
            price: view.basePrice,
            comparePrice: primaryProduct.compareAtPrice ?? undefined,
            images: primaryImages,
            description: primaryProduct.descriptionPlain ?? primaryProduct.description ?? undefined,
            reviewStats: (primaryProduct as ProductDetail).reviewStats ?? null,
            variantOptions: filteredOptions.map((opt) => ({
              name: opt.name,
              values: opt.values.map((v) => ({
                value: v.value,
                hexColor: v.hexColor ?? null,
              })),
            })),
            variants: primaryProduct.variants.map((v) => {
              const vImg = v.imageId ? primaryProduct.images.find((img) => img.id === v.imageId) : undefined;
              return {
                id: v.id,
                name: Object.values(v.variations).join(" / ") || v.sku || v.id,
                options: v.variations,
                price: v.price,
                comparePrice: v.compareAtPrice ?? undefined,
                inventory: v.inventory,
                image: vImg ? imageSource(vImg.url, config.media, 900) : null,
              };
            }),
            offers: primaryProduct.offers.map((o) => ({
              id: o.id,
              quantity: o.triggerQuantity,
              price: o.rewardUnitPrice ?? undefined,
              label: o.name,
              freeShipping: o.discountType === "free_shipping",
            })),
          }
        : null,
      products: catalogItems,
    };
  }

  if (!primaryProduct) {
    return {};
  }
  const view = getProductView(primaryProduct as ProductDetail);
  const nichePreset = resolveStoreNichePreset(url, config);
  const filteredOptions = filterOptionsForNiche(primaryProduct.variantOptions ?? [], nichePreset.optionSchema);
  const images = [
    ...landingImages,
    ...primaryProduct.images.map((img) => imageSource(img.url, config.media, 900)),
  ].filter((img, idx, arr): img is string => Boolean(img) && arr.indexOf(img) === idx);
  return {
    quantityBundles,
    scarcityOffer,
    product: {
      id: primaryProduct.id,
      name: primaryProduct.name,
      price: view.basePrice,
      comparePrice: primaryProduct.compareAtPrice ?? undefined,
      images,
      description: primaryProduct.descriptionPlain ?? primaryProduct.description ?? undefined,
      reviewStats: (primaryProduct as ProductDetail).reviewStats ?? null,
      variantOptions: filteredOptions.map((opt) => ({
        name: opt.name,
        values: opt.values.map((v) => ({
          value: v.value,
          hexColor: v.hexColor ?? null,
        })),
      })),
      variants: primaryProduct.variants.map((v) => ({
        id: v.id,
        name: Object.values(v.variations).join(" / ") || v.sku || v.id,
        options: v.variations,
        price: v.price,
        inventory: v.inventory,
      })),
      offers: primaryProduct.offers.map((o) => ({
        id: o.id,
        quantity: o.triggerQuantity,
        price: o.rewardUnitPrice ?? undefined,
        label: o.name,
        freeShipping: o.discountType === "free_shipping",
      })),
    },
    products: products.slice(0, 24).map((p) => {
      const pExt = p as ProductList & { categoryName?: string | null; categorySlug?: string | null; category?: { name?: string; slug?: string } | null };
      const img = p.coverImage ? imageSource(p.coverImage.url, config.media, 900) : null;
      return {
        id: p.id,
        name: p.name,
        price: getProductListView(p).basePrice,
        comparePrice: p.compareAtPrice ?? undefined,
        image: img,
        images: img ? [img] : [],
        categoryName: pExt.category?.name ?? pExt.categoryName ?? null,
        categorySlug: pExt.category?.slug ?? pExt.categorySlug ?? p.categoryId ?? null,
        href: routeFor(p.handle),
      };
    }),
  };
}
