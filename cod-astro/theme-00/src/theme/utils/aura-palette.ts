const FALLBACK_AURAS = [
  "#D97706",
  "#BE123C",
  "#059669",
  "#1D4ED8",
  "#7C3AED",
  "#B45309",
  "#0D9488",
  "#DB2777",
];

export function resolveAuraColor(auraColorHex: string | null | undefined, index: number): string {
  if (typeof auraColorHex === "string" && /^#[0-9a-fA-F]{6}$/.test(auraColorHex)) {
    return auraColorHex;
  }
  return FALLBACK_AURAS[index % FALLBACK_AURAS.length];
}
