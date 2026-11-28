/**
 * WhatsApp Automation (Events & Notifications)
 *
 * Automated customer messaging over WhatsApp for order confirmation,
 * shipment dispatch, and abandoned cart recovery.
 */

export const WHATSAPP_KIND = "whatsapp";
export const WHATSAPP_CONSUMER_ID = "whatsapp";

export type WhatsAppProvider = "meta" | "green_api" | "evolution";

export type NotificationType = "order_created" | "shipment_dispatched" | "abandoned_recovery";

export interface TemplateVariables {
  customerName?: string;
  orderNumber?: string;
  productName?: string;
  totalPrice?: number | string;
  wilaya?: string;
  trackingUrl?: string;
  recoveryLink?: string;
  storeName?: string;
}

export type WhatsAppTemplates = {
  [K in NotificationType]: {
    ar: string;
    fr: string;
    en: string;
  };
};

export const DEFAULT_WHATSAPP_TEMPLATES: WhatsAppTemplates = {
  order_created: {
    ar: "مرحباً بك {{customer_name}} 👋\nتم استلام طلبك بنجاح برقم: #{{order_number}}\n\nالمنتج: {{product_name}}\nالمبلغ الإجمالي: {{total_price}} دج\nالولاية: {{wilaya}}\n\nسيتواصل معكم فريقنا هاتفياً لتأكيد العنوان والشحن. شكراً لثقتكم في متجرنا!",
    fr: "Bonjour {{customer_name}} 👋\nVotre commande #{{order_number}} a bien été enregistrée.\n\nProduit: {{product_name}}\nTotal: {{total_price}} DZD\nWilaya: {{wilaya}}\n\nNotre équipe vous appellera pour confirmation. Merci pour votre confiance !",
    en: "Hello {{customer_name}} 👋\nYour order #{{order_number}} has been received.\n\nProduct: {{product_name}}\nTotal: {{total_price}} DZD\nWilaya: {{wilaya}}\n\nOur team will call you to confirm delivery. Thank you for your trust!",
  },
  shipment_dispatched: {
    ar: "أهلاً {{customer_name}} 🚚\nتم تسليم طلبك #{{order_number}} إلى شركة التوصيل وهو في الطريق إليك!\n\nيمكنك تتبع شحنتك عبر الرابط:\n{{tracking_url}}\n\nيرجى إبقاء هاتفك قريباً لرد اتصال المندوب. الدفع عند الاستلام.",
    fr: "Bonjour {{customer_name}} 🚚\nVotre commande #{{order_number}} est expédiée et en route vers votre adresse !\n\nSuivez votre colis ici:\n{{tracking_url}}\n\nGardez votre téléphone à portée pour l'appel du livreur. Paiement à la livraison.",
    en: "Hello {{customer_name}} 🚚\nYour order #{{order_number}} has been dispatched!\n\nTrack your parcel here:\n{{tracking_url}}\n\nPlease keep your phone reachable for the courier. Cash on delivery.",
  },
  abandoned_recovery: {
    ar: "مرحباً {{customer_name}} 😊\nلاحظنا أنك لم تكمل طلبك لـ {{product_name}} في متجرنا.\n\nالكمية محدودة في المخزن! لقد حفظنا طلبك لك، يمكنك إكماله بضغطة واحدة من هنا:\n{{recovery_link}}\n\nتوصيل سريع حتى باب الدار والدفع عند الاستلام.",
    fr: "Bonjour {{customer_name}} 😊\nVous n'avez pas finalisé votre commande pour {{product_name}}.\n\nLe stock est limité ! Nous avons réservé votre panier. Cliquez ici pour finaliser en un clic:\n{{recovery_link}}\n\nLivraison rapide et paiement à la livraison.",
    en: "Hello {{customer_name}} 😊\nWe noticed you didn't complete your order for {{product_name}}.\n\nStock is limited! We saved your cart for you. Finish your order with one click here:\n{{recovery_link}}\n\nFast delivery & cash on delivery.",
  },
};

/**
 * Replaces dynamic placeholders {{variable}} with actual values.
 */
