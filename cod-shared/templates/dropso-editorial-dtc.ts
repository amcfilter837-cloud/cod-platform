export const DROPSO_TEMPLATE_SLUG = "dropso-editorial-dtc" as const;
export const DROPSO_PREVIEW_PARAM = "dropso" as const;

export const DROPSO_DESIGN_TOKENS = {
  colors: {
    background: "#FFFFFF",
    surface: "#F7F7F7",
    ink: "#0A0A0A",
    muted: "#52525B",
    border: "#E5E7EB",
    pastelPink: "#FCE7F3",
    pastelBlue: "#DBEAFE",
    accentText: "#0A0A0A",
    ctaBg: "#0A0A0A",
    ctaText: "#FFFFFF",
  },
} as const;

export interface DropsoScratchPromoConfig {
  enabled: boolean;
  code: string;
  discountType: "fixed" | "percent";
  discountValue: number;
  maxDiscountDzd?: number;
  title: { ar: string; fr: string; en: string };
  subtitle: { ar: string; fr: string; en: string };
  scratchPrompt: { ar: string; fr: string; en: string };
  revealedPrefix: { ar: string; fr: string; en: string };
  appliedBadge: { ar: string; fr: string; en: string };
}

export interface DropsoQuantityBreakTier {
  id: string;
  quantity: number;
  discountPercent: number;
  badge?: { ar: string; fr: string; en: string };
  label: { ar: string; fr: string; en: string };
  isPopular?: boolean;
  isBestValue?: boolean;
}

export interface DropsoComputedQuantityTier extends DropsoQuantityBreakTier {
  standardTotalDzd: number;
  finalTotalDzd: number;
  perUnitDzd: number;
  savingsDzd: number;
  extraScratchSavingsDzd: number;
}

export interface DropsoEditorialConfig {
  scratchPromo: DropsoScratchPromoConfig;
  quantityTiers: DropsoQuantityBreakTier[];
  showPhotoReviews: boolean;
  showUrgencyTimer: boolean;
  highlightPalette: {
    pink: string;
    blue: string;
  };
}

export const DEFAULT_DROPSO_SCRATCH_PROMO: DropsoScratchPromoConfig = {
  enabled: true,
  code: "WELCOME10",
  discountType: "fixed",
  discountValue: 500,
  title: {
    ar: "بطاقة الخدش الترحيبية — اربح خصماً فورياً",
    fr: "Carte à Gratter de Bienvenue — Gagnez une remise immédiate",
    en: "Welcome Scratch-Off — Unlock Instant Savings",
  },
  subtitle: {
    ar: "اخدش البطاقة للحصول على كود خصم فوري يُطبّق تلقائياً على طلبك",
    fr: "Grattez la carte pour obtenir un code promo appliqué automatiquement",
    en: "Scratch the card to reveal an instant discount auto-applied to your order",
  },
  scratchPrompt: {
    ar: "مرّر إصبعك أو انقر للخدش",
    fr: "Frottez ou cliquez pour gratter",
    en: "Swipe or click to scratch",
  },
  revealedPrefix: {
    ar: "مبروك! حصلت على خصم فوري:",
    fr: "Félicitations ! Remise débloquée :",
    en: "Congrats! Instant discount unlocked:",
  },
  appliedBadge: {
    ar: "مُطبّق تلقائياً على نموذج الطلب",
    fr: "Appliqué automatiquement au formulaire",
    en: "Auto-applied to COD order form",
  },
};

export const DEFAULT_DROPSO_QUANTITY_TIERS: DropsoQuantityBreakTier[] = [
  {
    id: "tier_1",
    quantity: 1,
    discountPercent: 0,
    label: {
      ar: "قطعة واحدة",
      fr: "Acheter 1",
      en: "Buy 1",
    },
  },
  {
    id: "tier_2",
    quantity: 2,
    discountPercent: 10,
    isPopular: true,
    badge: {
      ar: "الأكثر طلباً · خصم 10%",
      fr: "Le plus populaire · -10%",
      en: "Most Popular · 10% OFF",
    },
    label: {
      ar: "قطعتان (2×)",
      fr: "Acheter 2",
      en: "Buy 2",
    },
  },
  {
    id: "tier_3",
    quantity: 3,
    discountPercent: 20,
    isBestValue: true,
    badge: {
      ar: "أفضل قيمة · خصم 20%",
      fr: "Meilleure offre · -20%",
      en: "Best Value · 20% OFF",
    },
    label: {
      ar: "3 قطع (3×)",
      fr: "Acheter 3",
      en: "Buy 3",
    },
  },
];

