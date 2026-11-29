import type { ProductVariantMode } from "./variant-modes";

export const PRODUCT_NICHES = [
  "general",
  "men_apparel",
  "women_apparel",
  "kids_baby_apparel",
  "footwear",
  "perfumes",
  "watches",
  "cosmetics",
  "accessories",
  "phones_computers",
  "it_equipment",
] as const;

export type ProductNicheType = (typeof PRODUCT_NICHES)[number];

export interface NicheSpecRow {
  label: string;
  value: string;
}

export interface NichePackConfig {
  id: ProductNicheType;
  defaultVariantMode: ProductVariantMode;
  colorOptionLabel: string;
  sizeOptionLabel: string;
  quickPresets: string[];
  specsTemplate: NicheSpecRow[];
}

export const NICHE_PACKS: Record<ProductNicheType, NichePackConfig> = {
  general: {
    id: "general",
    defaultVariantMode: "none",
    colorOptionLabel: "اللون",
    sizeOptionLabel: "المقاس",
    quickPresets: [],
    specsTemplate: [],
  },
  men_apparel: {
    id: "men_apparel",
    defaultVariantMode: "colors_and_sizes",
    colorOptionLabel: "اللون",
    sizeOptionLabel: "المقاس",
    quickPresets: ["S", "M", "L", "XL", "XXL", "3XL"],
    specsTemplate: [
      { label: "الخامة", value: "قطن 100%" },
      { label: "القصة", value: "Regular Fit" },
      { label: "المعاينة عند الاستلام", value: "متاحة 100%" },
    ],
  },
  women_apparel: {
    id: "women_apparel",
    defaultVariantMode: "colors_and_sizes",
    colorOptionLabel: "اللون",
    sizeOptionLabel: "المقاس",
    quickPresets: ["36", "38", "40", "42", "44", "46"],
    specsTemplate: [
      { label: "نوع القماش", value: "" },
      { label: "التفصيل", value: "متوفر حسب المقاس" },
      { label: "المعاينة عند الاستلام", value: "متاحة 100%" },
    ],
  },
  kids_baby_apparel: {
    id: "kids_baby_apparel",
    defaultVariantMode: "colors_and_sizes",
    colorOptionLabel: "اللون",
    sizeOptionLabel: "العمر / المقاس",
    quickPresets: ["0-3M", "3-6M", "6-12M", "12-24M", "2", "4", "6", "8", "10", "12", "14"],
    specsTemplate: [
      { label: "الخامة", value: "قطن ناعم آمن للبشرة" },
      { label: "الفئة العمرية", value: "0–24 شهر / 2–14 سنة" },
      { label: "المعاينة عند الاستلام", value: "متاحة 100%" },
    ],
  },
  footwear: {
    id: "footwear",
    defaultVariantMode: "colors_and_sizes",
    colorOptionLabel: "اللون",
    sizeOptionLabel: "رقم الحذاء",
    quickPresets: ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45"],
    specsTemplate: [
      { label: "نوع النعل", value: "نعل مريح مانع للانزلاق" },
      { label: "المعاينة عند الاستلام", value: "متاحة 100%" },
    ],
  },
  perfumes: {
    id: "perfumes",
    defaultVariantMode: "sizes_only",
    colorOptionLabel: "اللون",
    sizeOptionLabel: "السعة",
    quickPresets: ["10ml عينة", "30ml", "50ml", "100ml", "200ml"],
    specsTemplate: [
      { label: "النوتات الافتتاحية", value: "" },
      { label: "قلب العطر", value: "" },
      { label: "القاعدة العطرية", value: "" },
      { label: "الثبات والفوحان", value: "24 ساعة" },
    ],
  },
  watches: {
    id: "watches",
    defaultVariantMode: "colors_only",
    colorOptionLabel: "لون السوار / الموديل",
    sizeOptionLabel: "المقاس",
    quickPresets: ["أسود", "فضي", "ذهبي", "بني"],
    specsTemplate: [
      { label: "مقاومة الماء", value: "3ATM" },
      { label: "نوع الزجاج", value: "زجاج معدني مقاوم للخدش" },
      { label: "الضمان", value: "12 شهراً" },
    ],
  },
  cosmetics: {
    id: "cosmetics",
    defaultVariantMode: "sizes_only",
    colorOptionLabel: "الدرجة / اللون",
    sizeOptionLabel: "الحجم",
    quickPresets: ["30ml", "50ml", "100ml", "200ml"],
    specsTemplate: [
      { label: "المكونات الفعالة", value: "" },
      { label: "طريقة الاستعمال", value: "" },
    ],
  },
  accessories: {
    id: "accessories",
    defaultVariantMode: "colors_only",
    colorOptionLabel: "اللون / الشكل",
    sizeOptionLabel: "المقاس",
    quickPresets: ["أسود", "بني", "بيج", "أبيض"],
    specsTemplate: [
      { label: "الأبعاد", value: "" },
      { label: "المعاينة عند الاستلام", value: "متاحة 100%" },
    ],
  },
  phones_computers: {
    id: "phones_computers",
    defaultVariantMode: "colors_and_sizes",
    colorOptionLabel: "اللون",
    sizeOptionLabel: "السعة / الذاكرة",
    quickPresets: ["64GB", "128GB / 8GB", "256GB / 12GB", "512GB / 16GB", "1TB"],
    specsTemplate: [
      { label: "المعالج", value: "" },
      { label: "الشاشة", value: "" },
      { label: "البطارية", value: "" },
      { label: "الضمان", value: "12 شهراً" },
    ],
  },
  it_equipment: {
    id: "it_equipment",
    defaultVariantMode: "none",
    colorOptionLabel: "اللون",
    sizeOptionLabel: "الموديل / النسخة",
    quickPresets: [],
    specsTemplate: [
      { label: "التوافق التقني", value: "Windows / macOS / Linux" },
      { label: "محتويات العلبة", value: "" },
    ],
  },
};

export const DEFAULT_NICHE_CATEGORIES = [
  { slug: "perfumes", name: "عطور", description: "Parfums & Fragrances" },
  { slug: "watches", name: "ساعات", description: "Montres & Horlogerie" },
  { slug: "cosmetics", name: "مستحضرات-تجميل", description: "Cosmétiques & Soins" },
  { slug: "accessories", name: "إكسسوارات", description: "Accessoires & Maroquinerie" },
  { slug: "phones-computers", name: "هواتف-وحواسيب", description: "Téléphones & PC" },
  { slug: "it-equipment", name: "أجهزة-إعلام-آلي", description: "Matériel Informatique" },
] as const;
