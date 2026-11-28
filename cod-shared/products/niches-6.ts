import type { ProductVariantMode } from "./variant-modes";

export const PRODUCT_NICHES = [
  "general",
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
