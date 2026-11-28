import type { Env } from "@/types";
import { z } from "zod";

export type Dialect = "dz_darija" | "ar_fusha" | "fr";

export interface AiGenerateLandingPageInput {
  productName: string;
  priceDzd?: number | string;
  targetAudience?: string;
  keyBenefits?: string;
  dialect: Dialect;
}

export interface BenefitBullet {
  title: string;
  description: string;
  icon?: string;
}

export interface TestimonialItem {
  name: string;
  location: string;
  rating: number;
  comment: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface GeneratedLandingPageDocument {
  version: 1;
  dialect: Dialect;
  productName: string;
  headline: string;
  subheadline: string;
  problemSolution: {
    problem: string;
    solution: string;
  };
  benefits: [BenefitBullet, BenefitBullet, BenefitBullet, BenefitBullet];
  urgencyOffer: {
    badge: string;
    title: string;
    timerText: string;
    discountNote: string;
    ctaButton: string;
  };
  testimonials: TestimonialItem[];
  faq: FaqItem[];
  seo: {
    metaTitle: string;
    metaDescription: string;
  };
  sections: Array<{
    id: string;
    type: string;
    props: Record<string, unknown>;
  }>;
}

/**
 * Builds the AI prompt with strict Algerian COD and marketing requirements.
 */
function buildPrompt(input: AiGenerateLandingPageInput): string {
  const { productName, priceDzd, targetAudience, keyBenefits, dialect } = input;
  const dialectDesc =
    dialect === "dz_darija"
      ? "الدارجة الجزائرية الأصيلة المفهومة والشائعة في التجارة الإلكترونية (e.g. توصيل حتى لباب الدار، الدفع بعد ما تفحص سلعتك، سلعة أصلية مضمونة، جودة روعة)"
      : dialect === "ar_fusha"
        ? "اللغة العربية الفصحى التسويقية الراقية والمقنعة"
        : "Français commercial percutant adapté au e-commerce en Algérie (e-commerce COD, livraison 58 wilayas)";

  return `You are an expert direct-response copywriter for Algerian Cash-on-Delivery (COD) e-commerce.
Generate high-converting landing page copy and structure in JSON format for the following product:
- Product Name: ${productName}
${priceDzd ? `- Price: ${priceDzd} DZD` : ""}
${targetAudience ? `- Target Audience: ${targetAudience}` : ""}
${keyBenefits ? `- Key Benefits: ${keyBenefits}` : ""}
- Language / Dialect: ${dialectDesc}

You MUST return a pure, valid JSON object with EXACTLY this structure:
{
  "version": 1,
  "headline": "High-converting hook headline",
  "subheadline": "Persuasive subheadline explaining the transformation",
  "problemSolution": {
    "problem": "Pain points description",
    "solution": "How this product eliminates the pain"
  },
  "benefits": [
    { "title": "Benefit 1 title", "description": "Benefit 1 details" },
    { "title": "Benefit 2 title", "description": "Benefit 2 details" },
    { "title": "Benefit 3 title", "description": "Benefit 3 details" },
    { "title": "Benefit 4 title", "description": "Benefit 4 details" }
  ],
  "urgencyOffer": {
    "badge": "Urgency badge text",
    "title": "Offer headline",
    "timerText": "Limited time warning",
    "discountNote": "Special discount or free delivery note",
    "ctaButton": "Call to action text"
  },
  "testimonials": [
    { "name": "Customer Name", "location": "Wilaya (e.g. الجزائر العاصمة, وهران, سطيف)", "rating": 5, "comment": "Authentic testimonial" },
    { "name": "Customer Name", "location": "Wilaya", "rating": 5, "comment": "Authentic testimonial" },
    { "name": "Customer Name", "location": "Wilaya", "rating": 5, "comment": "Authentic testimonial" }
  ],
  "faq": [
    { "question": "Delivery and payment question", "answer": "Answer specifying 58 wilayas delivery and cash on delivery after inspection" },
    { "question": "Guarantee and returns question", "answer": "Answer assuring satisfaction guarantee and easy exchange" },
    { "question": "How to order question", "answer": "Simple form instructions and phone confirmation call" }
  ],
  "seo": {
    "metaTitle": "SEO title under 60 chars",
    "metaDescription": "SEO description under 155 chars"
  }
}`;
}

/**
 * Fallback & offline template generator that crafts nuanced Algerian COD copy.
 */
export function generateFallbackCopy(input: AiGenerateLandingPageInput): GeneratedLandingPageDocument {
  const { productName, priceDzd, targetAudience, keyBenefits, dialect } = input;
  const priceFormatted = priceDzd ? `${priceDzd} دج` : "سعر ترويجي مميز";
  const priceFr = priceDzd ? `${priceDzd} DZD` : "Prix promotionnel";

  if (dialect === "dz_darija") {
    return {
      version: 1,
      dialect: "dz_darija",
      productName,
      headline: `ودّع التعب والمشاكل مع ${productName} الأصلي — الحل الأمثل ليك!`,
      subheadline: targetAudience
        ? `مخصص خصيصاً لـ ${targetAudience}، باش تتمتع بأفضل نتيجة في وقت قياسي وبدون أي عناء.`
        : `الحل الذكي والمثالي المجرّب من آلاف الزبائن في الجزائر، يضمنلك الراحة والنتيجة الفعالة من أول استعمال.`,
      problemSolution: {
        problem: `عارفين شحال صعيب تلقى منتج يفي بوعوده بالصح، وتعبت من السلعة المقلدة اللي تضيع دراهمك وتخيب أملك بدون أي فائدة حقيقية.`,
        solution: `مع ${productName}، راك تضمن منتج أصلي ومجرّب 100% يقدملك ${keyBenefits || "أعلى مستويات الجودة والفعالية"}، مع إمكانية المعاينة قبل الدفع!`,
      },
      benefits: [
        {
          title: "جودة أصلية ومضمونة 100%",
          description: keyBenefits || "مصنوع من أجود المواد لضمان الفعالية والمتانة الطويلة.",
          icon: "ShieldCheck",
        },
        {
          title: "نتائج سريعة وملموسة",
          description: "تلاحظ الفرق الإيجابي من أول أسبوع استعمال بفضل التصميم المتطور.",
          icon: "Zap",
        },
        {
          title: "ساهل في الاستعمال وعملي",
          description: "مصمم باش يناسب يومياتك بدون أي تعقيد أو تضييع وقت.",
          icon: "CheckCircle",
        },
        {
          title: "توصيل حتى لباب الدار في 58 ولاية",
          description: "يوصلك المنتج في أسرع وقت وتفحص سلعتك قبل ما تخلص سنتيم واحد.",
          icon: "Truck",
        },
      ],
      urgencyOffer: {
        badge: "عرض خاص ومحدود اليوم فقط",
        title: `احصل على ${productName} بـ ${priceFormatted} فقط بدلاً من السعر الأصلي!`,
        timerText: "ينتهي العرض الخاص فور نفاذ الكمية المتوفرة في المخزن",
        discountNote: "تخفيض استثنائي + توصيل سريع لـ 58 ولاية والدفع عند الاستلام",
        ctaButton: "اضغط هنا للطلب والدفع عند الاستلام",
      },
      testimonials: [
        {
          name: "أمين ب.",
          location: "الجزائر العاصمة",
          rating: 5,
          comment: `صراحة ما كنتش مأمن حتى وصلني المنتج وفحصتو.. الجودة ما شاء الله والتوصيل كان سريع في 24 ساعة.`,
        },
        {
          name: "سمية م.",
          location: "وهران",
          rating: 5,
          comment: `يعطيكم الصحة على المعاملة الطيبة، ${productName} فادني بزاف واستعمالو ساهل.. ننصح بيه كل واحد متردد!`,
        },
        {
          name: "كريم ز.",
          location: "قسنطينة",
          rating: 5,
          comment: `خدمة احترافية وتغليف ممتاز، والأهم الدفع بعد المعاينة عند الاستلام.. شكراً جزيلاً.`,
        },
      ],
      faq: [
        {
          question: "كيفاش نطلب وكيفاش يتم الدفع؟",
          answer: "غير عمر معلوماتك في الفورم أسفله، يتصل بيك أحد ممثلينا لتأكيد الطلب والعنوان، والتوصيل يوصل حتى لباب دارك وما تخلص حتى تفحص السلعة بيديك.",
        },
        {
          question: "شحال يستغرق التوصيل؟",
          answer: "التوصيل يدي عادة بين 24 إلى 48 ساعة لمعظم الولايات (توصيل سريع ومضمون لـ 58 ولاية).",
        },
        {
          question: "هل كاين ضمان أو إمكانية الاستبدال؟",
          answer: "نعم بالطبع، عندك ضمان استبدال فوري في حال وجود أي مشكل في المنتج، رضاكم أولويتنا دائماً.",
        },
      ],
      seo: {
        metaTitle: `${productName} | اطلبه الآن والدفع عند الاستلام`,
        metaDescription: `احصل على ${productName} الأصلي مع تخفيض خاص وتوصيل سريع لجميع الولايات (58 ولاية). الدفع بعد المعاينة والاستلام.`,
      },
      sections: buildSections("dz_darija", productName, priceFormatted),
    };
  }

  if (dialect === "fr") {
    return {
      version: 1,
      dialect: "fr",
      productName,
      headline: `Transformez Votre Quotidien avec ${productName} — L'Original Garanti !`,
      subheadline: targetAudience
        ? `Spécialement conçu pour ${targetAudience}, obtenez des résultats exceptionnels en un temps record.`
        : `La solution innovante et éprouvée par des milliers de clients en Algérie pour un confort maximal.`,
      problemSolution: {
        problem: `Trop souvent déçu par des produits de mauvaise qualité qui ne tiennent pas leurs promesses ? Ne perdez plus votre temps ni votre argent.`,
        solution: `${productName} vous apporte ${keyBenefits || "une efficacité et une fiabilité incomparables"}, avec la sécurité absolue du paiement à la livraison après vérification.`,
      },
      benefits: [
        {
          title: "Qualité 100% Originale & Certifiée",
          description: keyBenefits || "Matériaux haut de gamme pour une durabilité et une satisfaction maximales.",
          icon: "ShieldCheck",
        },
        {
          title: "Résultats Rapides et Visibles",
          description: "Conçu pour apporter des résultats probants dès les premières utilisations.",
          icon: "Zap",
        },
        {
          title: "Pratique & Simple d'Utilisation",
          description: "S'intègre parfaitement à votre routine quotidienne sans aucune contrainte.",
          icon: "CheckCircle",
        },
        {
          title: "Livraison 58 Wilayas & Paiement à Réception",
          description: "Inspectez votre colis chez vous en toute sérénité avant de régler votre achat.",
          icon: "Truck",
        },
      ],
      urgencyOffer: {
        badge: "Offre Spéciale — Quantités Limitées",
        title: `Commandez ${productName} à seulement ${priceFr} !`,
        timerText: "Offre promotionnelle valable jusqu'à épuisement du stock actuel",
        discountNote: "Remise exclusive + Livraison rapide 58 Wilayas avec paiement à la livraison",
        ctaButton: "Commander Maintenant — Paiement à Domicile",
      },
      testimonials: [
        {
          name: "Karim B.",
          location: "Alger",
          rating: 5,
          comment: `Produit conforme à 100% à la description. Livraison en 24h et paiement après vérification. Bravo pour le sérieux !`,
        },
        {
          name: "Amel S.",
          location: "Oran",
          rating: 5,
          comment: `Très satisfaite de mon achat. La qualité est au rendez-vous et le service client est irréprochable.`,
        },
        {
          name: "Sofiane T.",
          location: "Sétif",
          rating: 5,
          comment: `Un investissement que je ne regrette pas du tout. Efficace, simple et livré rapidement.`,
        },
      ],
      faq: [
        {
          question: "Comment commander et quand payer ?",
          answer: "Remplissez simplement le formulaire. Notre équipe vous appelle pour confirmation. Vous payez en espèces à la livraison après vérification.",
        },
        {
          question: "Quel est le délai de livraison ?",
          answer: "Livraison rapide en 24h à 48h partout en Algérie (58 wilayas couvertes).",
        },
        {
          question: "Existe-t-il une garantie d'échange ?",
          answer: "Oui, bénéficiez d'une garantie d'échange immédiat en cas de non-conformité. Votre satisfaction est garantie.",
        },
      ],
      seo: {
        metaTitle: `${productName} | Commandez en Ligne - Paiement à la Livraison`,
        metaDescription: `Découvrez ${productName} au meilleur prix. Livraison express 58 wilayas et paiement sécurisé à la livraison.`,
      },
      sections: buildSections("fr", productName, priceFr),
    };
  }

  // ar_fusha default
  return {
    version: 1,
    dialect: "ar_fusha",
    productName,
    headline: `الحل المتكامل والفعّال لـ ${productName} — تجربة فريدة بجودة أصلية`,
    subheadline: targetAudience
      ? `مُصمم بعناية فائقة لـ ${targetAudience} لتحقيق أقصى درجات الرضا والنتائج الملموسة.`
      : `الخيار الأمثل والموثوق لدى آلاف العملاء في جميع أنحاء الجزائر لضمان أعلى مستويات الأداء.`,
    problemSolution: {
      problem: `هل عانيت من المنتجات المقلدة والوعود الزائفة التي تهدر وقتك وأموالك دون فائدة حقيقية؟`,
      solution: `يأتيك ${productName} ليضع حداً لمعاناتك، مقدماً ${keyBenefits || "فاعلية مؤكدة وجودة لا تضاهى"} مع حرية المعاينة قبل السداد.`,
    },
    benefits: [
      {
        title: "جودة أصلية ومضمونة 100%",
        description: keyBenefits || "مصنوع وفق أعلى المعايير لضمان الفاعلية والاعتمادية المستمرة.",
        icon: "ShieldCheck",
      },
      {
        title: "نتائج ملحوظة وسريعة",
        description: "ستشعر بالفارق الحقيقي منذ الاستخدامات الأولى بفضل الهندسة المتقدمة.",
        icon: "Zap",
      },
      {
        title: "سهولة تامة في الاستخدام",
        description: "تصميم مريح وعصري يتماشى مع احتياجاتك اليومية بكل يسر وسلاسة.",
        icon: "CheckCircle",
      },
      {
        title: "توصيل سريع والدفع عند الاستلام",
        description: "شحن آمن إلى 58 ولاية، مع إمكانية فحص المنتج والاطمئنان عليه قبل الدفع.",
        icon: "Truck",
      },
    ],
    urgencyOffer: {
      badge: "عرض حصري لفترة محدودة",
      title: `اطلب ${productName} الآن بسعر ${priceFormatted} فقط!`,
      timerText: "يسري هذا العرض الخاص حتى نفاد الكمية المخصصة في المخزون",
      discountNote: "خصم استثنائي فوري + توصيل لـ 58 ولاية والدفع بعد الاستلام والمعاينة",
      ctaButton: "اطلب الآن واستلم عند باب منزلك",
    },
    testimonials: [
      {
        name: "عبد الرحمن م.",
        location: "الجزائر العاصمة",
        rating: 5,
        comment: `منتج ممتاز يطابق المواصفات تماماً. سرعة في التوصيل والدفع عند الاستلام يمنح ثقة كاملة.`,
      },
      {
        name: "فاطمة الزهراء ع.",
        location: "عنابة",
        rating: 5,
        comment: `سعدت جداً بالتعامل معكم، المنتج أصلي ومتقن والنتائج ظهرت سريعاً كما وعدتم. شكراً لكم.`,
      },
      {
        name: "محمد س.",
        location: "باتنة",
        rating: 5,
        comment: `تجربة تسوق ممتازة، تغليف آمن وخدمة عملاء راقية تجيب على كل الاستفسارات برحابة صدر.`,
      },
    ],
    faq: [
      {
        question: "كيف تتم عملية الطلب والدفع؟",
        answer: "يتم ملء استمارة الطلب وسيتواصل معكم فريقنا لتأكيد العنوان. الدفع يكون نقداً عند الاستلام وبعد معاينة الطلبية.",
      },
      {
        question: "ما هي المدة المتوقعة للتوصيل؟",
        answer: "يصلكم المندوب خلال 24 إلى 48 ساعة لمعظم ولايات الوطن (58 ولاية).",
      },
      {
        question: "هل تتوفر سياسة للاستبدال والضمان؟",
        answer: "نعم، نقدم ضماناً كاملاً للاستبدال الفوري في حال وجود أي ملاحظة أو عيب مصنعي.",
      },
    ],
    seo: {
      metaTitle: `${productName} | اطلب الآن والدفع عند الاستلام`,
      metaDescription: `احصل على ${productName} الأصلي بسعر مميز وتوصيل سريع لـ 58 ولاية. الدفع نقداً عند الاستلام بعد المعاينة.`,
    },
    sections: buildSections("ar_fusha", productName, priceFormatted),
  };
}

/**
 * Builds standard theme-compatible section representations.
 */
function buildSections(
  dialect: Dialect,
  productName: string,
  priceText: string,
): Array<{ id: string; type: string; props: Record<string, unknown> }> {
  const isFrench = dialect === "fr";
  return [
    {
      id: "sec_hero",
      type: "hero",
      props: {
        badge: isFrench ? "Offre Exclusive Algérie" : "عرض خاص بالجزائر",
        heading: isFrench ? `Découvrez ${productName}` : `اكتشف ${productName} الأصلي`,
        subtitle: isFrench
          ? "Livraison rapide 58 wilayas & Paiement après vérification"
          : "توصيل سريع لـ 58 ولاية والدفع بعد المعاينة عند الاستلام",
        ctaText: isFrench ? "Commander Maintenant" : "اطلب الآن",
      },
    },
    {
      id: "sec_countdown",
      type: "offer-countdown",
      props: {
        badge: isFrench ? "Stock Limité" : "الكمية محدودة جداً",
        title: isFrench ? `Offre Spéciale : ${priceText}` : `عرض ترويجي خاص: ${priceText}`,
        timerText: isFrench ? "Fin de la promotion dans quelques heures" : "ينتهي التخفيض قريباً فور نفاد المخزون",
      },
    },
    {
      id: "sec_problem_solution",
      type: "how-it-works",
      props: {
        title: isFrench ? "Pourquoi Choisir ce Produit ?" : "لماذا يفضل الزبائن هذا المنتج؟",
      },
    },
    {
      id: "sec_benefits",
      type: "features-bar",
      props: {
        itemsCount: 4,
      },
    },
    {
      id: "sec_testimonials",
      type: "customer-testimonials",
      props: {
        title: isFrench ? "Avis de nos Clients Vérifiés" : "آراء وتجارب زبائننا المعتمدين",
      },
    },
    {
      id: "sec_faq",
      type: "faq-accordion",
      props: {
        title: isFrench ? "Questions Fréquentes" : "الأسئلة الشائعة",
      },
    },
  ];
}

/**
 * Calls Cloudflare Workers AI, OpenAI, or Gemini if configured; falls back gracefully.
 */
export async function generateLandingPageCopy(
  env: Env | undefined,
  input: AiGenerateLandingPageInput,
): Promise<GeneratedLandingPageDocument> {
  const fallback = generateFallbackCopy(input);
  const prompt = buildPrompt(input);

  // 1. Try Cloudflare Workers AI
  if (env?.AI && typeof env.AI.run === "function") {
    try {
      const response = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
        messages: [
          { role: "system", content: "You are an expert e-commerce copywriter. Always output valid JSON only." },
          { role: "user", content: prompt },
        ],
        max_tokens: 1800,
        temperature: 0.7,
      });

      const text = typeof response?.response === "string" ? response.response : JSON.stringify(response);
      const parsed = extractJson(text);
      if (parsed && isValidGeneratedDoc(parsed)) {
        return mergeWithFallback(parsed, fallback, input);
      }
    } catch {
      // Non-fatal, fall through to next provider
    }
  }

  // 2. Try OpenAI API
  const openaiKey = env?.OPENAI_API_KEY || (typeof process !== "undefined" ? process.env?.OPENAI_API_KEY : undefined);
  if (openaiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: "You are an expert e-commerce copywriter. Always output valid JSON only." },
            { role: "user", content: prompt },
          ],
          response_format: { type: "json_object" },
          temperature: 0.7,
        }),
      });

      if (res.ok) {
        const json: any = await res.json();
        const content = json?.choices?.[0]?.message?.content;
        if (content) {
          const parsed = extractJson(content);
          if (parsed && isValidGeneratedDoc(parsed)) {
            return mergeWithFallback(parsed, fallback, input);
          }
        }
      }
    } catch {
      // Non-fatal
    }
  }

  // 3. Try Gemini API
  const geminiKey = env?.GEMINI_API_KEY || (typeof process !== "undefined" ? process.env?.GEMINI_API_KEY : undefined);
  if (geminiKey) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" },
        }),
      });

      if (res.ok) {
        const json: any = await res.json();
        const content = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (content) {
          const parsed = extractJson(content);
          if (parsed && isValidGeneratedDoc(parsed)) {
            return mergeWithFallback(parsed, fallback, input);
          }
        }
      }
    } catch {
      // Non-fatal
    }
  }

  // Return deterministic Algerian COD copy
  return fallback;
}

