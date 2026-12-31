import {
  FRAMER_MOTION_BADGE,
  type MotionBadgeLabel,
  type MotionShowcaseComponentName,
} from "./showcase-resolver";

export const SOLENE_TEMPLATE_SLUG = "solene-3d-ring-lookbook" as const;

export const STOREFRONT_TEMPLATES = [
  "brume_skincare",
  "cosmos_footwear",
  "streetwear_3d_slider",
  "maison_bento",
  "nars_single_screen",
  "muse_salon",
  "atelier_editorial",
  "sole_bento",
  "handbags_pedestal",
  "forme_hoodies",
  "streetwear_3d",
  "nars_atelier",
  "eyewear_one_frame",
  "cosmos_boutique",
  "vitrine_360_showroom",
  "hale_editorial_tryon",
  "solene_3d_ring",
  "urban_studio_editorial",
  "velvetica_dark_lookbook",
  "dropso_editorial_dtc",
  "auto_motion",
] as const;

export type StorefrontTemplateKey = (typeof STOREFRONT_TEMPLATES)[number];

export const DEFAULT_STOREFRONT_TEMPLATE: StorefrontTemplateKey = "auto_motion";

export const STOREFRONT_MOTION_MODES = ["cine-storyboard", "editorial", "3d-stage"] as const;

export type StorefrontMotionMode = (typeof STOREFRONT_MOTION_MODES)[number];

export const DEFAULT_STOREFRONT_MOTION_MODE: StorefrontMotionMode = "cine-storyboard";

export function normalizeStorefrontMotionMode(value: unknown): StorefrontMotionMode {
  if (typeof value !== "string") return DEFAULT_STOREFRONT_MOTION_MODE;
  const normalized = value.trim().toLowerCase();
  if (normalized === "editorial") return "editorial";
  if (normalized === "3d-stage" || normalized === "3d_stage" || normalized === "3d") {
    return "3d-stage";
  }
  if (normalized === "cine-storyboard" || normalized === "storyboard" || normalized === "cine_storyboard") {
    return "cine-storyboard";
  }
  return DEFAULT_STOREFRONT_MOTION_MODE;
}

export type ProductImageStagePreset =
  | "velvet-spotlight"
  | "orbit-3d"
  | "lookbook-3-4"
  | "geometric-crisp"
  | "dtc-minimal"
  | "maison-bento"
  | "nars-atelier"
  | "streetwear-3d"
  | "streetwear-3d-slider"
  | "cosmos-footwear"
  | "brume-skincare"
  | "forme-hoodies"
  | "handbags-pedestal"
  | "eyewear-one-frame"
  | "sole-bento"
  | "atelier-editorial"
  | "muse-salon"
  | "nars-single-screen";

export interface StorefrontTemplateMeta {
  key: StorefrontTemplateKey;
  previewParam: string;
  stagePreset: ProductImageStagePreset;
  label: { ar: string; fr: string; en: string };
  description: { ar: string; fr: string; en: string };
  direction: { ar: "rtl"; fr: "ltr"; en: "ltr" };
  motionEnabled: true;
  motionComponent: MotionShowcaseComponentName;
  motionBadge: MotionBadgeLabel;
}

