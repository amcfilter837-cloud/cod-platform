import { formatAmount } from "@/theme/utils/money";

export const STORE_CURRENCY = "DZD" as const;
export const ALLOW_CURRENCY_SWITCH = false as const;

export type DzdLocale = "ar" | "fr" | "en";

export function formatDzd(
  amount: number,
  locale: DzdLocale = "ar",
): string {
  const safeAmount = Math.round(Number.isFinite(amount) ? amount : 0);
  const formatted = formatAmount(Math.max(0, safeAmount), "fr-DZ");
  return locale === "ar" ? `${formatted} د.ج` : `${formatted} DA`;
}

export function enforceDzdCurrency(
  _requestedCurrency?: string | null,
): typeof STORE_CURRENCY {
  return STORE_CURRENCY;
}
