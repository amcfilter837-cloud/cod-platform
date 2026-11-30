export type ShowcaseStyle =
  | "grid"
  | "clothing_rail"
  | "cinematic_aura"
  | "lookbook_hotspots"
  | "diagonal_staircase";

export function resolveShowcaseStyle(
  url: URL,
  config: { productShowcaseStyle?: unknown; themeSettings?: Record<string, unknown> },
  explicitStyle?: string,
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

  if (
    candidate === "clothing_rail" ||
    candidate === "cinematic_aura" ||
    candidate === "lookbook_hotspots" ||
    candidate === "diagonal_staircase"
  ) {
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
];

export function resolveColorHex(label: string, fallback: string): string {
  for (const [pattern, hex] of COLOR_HEX_MAP) {
    if (pattern.test(label)) return hex;
  }
  return fallback;
}