function extractJson(text: string): Record<string, unknown> | null {
  try {
    const firstBrace = text.indexOf("{");
    const lastBrace = text.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(text.slice(firstBrace, lastBrace + 1));
    }
  } catch {
    // Ignore parse error
  }
  return null;
}

function isValidGeneratedDoc(doc: any): boolean {
  return (
    doc &&
    typeof doc.headline === "string" &&
    typeof doc.subheadline === "string" &&
    Array.isArray(doc.benefits) &&
    doc.benefits.length >= 4 &&
    Array.isArray(doc.testimonials) &&
    Array.isArray(doc.faq)
  );
}

function mergeWithFallback(
  raw: any,
  fallback: GeneratedLandingPageDocument,
  input: AiGenerateLandingPageInput,
): GeneratedLandingPageDocument {
  const benefits = (Array.isArray(raw.benefits) && raw.benefits.length >= 4
    ? raw.benefits.slice(0, 4)
    : fallback.benefits) as [BenefitBullet, BenefitBullet, BenefitBullet, BenefitBullet];

  return {
    version: 1,
    dialect: input.dialect,
    productName: input.productName,
    headline: raw.headline || fallback.headline,
    subheadline: raw.subheadline || fallback.subheadline,
    problemSolution: {
      problem: raw.problemSolution?.problem || fallback.problemSolution.problem,
      solution: raw.problemSolution?.solution || fallback.problemSolution.solution,
    },
    benefits,
    urgencyOffer: {
      badge: raw.urgencyOffer?.badge || fallback.urgencyOffer.badge,
      title: raw.urgencyOffer?.title || fallback.urgencyOffer.title,
      timerText: raw.urgencyOffer?.timerText || fallback.urgencyOffer.timerText,
      discountNote: raw.urgencyOffer?.discountNote || fallback.urgencyOffer.discountNote,
      ctaButton: raw.urgencyOffer?.ctaButton || fallback.urgencyOffer.ctaButton,
    },
    testimonials: Array.isArray(raw.testimonials) && raw.testimonials.length > 0 ? raw.testimonials : fallback.testimonials,
    faq: Array.isArray(raw.faq) && raw.faq.length > 0 ? raw.faq : fallback.faq,
    seo: {
      metaTitle: raw.seo?.metaTitle || fallback.seo.metaTitle,
      metaDescription: raw.seo?.metaDescription || fallback.seo.metaDescription,
    },
    sections: fallback.sections,
  };
}
