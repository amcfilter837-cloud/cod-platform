import type { CarrierCode, DeliveryMode, Locale } from "./checkout-types";

export interface ThemeCheckoutBinding {
  id: string;
  key: string;
  locale: Locale;
  dir: "rtl" | "ltr";
  currency: "DZD";
  allowCurrencySwitch: false;
  defaultDeliveryMode: DeliveryMode;
  requiresAddressForStopDesk: boolean;
  defaultCarrier: CarrierCode;
}

const RTL_THEME_IDS = new Set<string>([
  "theme-02",
  "theme-06",
  "theme-07",
  "theme-08",
  "theme-09",
  "theme-10",
  "theme-12",
  "theme-15",
  "theme-17",
  "theme-18",
  "theme-24",
  "theme-29",
  "theme-30",
  "theme-33",
  "theme-34",
]);

const DEFAULT_CARRIER_BY_THEME: Record<string, CarrierCode> = {
  "theme-02": "yalidine",
  "theme-06": "yalidine",
  "theme-07": "yalidine",
  "theme-08": "yalidine",
  "theme-09": "yalidine",
  "theme-10": "yalidine",
  "theme-11": "yalidine",
  "theme-15": "yalidine",
  "theme-17": "yalidine",
  "theme-23": "yalidine",
  "theme-30": "yalidine",
  "theme-34": "yalidine",
};

export const THEME_00_BINDING: ThemeCheckoutBinding = {
  id: "theme-00",
  key: "theme-00",
  locale: "ar",
  dir: "rtl",
  currency: "DZD",
  allowCurrencySwitch: false,
  defaultDeliveryMode: "domicile",
  requiresAddressForStopDesk: false,
  defaultCarrier: "yalidine",
};

export const THEMES_34_BINDINGS: ThemeCheckoutBinding[] = Array.from(
  { length: 34 },
  (_, idx) => {
    const num = String(idx + 1).padStart(2, "0");
    const id = `theme-${num}`;
    const dir: "rtl" | "ltr" = RTL_THEME_IDS.has(id) ? "rtl" : "ltr";
    return {
      id,
      key: id,
      locale: dir === "rtl" ? "ar" : "fr",
      dir,
      currency: "DZD" as const,
      allowCurrencySwitch: false as const,
      defaultDeliveryMode: "domicile",
      requiresAddressForStopDesk: false,
      defaultCarrier: DEFAULT_CARRIER_BY_THEME[id] ?? "yalidine",
    };
  },
);

export const ALL_THEME_CHECKOUT_BINDINGS: ThemeCheckoutBinding[] = [
  THEME_00_BINDING,
  ...THEMES_34_BINDINGS,
];

const BINDING_BY_ID = new Map<string, ThemeCheckoutBinding>(
  ALL_THEME_CHECKOUT_BINDINGS.map((entry) => [entry.id, entry]),
);

export function resolveThemeCheckoutBinding(
  themeId: string | null | undefined,
  overrideLocale?: string | null,
  overrideDir?: "rtl" | "ltr" | null,
): ThemeCheckoutBinding {
  const cleanId = (themeId ?? "theme-00").trim().toLowerCase();
  const base = BINDING_BY_ID.get(cleanId) ?? THEME_00_BINDING;
  const locale: Locale =
    overrideLocale === "ar" || overrideLocale === "fr" || overrideLocale === "en"
      ? overrideLocale
      : base.locale;
  const dir: "rtl" | "ltr" =
    overrideDir === "rtl" || overrideDir === "ltr"
      ? overrideDir
      : locale === "ar"
        ? "rtl"
        : base.dir;
  return { ...base, locale, dir, currency: "DZD", allowCurrencySwitch: false };
}
