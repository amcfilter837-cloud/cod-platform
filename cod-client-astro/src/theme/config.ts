export const THEMES = ["light", "dark"] as const;
export type Theme = (typeof THEMES)[number];
export const DEFAULT_THEME: Theme = "light";

// ─── Storefront Themes Registry ───────────────────────────────────────────────

import {
  STOREFRONT_THEMES,
  STOREFRONT_THEME_REGISTRY,
  type StorefrontThemeMeta,
  type StorefrontThemeId,
  DEFAULT_STOREFRONT_THEME,
  isStorefrontTheme,
} from "../../../cod-shared/themes/registry";

export {
  STOREFRONT_THEMES,
  STOREFRONT_THEME_REGISTRY,
  type StorefrontThemeMeta,
  type StorefrontThemeId,
  DEFAULT_STOREFRONT_THEME,
  isStorefrontTheme,
};

export interface StorefrontThemeOption {
  id: StorefrontThemeId;
  nameKey: string;
  descKey: string;
  devPort: number;
}

export const STOREFRONT_THEME_OPTIONS: readonly StorefrontThemeOption[] = [
  { id: "theme-00", nameKey: "theme_00_name", descKey: "theme_00_desc", devPort: 4321 },
  { id: "theme-01", nameKey: "theme_01_name", descKey: "theme_01_desc", devPort: 4322 },
  { id: "theme-02", nameKey: "theme_02_name", descKey: "theme_02_desc", devPort: 4323 },
  { id: "theme-03", nameKey: "theme_03_name", descKey: "theme_03_desc", devPort: 4324 },
  { id: "theme-04", nameKey: "theme_04_name", descKey: "theme_04_desc", devPort: 4325 },
  { id: "theme-05", nameKey: "theme_05_name", descKey: "theme_05_desc", devPort: 4326 },
];

const STORAGE_KEY = "theme";

function isTheme(value: string | null): value is Theme {
  return value === "light" || value === "dark";
}

export function detectTheme(): Theme {
  if (typeof window === "undefined") return DEFAULT_THEME;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return isTheme(saved) ? saved : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

export function applyTheme(theme: Theme): void {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;
}

export function persistTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
  }
  applyTheme(theme);
  window.dispatchEvent(new CustomEvent("codflow:theme", { detail: theme }));
}
