import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import React from "react";
import { MotionConfig } from "framer-motion";
import { en } from "@/theme/content/en";
import { ar } from "@/theme/content/ar";
import {
  SoleBentoMotion,
  type SoleBentoPrimaryProduct,
  type SoleBentoCatalogItem,
} from "../SoleBentoMotion";

const sneakerProduct: SoleBentoPrimaryProduct = {
  id: "prod_sole_1",
  name: "Aura Runner 01 — Chalk/Onyx",
  price: 14500,
  comparePrice: 17900,
  images: [
    "https://cdn.example.com/sole-side.webp",
    "https://cdn.example.com/sole-three-quarter.webp",
    "https://cdn.example.com/sole-heel.webp",
    "https://cdn.example.com/sole-macro.webp",
  ],
  reviewStats: {
    avgRating: 4.9,
    reviewCount: 64,
  },
  variantOptions: [
    {
      name: "Size",
      values: [{ value: "40" }, { value: "41" }, { value: "42" }, { value: "43" }],
    },
    {
      name: "Colorway",
      values: [
        { value: "CHALK", hexColor: "#F2F2F0" },
        { value: "ONYX", hexColor: "#171717" },
      ],
    },
  ],
  variants: [
    {
      id: "var_sole_42",
      name: "42 / CHALK",
      options: { Size: "42", Colorway: "CHALK" },
      price: 14500,
      inventory: 14,
      image: "https://cdn.example.com/sole-side.webp",
    },
  ],
};

const catalog: SoleBentoCatalogItem[] = [
  {
    id: "prod_sole_1",
    name: "Aura Runner 01",
    price: 14500,
    image: "https://cdn.example.com/sole-side.webp",
    categoryName: "Running",
    categorySlug: "running",
  },
  {
    id: "prod_sole_2",
    name: "Court Low 02",
    price: 13200,
    image: "https://cdn.example.com/court-low.webp",
    categoryName: "Lifestyle",
    categorySlug: "lifestyle",
  },
];

function renderWithMotion(node: React.ReactElement): string {
  return renderToStaticMarkup(
    <MotionConfig reducedMotion="user">{node}</MotionConfig>,
  );
}

describe("SoleBentoMotion asymmetric bento & COD storefront", () => {
  it("renders asymmetric Bento cards, uncropped object-contain photography, and bottom carousel", () => {
    const html = renderWithMotion(
      <SoleBentoMotion
        product={sneakerProduct}
        products={catalog}
        content={en}
        isRTL={false}
        currency="DZD"
        storeName="SOLE STUDIO"
        scarcityOffer={{ enabled: true, countdownMinutes: 15 }}
      />,
    );

    expect(html).toContain('data-template="sole-bento"');
    expect(html).toContain('data-sole-bento-stage="true"');
    expect(html).toContain("sole-bento-card");
    expect(html).toContain("sole-bento-viewer");
    expect(html).toContain("sole-product-image");
    expect(html).toContain("overflow-x-clip");
    expect(html).toContain("min-w-0");
    expect(html).toContain("touch-manipulation");
    expect(html).toContain("Limited Stock");
    expect(html).toContain("Explore Models");
    expect(html).toContain('dir="ltr"');
    expect(html).toContain("DZD");
  });

  it("supports RTL Arabic content and respects quantityBundles disabled mode", () => {
    const html = renderWithMotion(
      <SoleBentoMotion
        product={sneakerProduct}
        products={catalog}
        content={ar}
        isRTL={true}
        currency="دج"
        quantityBundles={{ enabled: false, tiers: [] }}
      />,
    );

    expect(html).toContain('dir="rtl"');
    expect(html).toContain(ar.soleBentoOrderCta);
    expect(html).not.toContain(ar.soleBentoBundleTitle);
  });
});
