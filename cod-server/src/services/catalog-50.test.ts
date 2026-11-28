import { describe, expect, it } from "vitest";
import {
  ECOMMERCE_TEMPLATES_50,
  ECOMMERCE_TEMPLATE_CATEGORIES,
  findTemplate50ById,
  toBuilderDocumentFromTemplate50,
} from "../../../cod-shared/templates/catalog-50";

describe("50-Template High-Converting E-Commerce & COD Catalog", () => {
  it("contains exactly 50 unique templates across 10 categories (5 per category)", () => {
    expect(ECOMMERCE_TEMPLATE_CATEGORIES).toHaveLength(10);
    expect(ECOMMERCE_TEMPLATES_50).toHaveLength(50);

    const ids = new Set(ECOMMERCE_TEMPLATES_50.map((t) => t.id));
    expect(ids.size).toBe(50);

    for (const cat of ECOMMERCE_TEMPLATE_CATEGORIES) {
      const inCat = ECOMMERCE_TEMPLATES_50.filter((t) => t.category === cat.id);
      expect(inCat).toHaveLength(5);
    }
  });

  it("ensures every template has valid theme tokens, non-empty Arabic blocks, and valid OrderForm placement", () => {
    for (const tpl of ECOMMERCE_TEMPLATES_50) {
      expect(tpl.nameAr.trim().length).toBeGreaterThan(0);
      expect(tpl.themeTokens.primaryColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(tpl.themeTokens.accentColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(tpl.themeTokens.stickyCtaBar).toBe(true);
      expect(["top", "after-benefits"]).toContain(tpl.orderFormPlacement);
      expect(tpl.blocks.length).toBeGreaterThanOrEqual(6);
      expect(tpl.blocks.some((b) => b.type === "CodOrderForm")).toBe(true);

      const builderDoc = toBuilderDocumentFromTemplate50(tpl);
      expect(builderDoc.blocks.length).toBeGreaterThanOrEqual(5);
    }

    expect(findTemplate50ById("foorweb-express-rtl")?.category).toBe("direct-cod-flash-deals");
  });
});
