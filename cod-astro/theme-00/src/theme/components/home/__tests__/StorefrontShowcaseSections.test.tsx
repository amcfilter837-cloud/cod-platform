import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MotionConfig } from "framer-motion";
import { ar } from "@/theme/content/ar";
import { en } from "@/theme/content/en";
import { fr } from "@/theme/content/fr";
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
  },
  {
    id: "p2",
    name: "Silk Scarf",
    price: 4900,
    image: "https://cdn.example.com/scarf.webp",
    href: "/lp/silk-scarf",
    categoryName: "Accessories",
    categorySlug: "accessories",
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
          currency="DZD"
          catalogHref="/products"
        />
      </MotionConfig>,
    );

    expect(html).toContain('data-storefront-showcase-sections="true"');
    expect(html).toContain(en.categoriesSection);
    expect(html).toContain(en.bestSellersSection);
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
          currency="DZD"
          catalogHref="/products"
        />
      </MotionConfig>,
    );

    expect(arHtml).toContain('dir="rtl"');
    expect(arHtml).toContain(ar.emptyStoreTitle);
    expect(arHtml).not.toContain("Cashmere Coat");

    const frHtml = renderToStaticMarkup(
      <MotionConfig reducedMotion="user">
        <StorefrontShowcaseSections
          products={sampleProducts}
          content={fr}
          isRTL={false}
          currency="DZD"
          catalogHref="/products"
        />
      </MotionConfig>,
    );
    expect(frHtml).toContain(fr.categoriesSection);
    expect(frHtml).toContain(fr.bestSellersSection);
  });
});
