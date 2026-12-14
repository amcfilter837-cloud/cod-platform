export type ShowcaseStyle =
  | "grid"
  | "clothing_rail"
  | "cinematic_aura"
  | "lookbook_hotspots"
  | "diagonal_staircase"
  | "apparel_rail_motion"
  | "perfume_atelier_motion"
  | "diagonal_staircase_motion"
  | "kids_playful_stage_motion"
  | "bridal_runway_motion"
  | "gift_box_unveil_motion"
  | "cosmetics_swatch_studio_motion"
  | "luxury_velvet_box_motion"
  | "tech_showcase_motion"
  | "editorial_showcase_motion"
  | "trousseau_lingerie_motion";

export type MotionShowcaseStyle = Exclude<ShowcaseStyle, "grid" | "clothing_rail" | "cinematic_aura" | "lookbook_hotspots" | "diagonal_staircase">;

export function isMotionShowcaseStyle(style: ShowcaseStyle): style is MotionShowcaseStyle {
  return style.endsWith("_motion");
}

export function resolveShowcaseStyle(
  url: URL,
  config: { productShowcaseStyle?: unknown; themeSettings?: Record<string, unknown> },
  explicitStyle?: string,
  categoryOrTitle?: string,
): ShowcaseStyle {
  const param = url.searchParams.get("showcase");
  if (param === "aura") return "cinematic_aura";
  if (param === "rail") return "clothing_rail";
  if (param === "apparel") return "apparel_rail_motion";
  if (param === "lookbook") return "lookbook_hotspots";
  if (param === "diagonal") return "diagonal_staircase";
  if (param === "footwear") return "diagonal_staircase_motion";
  if (param === "perfume") return "perfume_atelier_motion";
  if (param === "watch-box" || param === "luxury_velvet_box") return "luxury_velvet_box_motion";
  if (param === "kids") return "kids_playful_stage_motion";
  if (param === "bridal") return "bridal_runway_motion";
  if (param === "gifts") return "gift_box_unveil_motion";
  if (param === "cosmetics") return "cosmetics_swatch_studio_motion";
  if (param === "tech") return "tech_showcase_motion";
  if (param === "editorial") return "editorial_showcase_motion";
  if (param === "trousseau" || param === "trousseau_lingerie") return "trousseau_lingerie_motion";

  const candidate =
    explicitStyle ||
    (typeof config.productShowcaseStyle === "string" ? config.productShowcaseStyle : undefined) ||
    (typeof config.themeSettings?.productShowcaseStyle === "string"
      ? config.themeSettings.productShowcaseStyle
      : undefined);

  if (!candidate && categoryOrTitle) {
    const category = categoryOrTitle.toLowerCase();
    if (/apparel|clothing|t-shirt|hoodie|veste|pantalon|robe|قميص|سروال|ملابس|فستان/.test(category)) return "apparel_rail_motion";
    if (/perfume|parfum|beauty|عطر|عطور|برفان/.test(category)) return "perfume_atelier_motion";
    if (/staircase|footwear|chaussure|sneaker|boots|حذاء|أحذية|باسكات|سبادري/.test(category)) return "diagonal_staircase_motion";
    if (/kids|baby|enfant|bébé|أطفال|رضيع|بيبي/.test(category)) return "kids_playful_stage_motion";
    if (/trousseau|lingerie|pyjama|pajama|nuisette|satin|جهاز العروس|تجهيزات العروس|لانجري|بيجاما|روب ساتان|ساتان/.test(category)) return "trousseau_lingerie_motion";
    if (/bridal|wedding|mari|robe_blanche|زفاف|عروس/.test(category)) return "bridal_runway_motion";
    if (/gift|box|cadeau|coffret|هدية|هدايا|بوكس/.test(category)) return "gift_box_unveil_motion";
    if (/cosmetic|makeup|maquill|مكياج|روج|سيروم|كريم|تجميل/.test(category)) return "cosmetics_swatch_studio_motion";
    if (/luxury_velvet_box|watch|jewelry|bijoux|accessoire|montre|lunettes|sac|ساعة|ساعات|مجوهرات|نظارات|حقيبة|إكسسوار/.test(category)) return "luxury_velvet_box_motion";
  }

  if (
    candidate === "clothing_rail" ||
    candidate === "cinematic_aura" ||
    candidate === "lookbook_hotspots" ||
    candidate === "diagonal_staircase" ||
    candidate === "apparel_rail_motion" ||
    candidate === "perfume_atelier_motion" ||
    candidate === "diagonal_staircase_motion" ||
    candidate === "kids_playful_stage_motion" ||
    candidate === "bridal_runway_motion" ||
    candidate === "gift_box_unveil_motion" ||
    candidate === "cosmetics_swatch_studio_motion" ||
    candidate === "luxury_velvet_box_motion" ||
    candidate === "luxury_velvet_box" ||
    candidate === "tech_showcase_motion" ||
    candidate === "editorial_showcase_motion" ||
    candidate === "trousseau_lingerie_motion" ||
    candidate === "trousseau_lingerie"
  ) {
    if (candidate === "luxury_velvet_box") return "luxury_velvet_box_motion";
    if (candidate === "trousseau_lingerie") return "trousseau_lingerie_motion";
    return candidate;
  }
  return "grid";
}

