import {
  WILAYAS,
  communesForWilaya,
  toLocalAlgerianMobile,
  type ShippingRates,
} from "@wocart/storefront";
import { formatAmount } from "@/theme/utils/money";

export type DeliveryMode = "domicile" | "stop_desk";
export type Locale = "ar" | "fr" | "en";
export type CarrierCode =
  | "yalidine"
  | "guepex"
  | "zr_express"
  | "ecotrack"
  | "noest"
  | "dhd";

export interface CheckoutCustomerInfo {
  fullName: string;
  phone: string;
  wilayaCode: string;
  commune: string;
  address?: string;
  deliveryMode: DeliveryMode;
  notes?: string;
}

export interface CheckoutThemeContext {
  themeId: string;
  tenantSlug: string;
  locale: Locale;
  dir: "rtl" | "ltr";
  currency: "DZD";
  heroVideoUrl?: string;
}

export interface CheckoutOrderItem {
  productId: string;
  title: string;
  sku?: string;
  variant?: string;
  unitPriceDzd: number;
  qty: number;
}

export interface CheckoutOrderPayload {
  context: CheckoutThemeContext;
  customer: CheckoutCustomerInfo;
  items: CheckoutOrderItem[];
  currency: "DZD";
  subtotalDzd: number;
  shippingFeeDzd: number;
  totalDzd: number;
  carrier?: CarrierCode;
}

export interface WilayaOption {
  code: string;
  id: number;
  nameAr: string;
  nameFr: string;
  domicileFee: number;
  stopDeskFee: number;
  communes: string[];
}

export interface CheckoutLabels {
  heading: string;
  subtitle: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  wilayaLabel: string;
  communeLabel: string;
  deliveryModeLabel: string;
  domicileLabel: string;
  stopDeskLabel: string;
  addressLabel: string;
  addressPlaceholder: string;
  notesLabel: string;
  notesPlaceholder: string;
  summaryTitle: string;
  subtotalLabel: string;
  shippingLabel: string;
  singleFeeNote: string;
  totalLabel: string;
  currencyUnit: string;
  submitLabel: string;
  submittingLabel: string;
  emptyCartLabel: string;
  closeAria: string;
  errName: string;
  errPhone: string;
  errLocation: string;
  errAddress: string;
  errSubmit: string;
  successTitle: string;
  successRefLabel: string;
  successModeDomicile: string;
  successModeStopDesk: string;
  successCarrierLabel: string;
  successDoneLabel: string;
}

export const DEFAULT_DOMICILE_FEE_DZD = 600;
export const DEFAULT_STOP_DESK_FEE_DZD = 400;

