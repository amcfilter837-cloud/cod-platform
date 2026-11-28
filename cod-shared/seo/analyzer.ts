export interface SeoFaqItem {
  question: string;
  answer: string;
}

export interface SeoCheckItem {
  id: "title_length" | "description_length" | "clean_slug" | "image_alt" | "faq_count";
  passed: boolean;
  points: number;
  maxPoints: number;
}

export interface SeoAnalysisResult {
  score: number;
  checks: SeoCheckItem[];
}

export function sanitizeSeoSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export function computeSeoScore(input: {
  title?: string | null;
  description?: string | null;
  slug?: string | null;
  imageAlt?: string | null;
  faqs?: readonly SeoFaqItem[] | null;
}): SeoAnalysisResult {
  const titleLen = (input.title ?? "").trim().length;
  const descLen = (input.description ?? "").trim().length;
  const slug = (input.slug ?? "").trim();
  const hasCleanSlug = slug.length >= 3 && !slug.includes("?") && !/\s/.test(slug);
  const hasImageAlt = (input.imageAlt ?? "").trim().length >= 3;
  const faqCount = (input.faqs ?? []).filter((f) => f.question.trim() && f.answer.trim()).length;

  const checks: SeoCheckItem[] = [
    {
      id: "title_length",
      passed: titleLen >= 30 && titleLen <= 60,
      points: titleLen >= 30 && titleLen <= 60 ? 25 : titleLen >= 10 ? 12 : 0,
      maxPoints: 25,
    },
    {
      id: "description_length",
      passed: descLen >= 110 && descLen <= 160,
      points: descLen >= 110 && descLen <= 160 ? 25 : descLen >= 50 ? 12 : 0,
      maxPoints: 25,
    },
    {
      id: "clean_slug",
      passed: hasCleanSlug,
      points: hasCleanSlug ? 15 : 0,
      maxPoints: 15,
    },
    {
      id: "image_alt",
      passed: hasImageAlt,
      points: hasImageAlt ? 15 : 0,
      maxPoints: 15,
    },
    {
      id: "faq_count",
      passed: faqCount >= 2,
      points: faqCount >= 2 ? 20 : faqCount === 1 ? 10 : 0,
      maxPoints: 20,
    },
  ];

  const score = checks.reduce((sum, c) => sum + c.points, 0);
  return { score, checks };
}

export function generateBilingualAlgerianSeo(input: {
  title: string;
  description?: string | null;
  priceDzd?: number | null;
  storeName?: string | null;
}) {
  const name = input.title.trim() || "منتج";
  const store = input.storeName?.trim() || "متجرنا";
  const priceText = input.priceDzd && input.priceDzd > 0 ? `${input.priceDzd} دج` : "";

  const seoTitle = `${name}${priceText ? ` - ${priceText}` : ""} | التوصيل 58 ولاية — ${store}`.slice(0, 60);
  const seoDescription =
    `اطلب ${name} الآن من ${store} مع الدفع عند الاستلام والتوصيل السريع لجميع الولايات. جودة مضمونة ومعاينة قبل الدفع | Livraison 58 wilayas Paiement à la livraison.`.slice(
      0,
      160
    );
  const slug = sanitizeSeoSlug(name) || "product";
  const seoKeywords = `${name}, سعر ${name} في الجزائر, ${name} prix algérie, توصيل 58 ولاية, الدفع عند الاستلام`;

  const faqs: SeoFaqItem[] = [
    {
      question: `هل يتوفر التوصيل لـ ${name} إلى ولايتي؟`,
      answer: "نعم، نوفر التوصيل السريع إلى جميع الولايات الـ 58 (للمنزل أو لمكتب التوصيل Stop-Desk).",
    },
    {
      question: "هل الدفع عند الاستلام متاح؟",
      answer: "نعم، الدفع نقداً عند الاستلام (COD) بالدينار الجزائري مع إمكانية معاينة الطرد.",
    },
    {
      question: "كم تستغرق مدة التوصيل في الجزائر؟",
      answer: "يصل الطلب خلال 24 إلى 72 ساعة حسب الولاية بعد تأكيد الطلبية هاتفياً.",
    },
    {
      question: "Est-il possible d'échanger ou de retourner le produit ?",
      answer: "Oui, vous pouvez demander un échange ou retour sous 7 jours en cas de défaut ou erreur de taille.",
    },
  ];

  return {
    seoTitle,
    seoDescription,
    slug,
    seoKeywords,
    faqs,
  };
}
