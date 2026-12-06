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
  | "luxury_velvet_box_motion";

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
  if (param === "lookbook") return "lookbook_hotspots";
  if (param === "diagonal") return "diagonal_staircase";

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
    candidate === "luxury_velvet_box"
  ) {
    return candidate === "luxury_velvet_box" ? "luxury_velvet_box_motion" : candidate;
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
];

export function resolveColorHex(label: string, fallback: string): string {
  for (const [pattern, hex] of COLOR_HEX_MAP) {
    if (pattern.test(label)) return hex;
  }
  return fallback;
}
