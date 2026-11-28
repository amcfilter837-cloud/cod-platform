import { describe, expect, it } from "vitest";
import { createTestD1 } from "@/test-utils/d1";
import { productCategories } from "../../../cod-shared/db/schema";
import { DEFAULT_NICHE_CATEGORIES, NICHE_PACKS } from "../../../cod-shared/products/niches-6";
import { formatOrderItemVariantLabel } from "../../../cod-shared/products/variant-modes";
import { seedDefaultNicheCategories } from "@/services/niches-6";

describe("6 Specialized Algerian E-Commerce Niche Packs", () => {
  it("defines default variant modes, custom option labels, and formats order labels per niche", () => {
    expect(NICHE_PACKS.perfumes.defaultVariantMode).toBe("sizes_only");
    expect(NICHE_PACKS.perfumes.sizeOptionLabel).toBe("السعة");
    expect(NICHE_PACKS.watches.defaultVariantMode).toBe("colors_only");
    expect(NICHE_PACKS.phones_computers.defaultVariantMode).toBe("colors_and_sizes");
    expect(NICHE_PACKS.it_equipment.defaultVariantMode).toBe("none");

    expect(
      formatOrderItemVariantLabel({
        productName: "عطر ملكي",
        variantMode: "sizes_only",
        sizeLabel: "100ml",
        sizeOptionLabel: NICHE_PACKS.perfumes.sizeOptionLabel,
      })
    ).toBe("عطر ملكي — السعة: 100ml");

    expect(
      formatOrderItemVariantLabel({
        productName: "هاتف ذكي",
        variantMode: "colors_and_sizes",
        colorName: "أسود",
        sizeLabel: "256GB / 12GB",
        colorOptionLabel: NICHE_PACKS.phones_computers.colorOptionLabel,
        sizeOptionLabel: NICHE_PACKS.phones_computers.sizeOptionLabel,
      })
    ).toBe("هاتف ذكي — اللون: أسود • السعة / الذاكرة: 256GB / 12GB");
  });

  it("idempotently seeds the 6 default niche categories in D1", async () => {
    const { db } = await createTestD1();
    const first = await seedDefaultNicheCategories(db);
    expect(first.createdCount).toBe(DEFAULT_NICHE_CATEGORIES.length);

    const second = await seedDefaultNicheCategories(db);
    expect(second.createdCount).toBe(0);

    const rows = await db.select().from(productCategories);
    expect(rows).toHaveLength(6);
  }, 60_000);
});
