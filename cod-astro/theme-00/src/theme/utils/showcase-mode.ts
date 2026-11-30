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