export const CHECKOUT_LABELS: Record<Locale, CheckoutLabels> = {
  ar: {
    heading: "التوصيل ومعلومات الزبون",
    subtitle: "الدفع عند الاستلام — توصيل لـ 69 ولاية برسم توصيل واحد فقط",
    fullNameLabel: "الاسم واللقب",
    fullNamePlaceholder: "أدخل الاسم الكامل",
    phoneLabel: "رقم الهاتف",
    phonePlaceholder: "05 / 06 / 07XXXXXXXX",
    wilayaLabel: "الولاية (69 ولاية)",
    communeLabel: "البلدية",
    deliveryModeLabel: "طريقة التوصيل",
    domicileLabel: "توصيل للمنزل",
    stopDeskLabel: "نقطة استلام (Stop-Desk)",
    addressLabel: "العنوان بالتفصيل",
    addressPlaceholder: "الحي، الشارع، رقم العمارة...",
    notesLabel: "ملاحظات للتوصيل (اختياري)",
    notesPlaceholder: "وقت التواصل المفضّل أو أي تفاصيل إضافية",
    summaryTitle: "ملخص الطلب",
    subtotalLabel: "المجموع الفرعي",
    shippingLabel: "التوصيل",
    singleFeeNote: "رسوم توصيل واحدة فقط مهما كان عدد المنتجات",
    totalLabel: "الإجمالي للدفع عند الاستلام",
    currencyUnit: "DZD",
    submitLabel: "تأكيد الطلب (الدفع عند الاستلام)",
    submittingLabel: "جاري تأكيد الطلب...",
    emptyCartLabel: "السلة فارغة — أضف منتجاً واحداً على الأقل لإتمام الطلب.",
    closeAria: "إغلاق نافذة التوصيل",
    errName: "يرجى إدخال الاسم الكامل.",
    errPhone: "رقم الهاتف يجب أن يبدأ بـ 05 أو 06 أو 07 ويتكون من 10 أرقام.",
    errLocation: "يرجى اختيار الولاية والبلدية.",
    errAddress: "العنوان مطلوب للتوصيل إلى المنزل.",
    errSubmit: "تعذّر إرسال الطلب، يرجى المحاولة مرة أخرى.",
    successTitle: "تم استلام طلبك بنجاح",
    successRefLabel: "رقم الطلب",
    successModeDomicile: "توصيل للمنزل",
    successModeStopDesk: "نقطة استلام (Stop-Desk)",
    successCarrierLabel: "شركة التوصيل",
    successDoneLabel: "العودة للمتجر",
  },
  fr: {
    heading: "Livraison & informations client",
    subtitle: "Paiement à la livraison — 69 wilayas, un seul frais de livraison",
    fullNameLabel: "Nom complet",
    fullNamePlaceholder: "Saisissez votre nom et prénom",
    phoneLabel: "Téléphone",
    phonePlaceholder: "05 / 06 / 07XXXXXXXX",
    wilayaLabel: "Wilaya (69 wilayas)",
    communeLabel: "Commune",
    deliveryModeLabel: "Mode de livraison",
    domicileLabel: "À domicile",
    stopDeskLabel: "Stop-Desk",
    addressLabel: "Adresse complète",
    addressPlaceholder: "Quartier, rue, numéro...",
    notesLabel: "Notes de livraison (optionnel)",
    notesPlaceholder: "Disponibilité ou précision utile",
    summaryTitle: "Récapitulatif",
    subtotalLabel: "Sous-total",
    shippingLabel: "Livraison",
    singleFeeNote: "Un seul frais de livraison quel que soit le nombre d'articles",
    totalLabel: "Total à payer à la livraison",
    currencyUnit: "DZD",
    submitLabel: "Commander (Paiement à la livraison)",
    submittingLabel: "Validation en cours...",
    emptyCartLabel: "Votre panier est vide — ajoutez au moins un article.",
    closeAria: "Fermer le formulaire de livraison",
    errName: "Veuillez saisir le nom complet.",
    errPhone: "Numéro invalide (05/06/07, 10 chiffres).",
    errLocation: "Choisissez la wilaya et la commune.",
    errAddress: "L'adresse est requise pour la livraison à domicile.",
    errSubmit: "Impossible de valider la commande. Veuillez réessayer.",
    successTitle: "Commande enregistrée avec succès",
    successRefLabel: "Référence",
    successModeDomicile: "À domicile",
    successModeStopDesk: "Stop-Desk",
    successCarrierLabel: "Transporteur",
    successDoneLabel: "Retour à la boutique",
  },
  en: {
    heading: "Delivery & customer details",
    subtitle: "Cash on delivery — 69 wilayas, single delivery fee per order",
    fullNameLabel: "Full name",
    fullNamePlaceholder: "Enter your full name",
    phoneLabel: "Phone number",
    phonePlaceholder: "05 / 06 / 07XXXXXXXX",
    wilayaLabel: "Wilaya (69 wilayas)",
    communeLabel: "Commune",
    deliveryModeLabel: "Delivery method",
    domicileLabel: "Home delivery",
    stopDeskLabel: "Stop-Desk pickup",
    addressLabel: "Full address",
    addressPlaceholder: "Neighborhood, street, building...",
    notesLabel: "Delivery notes (optional)",
    notesPlaceholder: "Preferred call time or extra details",
    summaryTitle: "Order summary",
    subtotalLabel: "Subtotal",
    shippingLabel: "Delivery",
    singleFeeNote: "Single delivery fee charged once regardless of item count",
    totalLabel: "Total due on delivery",
    currencyUnit: "DZD",
    submitLabel: "Confirm order (COD)",
    submittingLabel: "Confirming order...",
    emptyCartLabel: "Your bag is empty — add at least one item to check out.",
    closeAria: "Close delivery form",
    errName: "Please enter your full name.",
    errPhone: "Invalid Algerian mobile (05/06/07, 10 digits).",
    errLocation: "Please select both a wilaya and a commune.",
    errAddress: "Address is required for home delivery.",
    errSubmit: "Could not submit your order. Please try again.",
    successTitle: "Order received successfully",
    successRefLabel: "Order reference",
    successModeDomicile: "Home delivery",
    successModeStopDesk: "Stop-Desk pickup",
    successCarrierLabel: "Carrier",
    successDoneLabel: "Back to store",
  },
};

