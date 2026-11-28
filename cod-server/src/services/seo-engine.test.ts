import { describe, expect, it } from "vitest";
import { createTestD1 } from "@/test-utils/d1";
import {
  computeSeoScore,
  generateBilingualAlgerianSeo,
  sanitizeSeoSlug,
} from "../../../cod-shared/seo/analyzer";
import {
  deleteSlugRedirect,
  listSlugRedirects,
  recordSlugRedirect,
  resolveSlugRedirect,
} from "@/services/seo-engine";

describe("Enterprise SEO & AEO Engine", () => {
  it("computes SEO score, sanitizes bilingual slugs, and generates AR/FR FAQs", () => {
    expect(sanitizeSeoSlug("حذاء رجالي جلد أسود - 2026!")).toBe("حذاء-رجالي-جلد-أسود-2026");
    expect(sanitizeSeoSlug("Chaussure Homme Cuir Noir")).toBe("chaussure-homme-cuir-noir");

    const generated = generateBilingualAlgerianSeo({
      title: "ساعة ذكية مقاومة للماء",
      priceDzd: 4500,
      storeName: "Alger Tech",
    });

    expect(generated.seoTitle.length).toBeGreaterThanOrEqual(20);
    expect(generated.seoDescription).toContain("Livraison 58 wilayas");
    expect(generated.faqs).toHaveLength(4);

    const analysis = computeSeoScore({
      title: "ساعة ذكية مقاومة للماء | توصيل 58 ولاية الجزائر",
      description:
        "اطلب ساعة ذكية مقاومة للماء الآن مع الدفع عند الاستلام والتوصيل السريع لجميع ولايات الجزائر الـ 58. جودة مضمونة ومعاينة قبل الدفع.",
      slug: generated.slug,
      imageAlt: "ساعة ذكية مقاومة للماء",
      faqs: generated.faqs,
    });
    expect(analysis.score).toBe(100);
  });

  it("records, resolves, lists, and deletes 301 slug redirects in D1", async () => {
    const { db } = await createTestD1();

    const created = await recordSlugRedirect(db, {
      oldPath: "/p/old-shoes",
      newPath: "/p/chaussure-cuir-noir",
      entityType: "product",
    });
    expect(created).not.toBeNull();

    const target = await resolveSlugRedirect(db, "/p/old-shoes");
    expect(target).toBe("/p/chaussure-cuir-noir");

    const all = await listSlugRedirects(db);
    expect(all).toHaveLength(1);

    const deleted = await deleteSlugRedirect(db, created!.id);
    expect(deleted).toBe(true);
    expect(await resolveSlugRedirect(db, "/p/old-shoes")).toBeNull();
  }, 60_000);
});
