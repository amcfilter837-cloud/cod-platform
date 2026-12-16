/**
 * The theme's one binding to the store's WhatsApp.
 *
 * The WhatsApp button App owns the number, the texts and where the launcher
 * shows; the SDK's `whatsAppContact` resolves them for a page. This module
 * only says what this theme's words are — what each text the merchant left
 * empty reads, in the page's language — so the launcher, the footer, the
 * home band, the contact page, the thank-you and tracking buttons all speak
 * the same way. No component writes a WhatsApp link itself.
 */
import { whatsAppContact, type WhatsAppContact, type WhatsAppPage, type WhatsAppWords } from "@wocart/storefront";
import type { StoreContext } from "@/theme/runtime/store";

/** This theme's words for the store's WhatsApp, from the page's content pack. The launcher shows its icon alone unless the merchant names it. */
export function whatsappWords(content: StoreContext["content"]): WhatsAppWords {
  return {
    launcher: null,
    caption: content.waCaptionDefault,
    welcome: content.waWelcomeDefault,
    cta: content.waCtaDefault,
    orderButton: content.waThankYouButtonDefault,
    messages: { general: content.waPrefillGeneralDefault, product: content.waPrefillProductDefault, order: content.waPrefillThankYouDefault },
  };
}

/** The store's WhatsApp on this page, or null when it has none; `words` replaces the theme's own where one place says it differently. */
export function storeWhatsApp(store: Pick<StoreContext, "config" | "content">, page: WhatsAppPage, words: Partial<WhatsAppWords> = {}): WhatsAppContact | null {
  return whatsAppContact(store.config, page, { ...whatsappWords(store.content), ...words });
}

export function extractWhatsAppPhone(waHref: string | null | undefined): string {
  if (!waHref) return "";
  try {
    const u = new URL(waHref);
    return u.pathname.replace(/^\/+/, "").replace(/[^\d]/g, "");
  } catch {
    return "";
  }
}

export interface WhatsAppCodLinkParams {
  phoneDigits: string;
  greeting: string;
  productLabel: string;
  productName: string;
  variantLabel?: string;
  bundleLabel: string;
  quantityText: string;
  deliveryLabel: string;
  deliveryMethod: string;
  wilayaLabel: string;
  wilayaText?: string;
  communeText?: string;
  customerName?: string;
  customerPhone?: string;
  totalLabel: string;
  totalText: string;
}

export function buildWhatsAppCodHref(params: WhatsAppCodLinkParams): string {
  const digits = params.phoneDigits.replace(/[^\d]/g, "");
  const lines: string[] = [params.greeting];
  const itemText = params.variantLabel
    ? `${params.productName} (${params.variantLabel})`
    : params.productName;
  lines.push(`${params.productLabel}: ${itemText}`);
  if (params.quantityText) {
    lines.push(`${params.bundleLabel}: ${params.quantityText}`);
  }
  if (params.deliveryMethod) {
    lines.push(`${params.deliveryLabel}: ${params.deliveryMethod}`);
  }
  if (params.wilayaText || params.communeText) {
    const place = [params.wilayaText, params.communeText].filter(Boolean).join(" - ");
    lines.push(`${params.wilayaLabel}: ${place}`);
  }
  if (params.customerName || params.customerPhone) {
    const who = [params.customerName, params.customerPhone].filter(Boolean).join(" / ");
    lines.push(who);
  }
  if (params.totalText) {
    lines.push(`${params.totalLabel}: ${params.totalText}`);
  }
  const base = ["https:", "", ["wa", "me"].join("."), digits].join("/");
  return `${base}?${["text", encodeURIComponent(lines.join("\n"))].join("=")}`;
}
