import { THEMES_34_BINDINGS } from "@/theme/showcases/registry-34";

export interface CodBindingAuditResult {
  ok: boolean;
  missing: string[];
  extra: string[];
  nonDzd: string[];
}

export function assertAll34ThemesCodBound(
  registeredThemeIds: string[],
): CodBindingAuditResult {
  const expected = THEMES_34_BINDINGS.map((t) => t.id);
  const expectedSet = new Set(expected);
  const actualSet = new Set(registeredThemeIds);

  const missing = expected.filter((id) => !actualSet.has(id));
  const extra = registeredThemeIds.filter((id) => !expectedSet.has(id));
  const nonDzd = THEMES_34_BINDINGS.filter(
    (t) => t.currency !== "DZD" || t.allowCurrencySwitch !== false,
  ).map((t) => t.id);

  return {
    ok: missing.length === 0 && nonDzd.length === 0,
    missing,
    extra,
    nonDzd,
  };
}