export function getCheckoutLabels(locale: Locale): CheckoutLabels {
  return CHECKOUT_LABELS[locale] ?? CHECKOUT_LABELS.ar;
}

export interface ActionBarLabels {
  add: string;
  orderNow: string;
  decreaseAria: string;
  increaseAria: string;
}

export const ACTION_BAR_LABELS: Record<Locale, ActionBarLabels> = {
  ar: {
    add: "أضف إلى السلة",
    orderNow: "اطلب الآن",
    decreaseAria: "تقليل الكمية",
    increaseAria: "زيادة الكمية",
  },
  fr: {
    add: "Ajouter au panier",
    orderNow: "Commander",
    decreaseAria: "Diminuer la quantité",
    increaseAria: "Augmenter la quantité",
  },
  en: {
    add: "Add to cart",
    orderNow: "Order now",
    decreaseAria: "Decrease quantity",
    increaseAria: "Increase quantity",
  },
};

export function getActionBarLabels(locale: Locale = "ar"): ActionBarLabels {
  return ACTION_BAR_LABELS[locale] ?? ACTION_BAR_LABELS.ar;
}

export interface ProviderModalLabels {
  modalTitle: string;
  closeAria: string;
  confirmedTitle: string;
  deliveryLabel: string;
  totalLabel: string;
  doneLabel: string;
}

export const PROVIDER_MODAL_LABELS: Record<Locale, ProviderModalLabels> = {
  ar: {
    modalTitle: "إتمام الطلب — الدفع عند الاستلام (DZD)",
    closeAria: "إغلاق نافذة إتمام الطلب",
    confirmedTitle: "تم تأكيد الطلب",
    deliveryLabel: "التوصيل",
    totalLabel: "الإجمالي",
    doneLabel: "العودة للمتجر",
  },
  fr: {
    modalTitle: "Commander — Paiement à la livraison (DZD)",
    closeAria: "Fermer la fenêtre de commande",
    confirmedTitle: "Commande confirmée",
    deliveryLabel: "Livraison",
    totalLabel: "Total",
    doneLabel: "Retour à la boutique",
  },
  en: {
    modalTitle: "Checkout — Cash on delivery (DZD)",
    closeAria: "Close checkout modal",
    confirmedTitle: "Order confirmed",
    deliveryLabel: "Delivery",
    totalLabel: "Total",
    doneLabel: "Back to store",
  },
};

export function getProviderModalLabels(
  locale: Locale = "ar",
): ProviderModalLabels {
  return PROVIDER_MODAL_LABELS[locale] ?? PROVIDER_MODAL_LABELS.ar;
}

export function pxBuildCartStorageKey(
  tenantSlug: string,
  themeId: string,
): string {
  return `partix_cart_dzd_${tenantSlug}_${themeId}`;
}

export function pxUpsertCartItem<
  T extends { productId: string; variant?: string; unitPriceDzd: number; qty: number },
>(prev: T[], item: Omit<T, "qty">, qty: number): T[] {
  const safeQty = Math.max(1, Math.round(qty));
  const safePrice = Math.max(0, Math.round(item.unitPriceDzd));
  const idx = prev.findIndex(
    (x) =>
      x.productId === item.productId &&
      (x.variant ?? "") === (item.variant ?? ""),
  );
  if (idx > -1) {
    const next = [...prev];
    next[idx] = {
      ...next[idx],
      qty: next[idx].qty + safeQty,
      unitPriceDzd: safePrice,
    };
    return next;
  }
  return [...prev, { ...item, unitPriceDzd: safePrice, qty: safeQty } as T];
}