export const STOREFRONT_TEMPLATE_REGISTRY: Record<StorefrontTemplateKey, StorefrontTemplateMeta> = {
  cosmos_boutique: {
    key: "cosmos_boutique",
    previewParam: "cosmos_boutique",
    stagePreset: "geometric-crisp",
    label: {
      ar: "كوزموس الجزائر — البوتيك الشامل",
      fr: "Cosmos Algérie — Boutique Complète",
      en: "Cosmos Algérie Full Boutique Hub",
    },
    description: {
      ar: "واجهة بوتيك متكاملة متعددة الأقسام للكتالوجات العامة.",
      fr: "Vitrine boutique complète pour un catalogue général.",
      en: "Full boutique hub storefront for general catalogs.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
    motionEnabled: true,
    motionComponent: "EditorialShowcaseMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  auto_motion: {
    key: "auto_motion",
    previewParam: "auto_motion",
    stagePreset: "dtc-minimal",
    label: {
      ar: "بوتيك الحركة الذكي حسب الفئة",
      fr: "Boutique Motion Adaptative",
      en: "Category-Adaptive Framer Motion Boutique",
    },
    description: {
      ar: "يفعّل عروض Framer Motion تلقائياً حسب فئة كل منتج.",
      fr: "Active automatiquement les vitrines Framer Motion selon la catégorie.",
      en: "Automatically activates category-adaptive Framer Motion showcases per product.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
    motionEnabled: true,
    motionComponent: "EditorialShowcaseMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  hale_editorial_tryon: {
    key: "hale_editorial_tryon",
    previewParam: "hale",
    stagePreset: "lookbook-3-4",
    label: {
      ar: "HALE — العرض التحريري وتجربة الإطلالة",
      fr: "HALE — Rail Éditorial & Essayage Virtuel",
      en: "HALE Editorial Rail & Virtual Try-On",
    },
    description: {
      ar: "عرض أزياء تحريري مع سكة مائلة وتجربة الإطلالة.",
      fr: "Présentation éditoriale avec rail incliné et essayage virtuel.",
      en: "Editorial presentation with angled rail and virtual try-on.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
    motionEnabled: true,
    motionComponent: "HaleEditorialTryOnMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  vitrine_360_showroom: {
    key: "vitrine_360_showroom",
    previewParam: "vitrine",
    stagePreset: "orbit-3d",
    label: {
      ar: "قالب VITRINE 360° البانورامي",
      fr: "VITRINE 360° — Showroom Panoramique",
      en: "VITRINE 360° Panoramic Boutique Showroom",
    },
    description: {
      ar: "صالة عرض بانورامية تنظم المنتجات النشطة على أربعة جدران كحد أقصى.",
      fr: "Showroom panoramique qui répartit les produits actifs sur quatre murs.",
      en: "Panoramic showroom that arranges active products across up to four walls.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
    motionEnabled: true,
    motionComponent: "Vitrine360ShowroomMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  solene_3d_ring: {
    key: "solene_3d_ring",
    previewParam: "solene",
    stagePreset: "orbit-3d",
    label: {
      ar: "قالب Solène — الحلقة ثلاثية الأبعاد وعجلة تنسيق الإطلالات",
      fr: "Solène — Anneau 3D et Roue d'Assortiment",
      en: "Solène 3D Orbital Ring & Mood Wheel Lookbook",
    },
    description: {
      ar: "حلقة ثلاثية الأبعاد تدور بالخاتم، وعجلة تنسيق تجمع 5–8 إطلالات من المنتجات الحالية مع صورة نموذج وصورة مصغرة للإطلالة و2–4 منتجات مرتبطة.",
      fr: "Anneau 3D qui tourne sur la bague, et une roue d'assortiment qui regroupe 5–8 looks à partir des produits existants avec photo mannequin, vignette look et 2–4 produits liés.",
      en: "3D ring orbiting the band, plus a lookbook wheel that groups 5–8 looks from existing products with model photo, outfit thumbnail, and 2–4 linked products.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
    motionEnabled: true,
    motionComponent: "Solene3DRingLookbookMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  urban_studio_editorial: {
    key: "urban_studio_editorial",
    previewParam: "urban-studio",
    stagePreset: "geometric-crisp",
    label: {
      ar: "قالب URBAN STUDIO — القصص التفاعلية، العلاّقة المقوّسة، تنسيق الإطلالات، وعجلة الأحذية",
      fr: "URBAN STUDIO — Stories Shoppables, Rail Courbé, Lookbook & Roue Chaussures",
      en: "URBAN STUDIO — Shoppable Stories, Curved Rail, Try-the-Look & Footwear Wheel",
    },
    description: {
      ar: "عرض تحريري أبيض وأسود مع قصص تفاعلية، علاّقة ملابس مقوّسة، تنسيق إطلالات بـ 3 قطع، علاّقة حقائب وإكسسوارات، وعجلة أحذية ثلاثية الأبعاد.",
      fr: "Vitrine éditoriale #FFFFFF / #EBECEE / #111111 avec stories shoppables, rail courbé, looks 3 pièces, rail sacs et roue chaussures 3D.",
      en: "Crisp #FFFFFF / #EBECEE / #111111 editorial storefront with shoppable stories, curved apparel rail, 3-piece Try-the-Look bundles, straight accessories rail, and 3D footwear thumb-wheel.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
    motionEnabled: true,
    motionComponent: "UrbanStudioStorefrontMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  velvetica_dark_lookbook: {
    key: "velvetica_dark_lookbook",
    previewParam: "velvetica",
    stagePreset: "velvet-spotlight",
    label: {
      ar: "قالب Velvetica Studio — منصة الإطلالات الليلية والتركيز البصري",
      fr: "Velvetica Studio — Lookbook Nocturne & Contraste",
      en: "Velvetica Studio — Dark Editorial Lookbook",
    },
    description: {
      ar: "منصة إطلالات ليلية بخلفية فحمية #191919 وبطاقات داكنة #242424 مع تنسيق إطلالات من 3 قطع وشريط مكملات أبيض #FFFFFF.",
      fr: "Lookbook nocturne #191919 / #242424 avec silhouettes 3 pièces (Vernissage, Journée Studio, Édition Urbaine) et bande blanche complémentaire #FFFFFF.",
      en: "Matte-charcoal #191919 / #242424 editorial lookbook with 3-piece outfits (Gallery Opening, Studio Day, The City Edit) and a crisp #FFFFFF complementary strip.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
    motionEnabled: true,
    motionComponent: "VelveticaDarkLookbookMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  dropso_editorial_dtc: {
    key: "dropso_editorial_dtc",
    previewParam: "dropso",
    stagePreset: "dtc-minimal",
    label: {
      ar: "قالب DROPSO التحريري — بطاقة الخدش، باقات الكميات، والتقييمات المصورة",
      fr: "DROPSO Éditorial DTC — Carte à Gratter, Packs Quantité & Avis Photos",
      en: "DROPSO Editorial DTC — Scratch-Off, Quantity Breaks & Photo Reviews",
    },
    description: {
      ar: "قالب تحريري عالي التحويل بخلفية بيضاء نقية #FFFFFF مع إبرازات باستيل (#FCE7F3 / #DBEAFE)، بطاقة خدش ترحيبية، باقات كميات 3 مستويات، وتقييمات مصورة.",
      fr: "Vitrine éditoriale haute conversion #FFFFFF / #F7F7F7 / #0A0A0A avec accents pastel (#FCE7F3 / #DBEAFE), carte à gratter, packs quantité 3 niveaux et avis photos.",
      en: "High-converting #FFFFFF / #F7F7F7 / #0A0A0A editorial DTC template with pastel accents (#FCE7F3 / #DBEAFE), welcome scratch-off, 3-tier quantity breaks, and photo reviews.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
    motionEnabled: true,
    motionComponent: "DropsoEditorialDtcMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  maison_bento: {
    key: "maison_bento",
    previewParam: "maison-bento",
    stagePreset: "maison-bento",
    label: {
      ar: "قالب Maison Bento — شبكة بينتو ومنصة عرض متعددة الزوايا",
      fr: "Maison Bento — Grille Bento & Scène Multi-Angles",
      en: "Maison Bento — Bento Grid & Multi-Angle Product Stage",
    },
    description: {
      ar: "قالب تحريري دافئ (#F6F4EF / #18181B) بشبكة بينتو غير متماثلة، منصة عرض 4 زوايا للمنتج، ونموذج طلب مباشر COD.",
      fr: "Vitrine éditoriale chaude (#F6F4EF / #18181B) avec grille bento asymétrique, scène produit 4 angles et commande COD.",
      en: "Warm editorial (#F6F4EF / #18181B) storefront with asymmetric bento grid, 4-angle product stage, and direct COD checkout.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
    motionEnabled: true,
    motionComponent: "MaisonBentoMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  nars_atelier: {
    key: "nars_atelier",
    previewParam: "nars-atelier",
    stagePreset: "nars-atelier",
    label: {
      ar: "أتيليه نارس — واجهة الجمال الفاخرة ذات العرض الواحد",
      fr: "Nars Atelier — Beauté Suisse Éditoriale",
      en: "Nars Atelier — Luxury Single-Viewport Beauty",
    },
    description: {
      ar: "واجهة تجميل سويسرية نقية (#FFFFFF / #0A0A0A) بعرض واحد متكامل، منتقي درجات الألوان، تقييمات مصورة، ونموذج طلب مباشر COD.",
      fr: "Vitrine beauté suisse (#FFFFFF / #0A0A0A) plein écran avec sélecteur de teintes, avis photos et commande COD directe.",
      en: "Swiss editorial beauty storefront (#FFFFFF / #0A0A0A) in a single-viewport stage with shade swatches, photo reviews, and direct COD checkout.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
    motionEnabled: true,
    motionComponent: "NarsAtelierMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  brume_skincare: {
    key: "brume_skincare",
    previewParam: "brume-skincare",
    stagePreset: "brume-skincare",
    label: {
      ar: "بروم — العناية الفاخرة بالبشرة",
      fr: "BRUME — Soins de la Peau",
      en: "BRUME — Luxury Skincare",
    },
    description: {
      ar: "واجهة عناية بالبشرة فاخرة لستة مستحضرات بخلفيات جوية متغيرة، شريط مصغرات سفلي مع تشغيل/إيقاف، درج سلة مع شريط التوصيل المجاني، وأقسام تحريرية مع COD لـ 69 ولاية.",
      fr: "Boutique soins du visage éditoriale à 6 soins, arrière-plans atmosphériques, lecture/pause, tiroir panier avec seuil livraison gratuite et COD 69 wilayas.",
      en: "Editorial skincare storefront for 6 ritual slots with atmospheric palettes, play/pause carousel, slide-out bag with free-delivery threshold, and 69-Wilaya COD.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
    motionEnabled: true,
    motionComponent: "BrumeSkincareMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  cosmos_footwear: {
    key: "cosmos_footwear",
    previewParam: "cosmos-footwear",
    stagePreset: "cosmos-footwear",
    label: {
      ar: "كوزموس — متجر الأحذية الفاخرة",
      fr: "COSMOS — Chaussures Premium",
      en: "COSMOS — Premium Footwear",
    },
    description: {
      ar: "متجر أحذية فاخر مستوحى من تجربة التسوق وتصفح المجموعات مع شريط إعلانات، قائمة ميغا، بحث وفرز وتصفية، مفضلة وسلة، وCOD لـ 69 ولاية.",
      fr: "Boutique chaussures premium avec barre promo, méga-menu, recherche/tri/filtres, favoris, panier et paiement COD sur 69 wilayas.",
      en: "Premium footwear storefront with promo bar, mega-menu categories, search/sort/filters, favorites, bag drawer, and 69-Wilaya COD checkout.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
    motionEnabled: true,
    motionComponent: "CosmosFootwearMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  streetwear_3d_slider: {
    key: "streetwear_3d_slider",
    previewParam: "streetwear-3d-slider",
    stagePreset: "streetwear-3d-slider",
    label: {
      ar: "ستريت وير 3D سلايدر — عرض الهوديات التفاعلي",
      fr: "Streetwear 3D Slider — Scène Hoodies",
      en: "Streetwear 3D Slider — Interactive Hoodie Stage",
    },
    description: {
      ar: "واجهة ستريت وير بشاشة واحدة ومنزلق ثلاثي الأبعاد لا نهائي لـ 6 ألوان هوديات (OBSIDIAN / BONE / STONE / FOREST / SAND / CRIMSON) مع درج سلة منزلق ونموذج COD لـ 69 ولاية.",
      fr: "Vitrine streetwear plein écran avec slider 3D infini à 6 coloris (OBSIDIAN / BONE / STONE / FOREST / SAND / CRIMSON), tiroir panier et commande COD 69 wilayas.",
      en: "Single-screen streetwear showcase with infinite 3D horizontal hoodie slider (OBSIDIAN / BONE / STONE / FOREST / SAND / CRIMSON), slide-out bag drawer, and 69-Wilaya COD.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
    motionEnabled: true,
    motionComponent: "Streetwear3dSliderMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  streetwear_3d: {
    key: "streetwear_3d",
    previewParam: "streetwear-3d",
    stagePreset: "streetwear-3d",
    label: {
      ar: "ستريت وير 3D — منصة العرض التفاعلية",
      fr: "Streetwear 3D — Scène Interactive",
      en: "Streetwear 3D — Interactive 3D Stage",
    },
    description: {
      ar: "منصة عرض ثلاثية الأبعاد تفاعلية لأزياء الستريت وير (#090A0D / #CCFF00) مع تدوير القطع، منتقي المقاسات والقطع، ونموذج طلب مباشر COD.",
      fr: "Scène 3D interactive streetwear (#090A0D / #CCFF00) avec rotation produit, sélection tailles/couleurs et commande COD directe.",
      en: "Interactive 3D streetwear stage (#090A0D / #CCFF00) with orbital product inspection, size/color quick-select, and direct COD checkout.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
    motionEnabled: true,
    motionComponent: "Streetwear3dMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  forme_hoodies: {
    key: "forme_hoodies",
    previewParam: "forme-hoodies",
    stagePreset: "forme-hoodies",
    label: {
      ar: "فورم هوديز — منصة عرض 3D أفقية",
      fr: "Forme Hoodies — Scène 3D Horizontale",
      en: "Forme Hoodies — Horizontal 3D Stage",
    },
    description: {
      ar: "واجهة عرض ثلاثية الأبعاد أفقية للهوديز الفاخرة (#F7F6F3 / #111111 / #8B1E24) مع 4 زوايا تفاعلية، منتقي المقاسات والألوان، وحزم التوفير COD.",
      fr: "Scène 3D horizontale pour hoodies premium (#F7F6F3 / #111111 / #8B1E24) avec 4 angles interactifs, sélection tailles/coloris et commande COD directe.",
      en: "Horizontal 3D hoodie stage (#F7F6F3 / #111111 / #8B1E24) with 4 interactive angles, size/colorway quick-select, bundle builder, and direct COD checkout.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
    motionEnabled: true,
    motionComponent: "FormeHoodiesMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  handbags_pedestal: {
    key: "handbags_pedestal",
    previewParam: "handbags-pedestal",
    stagePreset: "handbags-pedestal",
    label: {
      ar: "منصة الحقائب الفاخرة — عرض سينمائي متتابع",
      fr: "Handbags Pedestal — Scène Cinématique Luxe",
      en: "Handbags Pedestal — Luxury Cine-Stage",
    },
    description: {
      ar: "منصة عرض حجرية دافئة (#F5EFE6 / #FFFDF9 / #C46D45) للحقائب الفاخرة مع انتقالات سينمائية متعددة الزوايا، منتقي الألوان والأحجام، وطلب COD مباشر.",
      fr: "Piédestal minéral chaud (#F5EFE6 / #FFFDF9 / #C46D45) pour sacs de luxe avec transitions cinématiques multi-angles, choix coloris/formats et commande COD.",
      en: "Warm stone pedestal (#F5EFE6 / #FFFDF9 / #C46D45) for luxury handbags with sequential multi-angle cine-stage transitions, colorway/size quick-select, and direct COD checkout.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
    motionEnabled: true,
    motionComponent: "HandbagsPedestalMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  eyewear_one_frame: {
    key: "eyewear_one_frame",
    previewParam: "eyewear-one-frame",
    stagePreset: "eyewear-one-frame",
    label: {
      ar: "نظارات ون فريم — تبديل الستايل",
      fr: "Eyewear One Frame — Style-Switch",
      en: "Eyewear One Frame — Style-Switch Stage",
    },
    description: {
      ar: "استوديو نظارات أبيض نقي (#FFFFFF / #F8F8F7 / #111111) مع تبديل فوري للستايل (DEFAULT / BUSINESS / STREET / ACTIVE / COUTURE)، زوايا متعددة بدون قص، وطلب COD مباشر.",
      fr: "Studio optique épuré (#FFFFFF / #F8F8F7 / #111111) avec sélecteur de style (DEFAULT / BUSINESS / STREET / ACTIVE / COUTURE), vues multi-angles nettes et commande COD.",
      en: "Crisp studio eyewear stage (#FFFFFF / #F8F8F7 / #111111) with Style-Switch modes (DEFAULT / BUSINESS / STREET / ACTIVE / COUTURE), unobstructed multi-angle views, and direct COD checkout.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
    motionEnabled: true,
    motionComponent: "EyewearOneFrameMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  sole_bento: {
    key: "sole_bento",
    previewParam: "sole-bento",
    stagePreset: "sole-bento",
    label: {
      ar: "سول بينتو — عرض الأحذية المينيمالي",
      fr: "Sole Bento — Vitrine Sneakers Bento",
      en: "Sole Bento — Minimalist Sneaker Showcase",
    },
    description: {
      ar: "عرض أحذية ومنتجات في شاشة واحدة بتخطيط Bento غير متماثل (#F2F2F0 / #FFFFFF / #E5E4DF / #171717)، بطاقة مواصفات وتقييمات، عارض تفاعلي بزوايا وماكرو وملء الشاشة، وشريط موديلات سفلي مع طلب COD مباشر.",
      fr: "Vitrine sneakers mono-écran au layout Bento asymétrique (#F2F2F0 / #FFFFFF / #E5E4DF / #171717), fiche specs/avis, visionneuse multi-angles/macro/plein écran, carrousel bas et commande COD.",
      en: "Ultra-minimal single-screen sneaker showcase with asymmetric Bento layout (#F2F2F0 / #FFFFFF / #E5E4DF / #171717), specs/reviews card, interactive multi-angle/macro/fullscreen viewer, bottom model carousel, and direct COD checkout.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
    motionEnabled: true,
    motionComponent: "SoleBentoMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  atelier_editorial: {
    key: "atelier_editorial",
    previewParam: "atelier-editorial",
    stagePreset: "atelier-editorial",
    label: {
      ar: "أتيليه التحريري — عرض الحقائب الفاخرة",
      fr: "Atelier Éditorial — Vitrine Maroquinerie",
      en: "Atelier Editorial — Luxury Handbag Magazine",
    },
    description: {
      ar: "واجهة حقائب فاخرة بطابع مجلة أزياء تحريرية (#FAF8F5 / #FFFFFF / #EFECE6 / #181615) مع وضعَي Editorial وCollection، زوايا متعددة للحرفية والتفاصيل بدون قص أو نصوص فوق الصور، وطلب COD مباشر.",
      fr: "Vitrine maroquinerie façon magazine éditorial (#FAF8F5 / #FFFFFF / #EFECE6 / #181615) avec modes Editorial et Collection, vues multi-angles nettes sans recadrage ni texte superposé, et commande COD.",
      en: "Single-screen fashion-magazine luxury handbag showcase (#FAF8F5 / #FFFFFF / #EFECE6 / #181615) with Editorial & Collection modes, uncropped multi-angle craftsmanship views, and direct COD checkout.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
    motionEnabled: true,
    motionComponent: "AtelierEditorialMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  muse_salon: {
    key: "muse_salon",
    previewParam: "muse-salon",
    stagePreset: "muse-salon",
    label: {
      ar: "ميوز صالون — واجهة الجمال والعناية",
      fr: "Muse Salon — Vitrine Beauté Bento",
      en: "Muse Salon — 3-Column Bento Beauty Studio",
    },
    description: {
      ar: "واجهة صالون تجميل وعناية فاخرة بثلاثة أعمدة Bento (#FAF7F2 / #EDE6DA / #5D6652) مع تنقل فوري بين 11 تبويباً (شعر، مناكير، عناية بالبشرة، أخصائيات، تقييمات) وطلب COD مباشر.",
      fr: "Vitrine salon beauté Bento à 3 colonnes (#FAF7F2 / #EDE6DA / #5D6652) avec navigation instantanée sur 11 onglets et commande COD directe.",
      en: "Single-screen 3-column Bento beauty & salon showcase (#FAF7F2 / #EDE6DA / #5D6652) with instant 11-tab navigation, spring transitions, and direct COD checkout.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
    motionEnabled: true,
    motionComponent: "MuseSalonMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
  nars_single_screen: {
    key: "nars_single_screen",
    previewParam: "nars-single-screen",
    stagePreset: "nars-single-screen",
    label: {
      ar: "نارس بيور ديزاير — شاشة واحدة نقية",
      fr: "Nars Pure Desire — Mono-Écran Luxe",
      en: "Nars Single Screen — Pure Desire Beauty",
    },
    description: {
      ar: "متجر مستحضرات تجميل فاخرة في شاشة واحدة بيضاء نقية (#FFFFFF / #0A0A0A) مع معرض مدمج من 4 منتجات، اختيار الدرجات، أدراج تفاصيل وسلة وإتمام طلب iOS Spring، وطلب COD مباشر.",
      fr: "Vitrine cosmétique de luxe mono-écran (#FFFFFF / #0A0A0A) avec galerie compacte de 4 produits, teintes, tiroirs coulissants iOS Spring et commande COD.",
      en: "Pure white single-screen luxury cosmetics showcase (#FFFFFF / #0A0A0A) with 4-item compact gallery, shade swatches, slide-over details/cart/checkout drawers, and direct COD.",
    },
    direction: { ar: "rtl", fr: "ltr", en: "ltr" },
    motionEnabled: true,
    motionComponent: "NarsSingleScreenMotion",
    motionBadge: FRAMER_MOTION_BADGE,
  },
};

export function isStorefrontTemplate(value: unknown): value is StorefrontTemplateKey {
  return typeof value === "string" && (STOREFRONT_TEMPLATES as readonly string[]).includes(value);
}

export function normalizeStorefrontTemplate(value: unknown): StorefrontTemplateKey {
  if (value === "hale") return "hale_editorial_tryon";
  if (value === "vitrine-360-showroom" || value === "vitrine-360") return "vitrine_360_showroom";
  if (value === "solene-3d-ring-lookbook" || value === "solene-3d-ring") return "solene_3d_ring";
  if (value === "urban-studio-editorial" || value === "urban-studio") return "urban_studio_editorial";
  if (value === "velvetica-dark-lookbook" || value === "velvetica") return "velvetica_dark_lookbook";
  if (value === "dropso-editorial-dtc" || value === "dropso") return "dropso_editorial_dtc";
  if (value === "maison-bento" || value === "maison") return "maison_bento";
  if (value === "nars-atelier" || value === "nars" || value === "beauty") return "nars_atelier";
  if (value === "brume-skincare" || value === "brume_skincare" || value === "brume") return "brume_skincare";
  if (value === "cosmos-footwear" || value === "cosmos_footwear") return "cosmos_footwear";
  if (value === "streetwear-3d-slider" || value === "streetwear_3d_slider") return "streetwear_3d_slider";
  if (value === "accessories-bento" || value === "accessories_bento") return "maison_bento";
  if (value === "gifts-atelier" || value === "gifts_atelier") return "dropso_editorial_dtc";
  if (value === "watches-chronograph" || value === "watches_chronograph") return "solene_3d_ring";
  if (value === "eyewear-optical" || value === "eyewear_optical") return "eyewear_one_frame";
  if (value === "bento-handbag" || value === "bento_handbag") return "handbags_pedestal";
  if (value === "form-minimal" || value === "form_minimal") return "forme_hoodies";
  if (value === "velvetica-luxury" || value === "velvetica_luxury") return "velvetica_dark_lookbook";
  if (value === "dropso-street" || value === "dropso_street") return "dropso_editorial_dtc";
  if (value === "soie-bento" || value === "soie_bento") return "sole_bento";
  if (value === "carry-monumental" || value === "carry_monumental") return "handbags_pedestal";
  if (value === "perfume-cinematic" || value === "perfume_cinematic") return "nars_single_screen";
  if (value === "vision-eyewear" || value === "vision_eyewear") return "eyewear_one_frame";
  if (value === "handbag-podium" || value === "handbag_podium") return "handbags_pedestal";
  if (value === "footwear-studio" || value === "footwear_studio") return "sole_bento";
  if (value === "skincare-chrome" || value === "skincare_chrome") return "brume_skincare";
  if (value === "elan-botanical" || value === "elan_botanical") return "brume_skincare";
  if (value === "etsy-marketplace" || value === "etsy_marketplace") return "cosmos_boutique";
  if (value === "arco-handbags" || value === "arco_handbags") return "handbags_pedestal";
  if (value === "cotton-essentials" || value === "cotton_essentials") return "forme_hoodies";
  if (value === "aurel-jewelry" || value === "aurel_jewelry") return "solene_3d_ring";
  if (value === "velle-handbags" || value === "velle_handbags") return "handbags_pedestal";
  if (value === "nue-cosmetics" || value === "nue_cosmetics") return "brume_skincare";
  if (value === "streetwear-3d" || value === "streetwear" || value === "casual-streetwear") return "streetwear_3d";
  if (value === "forme-hoodies" || value === "forme" || value === "hoodies" || value === "hoodie") return "forme_hoodies";
  if (value === "handbags-pedestal" || value === "handbags" || value === "handbag") return "handbags_pedestal";
  if (value === "eyewear-one-frame" || value === "eyewear_one_frame" || value === "one-frame") return "eyewear_one_frame";
  if (value === "sole-bento" || value === "sole_bento" || value === "sole") return "sole_bento";
  if (value === "atelier-editorial" || value === "atelier_editorial" || value === "atelier") return "atelier_editorial";
  if (value === "muse-salon" || value === "muse_salon" || value === "muse") return "muse_salon";
  if (value === "nars-single-screen" || value === "nars_single_screen") return "nars_single_screen";
  if (value === "cosmos-boutique" || value === "auto-parts" || value === "auto_parts") return "cosmos_boutique";
  if (value === "auto-motion") return "auto_motion";
  return isStorefrontTemplate(value) ? value : DEFAULT_STOREFRONT_TEMPLATE;
}

export const SOLENE_DESIGN_TOKENS = {
  colors: {
    alabaster: "#ECE8DF",
    skyMist: "#D8E0E8",
    charcoal: "#171614",
  },
} as const;

export interface SoleneLookItem {
  productId: string;
  title: string;
  priceDzd: number;
  sizes: string[];
  imageUrl?: string;
}

export interface SoleneLook {
  id: string;
  name: { ar: string; fr: string; en: string };
  modelImageUrl: string;
  outfitThumbUrl?: string;
  productIds: string[];
  items?: SoleneLookItem[];
}

export interface SoleneLookbookConfig {
  looks: SoleneLook[];
  ringColor: string;
  wheelBackground: string;
}

export const DEFAULT_SOLENE_LOOKBOOK: SoleneLookbookConfig = {
  looks: [],
  ringColor: "#171614",
  wheelBackground: "#ECE8DF",
};

/** Fallback: groups existing active products into 5–8 interactive looks. */
export function buildSoleneLookbookFromProducts(
  products: Array<{
    id: string;
    name: string;
    categoryId?: string | null;
    images: string[];
    price: number;
    currency: string;
    sizes?: string[];
  }>,
  maxLooks = 8,
): SoleneLook[] {
  const active = products.filter((p) => p.images.length > 0);
  if (active.length === 0) return [];

  const lookCount = Math.min(maxLooks, Math.max(5, Math.ceil(active.length / 3)));
  const itemsPerLook = Math.min(4, Math.max(2, Math.min(3, active.length)));
  const looks: SoleneLook[] = [];

  for (let i = 0; i < lookCount; i++) {
    const lookProducts: typeof active = [];
    for (let j = 0; j < itemsPerLook; j++) {
      const idx = (i * 2 + j) % active.length;
      const candidate = active[idx];
      if (candidate && !lookProducts.some((p) => p.id === candidate.id)) {
        lookProducts.push(candidate);
      }
    }
    if (lookProducts.length === 0) break;

    looks.push({
      id: `look_${i + 1}`,
      name: {
        ar: `إطلالة ${i + 1}`,
        fr: `Look ${i + 1}`,
        en: `Look ${i + 1}`,
      },
      modelImageUrl: lookProducts[0]?.images[0] ?? "",
      outfitThumbUrl: lookProducts[1]?.images[0] ?? lookProducts[0]?.images[0] ?? "",
      productIds: lookProducts.map((p) => p.id),
      items: lookProducts.map((p) => ({
        productId: p.id,
        title: p.name,
        priceDzd: p.price,
        sizes: p.sizes && p.sizes.length > 0 ? p.sizes : ["S", "M", "L"],
        imageUrl: p.images[0],
      })),
    });
  }

  return looks;
}