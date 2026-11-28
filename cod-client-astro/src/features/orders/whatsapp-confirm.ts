import { apiFetch } from "@/lib/api";

export const DEFAULT_WHATSAPP_CONFIRM_TEMPLATE =
  "السلام عليكم {الاسم}، معك متجر {المتجر}. نؤكد معك طلبية {المنتج} بسعر {المبلغ} دج (التوصيل إلى {الولاية} - {البلدية}). هل نرسل لك الطرد اليوم؟";

/**
 * Formats Algerian local phone numbers (05/06/07XXXXXXXX) to international 213XXXXXXXXX.
 */
export function formatAlgerianWhatsappPhone(raw: string): string {
  const digits = raw.replace(/[^\d]/g, "");
  if (digits.startsWith("00213")) return digits.slice(2);
  if (digits.startsWith("213")) return digits;
  if (/^0[567]\d{8}$/.test(digits)) return `213${digits.slice(1)}`;
  if (/^[567]\d{8}$/.test(digits)) return `213${digits}`;
  return digits;
}

export function interpolateWhatsappConfirmMessage(
  template: string,
  values: {
    customerName: string;
    storeName: string;
    productLabel: string;
    amountDzd: string | number;
    wilaya: string;
    commune: string;
  }
): string {
  return (template || DEFAULT_WHATSAPP_CONFIRM_TEMPLATE)
    .replaceAll("{الاسم}", values.customerName)
    .replaceAll("{المتجر}", values.storeName)
    .replaceAll("{المنتج}", values.productLabel)
    .replaceAll("{المبلغ}", String(values.amountDzd))
    .replaceAll("{الولاية}", values.wilaya)
    .replaceAll("{البلدية}", values.commune);
}

let cachedSettings: { storeName: string; whatsappConfirmTemplate: string } | null = null;

export async function getWhatsappConfirmSettings(): Promise<{
  storeName: string;
  whatsappConfirmTemplate: string;
}> {
  if (cachedSettings) return cachedSettings;
  try {
    const res = await apiFetch<{
      success: boolean;
      data: { storeName: string; whatsappConfirmTemplate: string };
    }>("/api/orders/whatsapp-confirm/settings");
    cachedSettings = res.data;
    return res.data;
  } catch {
    return { storeName: "", whatsappConfirmTemplate: DEFAULT_WHATSAPP_CONFIRM_TEMPLATE };
  }
}

export function invalidateWhatsappConfirmSettingsCache() {
  cachedSettings = null;
}

export async function openWhatsappConfirm(params: {
  orderId: string;
  phone: string;
  customerName: string;
  productLabel: string;
  amountDzd: string | number;
  wilaya: string;
  commune: string;
}) {
  const formattedPhone = formatAlgerianWhatsappPhone(params.phone);
  const settings = await getWhatsappConfirmSettings();
  const message = interpolateWhatsappConfirmMessage(settings.whatsappConfirmTemplate, {
    customerName: params.customerName,
    storeName: settings.storeName || "متجرنا",
    productLabel: params.productLabel,
    amountDzd: params.amountDzd,
    wilaya: params.wilaya,
    commune: params.commune,
  });
  const url = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
  await apiFetch(`/api/orders/${params.orderId}/whatsapp-confirm`, { method: "POST" }).catch(() => {});
}