const COLOR_HEX_MAP: Array<[RegExp, string]> = [
  [/black|noir|أسود|اسود|كحل/i, "#1E293B"],
  [/white|blanc|أبيض|ابيض/i, "#F8FAFC"],
  [/pink|rose|وردي|زهري/i, "#F472B6"],
  [/yellow|jaune|أصفر|اصفر|ذهبي|gold/i, "#FACC15"],
  [/grey|gray|gris|رمادي|رصاصي/i, "#94A3B8"],
  [/blue|bleu|أزرق|ازرق|كحلي|navy/i, "#2563EB"],
  [/green|vert|أخضر|اخضر|زمردي|olive/i, "#10B981"],
  [/red|rouge|أحمر|احمر|عنابي|burgundy|bordeaux/i, "#DC2626"],
  [/beige|cream|crème|بيج|كريمي/i, "#E7D5BE"],
  [/brown|marron|بني|قهوي|camel/i, "#92400E"],
  [/purple|violet|بنفسجي|موف/i, "#7C3AED"],
  [/orange|برتقالي/i, "#F97316"],
  [/nude|نيود/i, "#D4A38C"],
  [/coral|مرجاني/i, "#FB7185"],
  [/berry|plum|توتي|برقوقي/i, "#881337"],
  [/ruby|ياقوتي/i, "#BE123C"],
  [/peach|خوخي/i, "#FDBA74"],
  [/mauve|موف فاتح/i, "#C08497"],
  [/terracotta|تيراكوتا/i, "#C26D53"],
  [/ivory|عاجي/i, "#FAF3E8"],
  [/sand|رملي/i, "#DEC5A4"],
  [/obsidian|أوبسيديان|أبسيديان/i, "#141416"],
  [/bone|عظمي|أوف\s*وايت/i, "#EDE8DF"],
  [/stone|حجري|ستون/i, "#C6C0B6"],
  [/forest|غابي|أخضر\s*غابي/i, "#1E3A2F"],
  [/crimson|قرمزي|أحمر\s*قرمزي/i, "#8B1E24"],
  [/honey|عسلي/i, "#D99B52"],
  [/caramel|كراميل/i, "#B4693E"],
  [/espresso|إسبريسو/i, "#4A2C2A"],
  [/taupe|رمادي\s*دافئ/i, "#8B7E74"],
  [/cognac|كونياك/i, "#9A4B2A"],
];

export function resolveColorHex(label: string, fallback: string): string {
  for (const [pattern, hex] of COLOR_HEX_MAP) {
    if (pattern.test(label)) return hex;
  }
  return fallback;
}