export function buildWilayaOptions(
  rates?: ShippingRates | null,
  locale: Locale = "ar",
): WilayaOption[] {
  return WILAYAS.map((w) => {
    const code = String(w.id).padStart(2, "0");
    const rate = rates?.[String(w.id)] ?? rates?.[code];
    const domicileFee =
      typeof rate?.home === "number" && Number.isFinite(rate.home) && rate.home > 0
        ? Math.round(rate.home)
        : DEFAULT_DOMICILE_FEE_DZD;
    const stopDeskFee =
      typeof rate?.stopDesk === "number" &&
      Number.isFinite(rate.stopDesk) &&
      rate.stopDesk > 0
        ? Math.round(rate.stopDesk)
        : DEFAULT_STOP_DESK_FEE_DZD;
    const rawCommunes = communesForWilaya(w.id) ?? [];
    const communes = rawCommunes.map((c) =>
      locale === "ar" ? c.nameAr || c.name : c.name || c.nameAr,
    );
    return {
      code,
      id: w.id,
      nameAr: w.nameAr || w.name,
      nameFr: w.name || w.nameAr,
      domicileFee,
      stopDeskFee,
      communes: communes.length > 0 ? communes : [locale === "ar" ? w.nameAr || w.name : w.name],
    };
  });
}

export function computeCheckoutTotals(
  items: CheckoutOrderItem[],
  wilaya: WilayaOption | undefined,
  deliveryMode: DeliveryMode,
): { subtotalDzd: number; shippingFeeDzd: number; totalDzd: number } {
  const subtotalDzd = items.reduce(
    (sum, item) => sum + Math.max(0, item.unitPriceDzd) * Math.max(0, item.qty),
    0,
  );
  const shippingFeeDzd = !wilaya
    ? 0
    : deliveryMode === "stop_desk"
      ? wilaya.stopDeskFee
      : wilaya.domicileFee;
  return {
    subtotalDzd,
    shippingFeeDzd,
    totalDzd: subtotalDzd + shippingFeeDzd,
  };
}

export function normalizeCheckoutPhone(raw: string): string | null {
  const local = toLocalAlgerianMobile(raw);
  if (local && /^0[567]\d{8}$/.test(local)) return local;
  return null;
}

export function validateCheckoutInput(input: {
  fullName: string;
  phone: string;
  wilayaCode: string;
  commune: string;
  address: string;
  deliveryMode: DeliveryMode;
  requiresAddressForStopDesk: boolean;
  labels: CheckoutLabels;
}): { ok: true; cleanPhone: string } | { ok: false; message: string } {
  if (!input.fullName.trim()) {
    return { ok: false, message: input.labels.errName };
  }
  const cleanPhone = normalizeCheckoutPhone(input.phone);
  if (!cleanPhone) {
    return { ok: false, message: input.labels.errPhone };
  }
  if (!input.wilayaCode || !input.commune) {
    return { ok: false, message: input.labels.errLocation };
  }
  const needsAddress =
    input.deliveryMode === "domicile" || input.requiresAddressForStopDesk;
  if (needsAddress && !input.address.trim()) {
    return { ok: false, message: input.labels.errAddress };
  }
  return { ok: true, cleanPhone };
}

export function formatDzd(amount: number, unit: string = "DZD"): string {
  return `${formatAmount(Math.round(amount), "en-US")} ${unit}`;
}

export function pxDeliveryBtnClass(active: boolean): string {
  return active ? "px-co-mode-btn px-co-mode-btn-active" : "px-co-mode-btn";
}

export function pxWilayaOptionLabel(wilaya: WilayaOption, dir: "rtl" | "ltr"): string {
  return `${wilaya.code} - ${dir === "rtl" ? wilaya.nameAr : wilaya.nameFr}`;
}

export function pxModeOptionText(label: string, feeText: string): string {
  return `${label} — ${feeText}`;
}

export function pxCarrierLabel(carrier: CarrierCode | undefined): string {
  if (!carrier) return "Yalidine";
  if (carrier === "zr_express") return "ZR Express";
  if (carrier === "ecotrack") return "EcoTrack";
  if (carrier === "guepex") return "Guepex";
  if (carrier === "noest") return "NOEST";
  if (carrier === "dhd") return "DHD";
  return "Yalidine";
}

export function pxGenerateOrderRef(themeId: string): string {
  const num = themeId.replace(/[^0-9]/g, "") || "00";
  const tail = String(Math.floor(100000 + Math.random() * 900000));
  return `PX-${num}-${tail}`;
}