export function renderTemplate(template: string, vars: TemplateVariables): string {
  if (!template) return "";
  let rendered = template;
  rendered = rendered.replace(/\{\{\s*customer_name\s*\}\}/g, vars.customerName || "");
  rendered = rendered.replace(/\{\{\s*order_number\s*\}\}/g, vars.orderNumber || "");
  rendered = rendered.replace(/\{\{\s*product_name\s*\}\}/g, vars.productName || "");
  rendered = rendered.replace(/\{\{\s*total_price\s*\}\}/g, vars.totalPrice !== undefined ? String(vars.totalPrice) : "");
  rendered = rendered.replace(/\{\{\s*wilaya\s*\}\}/g, vars.wilaya || "");
  rendered = rendered.replace(/\{\{\s*tracking_url\s*\}\}/g, vars.trackingUrl || "");
  rendered = rendered.replace(/\{\{\s*recovery_link\s*\}\}/g, vars.recoveryLink || "");
  rendered = rendered.replace(/\{\{\s*store_name\s*\}\}/g, vars.storeName || "");
  return rendered;
}

/**
 * Normalizes an Algerian phone number to international format without plus sign:
 * 0550123456 -> 213550123456
 * +213 550 12 34 56 -> 213550123456
 */
export function normalizeWhatsAppPhone(phone: string): string {
  if (!phone) return "";
  const cleaned = phone.replace(/[^\d]/g, "");
  if (cleaned.startsWith("0") && cleaned.length === 10) {
    return "213" + cleaned.slice(1);
  }
  if (cleaned.startsWith("213") && cleaned.length === 12) {
    return cleaned;
  }
  return cleaned;
}

export interface SendWhatsAppMessageParams {
  provider: WhatsAppProvider;
  phoneNumberId?: string | null;
  accessToken?: string | null;
  apiEndpoint?: string | null;
  instanceId?: string | null;
  toPhone: string;
  message: string;
  fetchFn?: typeof fetch;
}

export interface SendWhatsAppResult {
  ok: boolean;
  messageId?: string;
  error?: string;
}

/**
 * Dispatches a WhatsApp message via the configured provider (Meta, Green-API, Evolution API).
 */
export async function sendWhatsAppMessage({
  provider,
  phoneNumberId,
  accessToken,
  apiEndpoint,
  instanceId,
  toPhone,
  message,
  fetchFn = fetch,
}: SendWhatsAppMessageParams): Promise<SendWhatsAppResult> {
  const normalizedTo = normalizeWhatsAppPhone(toPhone);
  if (!normalizedTo) {
    return { ok: false, error: "Invalid recipient phone number" };
  }

  // 1. Meta WhatsApp Cloud API
  if (provider === "meta") {
    if (!phoneNumberId || !accessToken) {
      return { ok: false, error: "Meta WhatsApp credentials missing (phone_number_id or access_token)" };
    }
    const url = `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`;
    try {
      const res = await fetchFn(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: normalizedTo,
          type: "text",
          text: { preview_url: true, body: message },
        }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        return { ok: false, error: `Meta WhatsApp API error (${res.status}): ${errorText}` };
      }

      const data: any = await res.json();
      return { ok: true, messageId: data?.messages?.[0]?.id };
    } catch (err: any) {
      return { ok: false, error: err?.message || "Network error sending Meta WhatsApp message" };
    }
  }

  // 2. Green-API
  if (provider === "green_api") {
    if (!instanceId || !accessToken) {
      return { ok: false, error: "Green-API credentials missing (instance_id or access_token)" };
    }
    const endpoint = apiEndpoint?.replace(/\/$/, "") || "https://api.green-api.com";
    const url = `${endpoint}/waInstance${instanceId}/sendMessage/${accessToken}`;
    try {
      const res = await fetchFn(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatId: `${normalizedTo}@c.us`,
          message,
        }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        return { ok: false, error: `Green-API error (${res.status}): ${errorText}` };
      }

      const data: any = await res.json();
      return { ok: true, messageId: data?.idMessage };
    } catch (err: any) {
      return { ok: false, error: err?.message || "Network error sending Green-API message" };
    }
  }

  // 3. Evolution API
  if (provider === "evolution") {
    if (!apiEndpoint || !instanceId) {
      return { ok: false, error: "Evolution API credentials missing (api_endpoint or instance_id)" };
    }
    const endpoint = apiEndpoint.replace(/\/$/, "");
    const url = `${endpoint}/message/sendText/${instanceId}`;
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (accessToken) headers["apikey"] = accessToken;

      const res = await fetchFn(url, {
        method: "POST",
        headers,
        body: JSON.stringify({
          number: normalizedTo,
          text: message,
        }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        return { ok: false, error: `Evolution API error (${res.status}): ${errorText}` };
      }

      const data: any = await res.json();
      return { ok: true, messageId: data?.key?.id };
    } catch (err: any) {
      return { ok: false, error: err?.message || "Network error sending Evolution API message" };
    }
  }

  return { ok: false, error: `Unknown provider: ${provider}` };
}