export const DEFAULT_DROPSO_EDITORIAL_CONFIG: DropsoEditorialConfig = {
  scratchPromo: DEFAULT_DROPSO_SCRATCH_PROMO,
  quantityTiers: DEFAULT_DROPSO_QUANTITY_TIERS,
  showPhotoReviews: true,
  showUrgencyTimer: true,
  highlightPalette: {
    pink: DROPSO_DESIGN_TOKENS.colors.pastelPink,
    blue: DROPSO_DESIGN_TOKENS.colors.pastelBlue,
  },
};

export const DROPSO_COPY = {
  brandTagline: {
    ar: "تصميم تحريري عالي التحويل · الدفع عند الاستلام 69 ولاية",
    fr: "Éditorial Haute Conversion · Paiement à la livraison 69 wilayas",
    en: "High-Converting Editorial DTC · 69-Wilaya Cash on Delivery",
  },
  heroBadge: {
    ar: "عرض خاص · شحن سريع لكل الولايات",
    fr: "OFFRE SPÉCIALE · LIVRAISON 69 WILAYAS",
    en: "SPECIAL DROP · 69-WILAYA DELIVERY",
  },
  heroTitle: {
    ar: "جودة أصلية بتجربة طلب سريعة ومضمونة",
    fr: "Qualité authentique, commande express garantie",
    en: "Authentic quality with instant COD checkout",
  },
  heroSubtitle: {
    ar: "اختر باقة التوفير المناسبة، اخدش بطاقة الخصم الترحيبية، وأكمل طلبك في ثوانٍ دون بطاقة بنكية.",
    fr: "Choisissez votre pack économique, grattez votre carte promo et commandez en quelques secondes sans carte bancaire.",
    en: "Pick your savings bundle, scratch your welcome card, and place your order in seconds with zero prepayment.",
  },
  bundleSectionTitle: {
    ar: "اختر باقتك ووفّر أكثر",
    fr: "Choisissez votre pack & économisez",
    en: "Choose your bundle & save more",
  },
  reviewsSectionTitle: {
    ar: "تجارب حقيقية بالصور من زبائننا",
    fr: "Avis clients vérifiés en photos",
    en: "Verified customer photo reviews",
  },
  orderCta: {
    ar: "تأكيد الطلب الآن — الدفع عند الاستلام",
    fr: "Confirmer la commande — Paiement à la livraison",
    en: "Confirm Order — Cash on Delivery",
  },
} as const;

export function resolveDropsoScratchPrize(
  merchantPromo?: { code: string; discountType: "fixed" | "percent"; discountValue: number } | null,
  fallback: DropsoScratchPromoConfig = DEFAULT_DROPSO_SCRATCH_PROMO,
): DropsoScratchPromoConfig {
  if (!merchantPromo || !merchantPromo.code.trim() || merchantPromo.discountValue <= 0) {
    return fallback;
  }
  return {
    ...fallback,
    code: merchantPromo.code.trim().toUpperCase(),
    discountType: merchantPromo.discountType,
    discountValue: merchantPromo.discountValue,
  };
}

export function computeDropsoQuantityBreaks(
  unitPriceDzd: number,
  tiers: DropsoQuantityBreakTier[] = DEFAULT_DROPSO_QUANTITY_TIERS,
  scratchPromo?: { applied: boolean; discountType: "fixed" | "percent"; discountValue: number },
): DropsoComputedQuantityTier[] {
  const safePrice = Math.max(0, Math.round(unitPriceDzd));
  return tiers.map((tier) => {
    const qty = Math.max(1, Math.round(tier.quantity));
    const standardTotalDzd = safePrice * qty;
    const tierDiscountedTotal = Math.round(standardTotalDzd * (1 - Math.max(0, Math.min(90, tier.discountPercent)) / 100));

    let extraScratchSavingsDzd = 0;
    if (scratchPromo?.applied && scratchPromo.discountValue > 0) {
      extraScratchSavingsDzd =
        scratchPromo.discountType === "percent"
          ? Math.round((tierDiscountedTotal * Math.min(90, scratchPromo.discountValue)) / 100)
          : Math.min(tierDiscountedTotal, Math.round(scratchPromo.discountValue));
    }

    const finalTotalDzd = Math.max(0, tierDiscountedTotal - extraScratchSavingsDzd);
    const perUnitDzd = Math.round(finalTotalDzd / qty);
    const savingsDzd = Math.max(0, standardTotalDzd - finalTotalDzd);

    return {
      ...tier,
      quantity: qty,
      standardTotalDzd,
      finalTotalDzd,
      perUnitDzd,
      savingsDzd,
      extraScratchSavingsDzd,
    };
  });
}
