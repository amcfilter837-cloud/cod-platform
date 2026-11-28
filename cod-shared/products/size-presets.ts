export interface SizePresetGroup {
  id:
    | "men_general"
    | "pants_eu"
    | "women_eu"
    | "kids_age"
    | "baby_months"
    | "shoes_eu";
  labelAr: string;
  labelFr: string;
  labelEn: string;
  sizes: readonly string[];
}

export const SECTOR_1_SIZE_PRESETS: readonly SizePresetGroup[] = [
  {
    id: "men_general",
    labelAr: "مقاسات رجال / عام (S–3XL)",
    labelFr: "Tailles Homme / Standard (S–3XL)",
    labelEn: "Men / General (S–3XL)",
    sizes: ["S", "M", "L", "XL", "XXL", "3XL"],
  },
  {
    id: "pants_eu",
    labelAr: "مقاسات سراويل (38–48)",
    labelFr: "Tailles Pantalons (38–48)",
    labelEn: "Pants Sizes (38–48)",
    sizes: ["38", "40", "42", "44", "46", "48"],
  },
  {
    id: "women_eu",
    labelAr: "مقاسات نساء (36–46)",
    labelFr: "Tailles Femme (36–46)",
    labelEn: "Women Sizes (36–46)",
    sizes: ["36", "38", "40", "42", "44", "46"],
  },
  {
    id: "kids_age",
    labelAr: "مقاسات أطفال بالسن (2–14 سنة)",
    labelFr: "Tailles Enfant par âge (2–14 ans)",
    labelEn: "Kids by Age (2–14 yrs)",
    sizes: ["2", "4", "6", "8", "10", "12", "14"],
  },
  {
    id: "baby_months",
    labelAr: "مقاسات مواليد (0–24M)",
    labelFr: "Tailles Bébé (0–24M)",
    labelEn: "Baby Months (0–24M)",
    sizes: ["0-3M", "3-6M", "6-12M", "12-24M"],
  },
  {
    id: "shoes_eu",
    labelAr: "مقاسات أحذية (36–45)",
    labelFr: "Pointures Chaussures (36–45)",
    labelEn: "Shoe Sizes (36–45)",
    sizes: ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45"],
  },
];
