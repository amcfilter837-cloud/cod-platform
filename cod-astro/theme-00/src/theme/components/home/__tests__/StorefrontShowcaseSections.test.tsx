import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MotionConfig } from "framer-motion";
import { ar } from "@/theme/content/ar";
import { en } from "@/theme/content/en";
import { fr } from "@/theme/content/fr";
import { storefrontHomeSectionsAr } from "@/theme/content/ar/storefront-home-sections";
import { storefrontHomeSectionsEn } from "@/theme/content/en/storefront-home-sections";
import { storefrontHomeSectionsFr } from "@/theme/content/fr/storefront-home-sections";
import {
  StorefrontShowcaseSections,
  type ShowcaseProductItem,
} from "../StorefrontShowcaseSections";

const sampleProducts: ShowcaseProductItem[] = [
  {
    id: "p1",
    name: "Cashmere Coat",
    price: 24500,
    image: "https://cdn.example.com/coat.webp",
    href: "/lp/cashmere-coat",
    categoryName: "Outerwear",
    categorySlug: "outerwear",
    niche: "fashion",
    bundleMode: "custom",
  },
  {
    id: "p2",
    name: "Silk Scarf",
    price: 4900,
    image: "https://cdn.example.com/scarf.webp",
    href: "/lp/silk-scarf",
    categoryName: "Accessories",
    categorySlug: "accessories",
    niche: "accessories",
  },
];

describe("StorefrontShowcaseSections Shop by Category & Best Sellers", () => {
  it("renders Shop by Category and Best Sellers with real store products and 375px guards", () => {
    const html = renderToStaticMarkup(
      <MotionConfig reducedMotion="user">
        <StorefrontShowcaseSections
          products={sampleProducts}
          content={en}
          isRTL={false}
          locale="en"
          currency="DZD"
          catalogHref="/products"
        />
      </MotionConfig>,
    );

    expect(html).toContain('data-storefront-showcase-sections="true"');
    expect(html).toContain('data-testid="storefront-niche-filter"');
    expect(html).toContain(storefrontHomeSectionsEn.nicheFilter.allLabel);
    expect(html).toContain(storefrontHomeSectionsEn.categoriesSection.title);
    expect(html).toContain(storefrontHomeSectionsEn.bestSellersSection.title);
    expect(html).toContain(storefrontHomeSectionsEn.bestSellersSection.bundleBadgeLabel);
    expect(html).toContain("Outerwear");
    expect(html).toContain("Accessories");
    expect(html).toContain("Cashmere Coat");
    expect(html).toContain("object-contain");
    expect(html).toContain("overflow-x-clip");
    expect(html).toContain("min-w-0");
    expect(html).toContain('dir="ltr"');
  });

  it("renders compact empty-state banner when store has zero products", () => {
    const arHtml = renderToStaticMarkup(
      <MotionConfig reducedMotion="user">
        <StorefrontShowcaseSections
          products={[]}
          content={ar}
          isRTL={true}
          locale="ar"
          currency="DZD"
          catalogHref="/products"
        />
      </MotionConfig>,
    );

    expect(arHtml).toContain('dir="rtl"');
    expect(arHtml).toContain(storefrontHomeSectionsAr.emptyStoreBanner.title);
    expect(arHtml).not.toContain("Cashmere Coat");

    const frHtml = renderToStaticMarkup(
      <MotionConfig reducedMotion="user">
        <StorefrontShowcaseSections
          products={sampleProducts}
          content={fr}
          isRTL={false}
          locale="fr"
          currency="DZD"
          catalogHref="/products"
        />
      </MotionConfig>,
    );
    expect(frHtml).toContain(storefrontHomeSectionsFr.categoriesSection.title);
    expect(frHtml).toContain(storefrontHomeSectionsFr.bestSellersSection.title);
  });
});
