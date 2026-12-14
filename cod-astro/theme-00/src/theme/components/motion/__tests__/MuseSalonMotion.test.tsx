import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import React from "react";
import { MotionConfig } from "framer-motion";
import { en } from "@/theme/content/en";
import { ar } from "@/theme/content/ar";
import {
  MuseSalonMotion,
  type MuseSalonPrimaryProduct,
  type MuseSalonCatalogItem,
} from "../MuseSalonMotion";

const salonService: MuseSalonPrimaryProduct = {
  id: "prod_muse_1",
  name: "Botanical Silk Hair Ritual",
  price: 6800,
  comparePrice: 8500,
  images: [
    "https://cdn.example.com/muse-result.webp",
    "https://cdn.example.com/muse-ritual.webp",
    "https://cdn.example.com/muse-detail.webp",
  ],
  reviewStats: {
    avgRating: 4.9,
    reviewCount: 53,
  },
  variantOptions: [
    {
      name: "Specialist",
      values: [{ value: "Master Stylist" }, { value: "Senior Specialist" }],
    },
    {
      name: "Tone",
      values: [
        { value: "Ivory", hexColor: "#FAF7F2" },
        { value: "Olive", hexColor: "#5D6652" },
      ],
    },
  ],
  variants: [
    {
      id: "var_muse_1",
      name: "Master Stylist / Ivory",
      options: { Specialist: "Master Stylist", Tone: "Ivory" },
      price: 6800,
      inventory: 10,
      image: "https://cdn.example.com/muse-result.webp",
    },
  ],
};

const catalog: MuseSalonCatalogItem[] = [
  {
    id: "prod_muse_1",
    name: "Botanical Silk Hair Ritual",
    price: 6800,
    image: "https://cdn.example.com/muse-result.webp",
  },
  {
    id: "prod_muse_2",
    name: "Minimalist Gel Manicure",
    price: 4200,
    image: "https://cdn.example.com/muse-manicure.webp",
  },
];

function renderWithMotion(node: React.ReactElement): string {
  return renderToStaticMarkup(
    <MotionConfig reducedMotion="user">{node}</MotionConfig>,
  );
}

describe("MuseSalonMotion 3-column Bento & 69-Wilaya COD storefront", () => {
  it("renders 3-column Bento layout with 11 salon tabs, uncropped photography, and 375px-safe layout", () => {
    const html = renderWithMotion(
      <MuseSalonMotion
        product={salonService}
        products={catalog}
        content={en}
        isRTL={false}
        currency="DZD"
        storeName="Muse Salon"
        scarcityOffer={{ enabled: true, countdownMinutes: 15 }}
      />,
    );

    expect(html).toContain('data-template="muse-salon"');
    expect(html).toContain('data-muse-salon-stage="true"');
    expect(html).toContain('data-muse-nav-tab="hair"');
    expect(html).toContain('data-muse-nav-tab="manicure"');
    expect(html).toContain('data-muse-nav-tab="pedicure"');
    expect(html).toContain('data-muse-nav-tab="makeup"');
    expect(html).toContain('data-muse-nav-tab="brows"');
    expect(html).toContain('data-muse-nav-tab="lashes"');
    expect(html).toContain('data-muse-nav-tab="skincare"');
    expect(html).toContain('data-muse-nav-tab="specialists"');
    expect(html).toContain('data-muse-nav-tab="portfolio"');
    expect(html).toContain('data-muse-nav-tab="reviews"');
    expect(html).toContain('data-muse-nav-tab="contacts"');
    expect(html).toContain("muse-product-image");
    expect(html).toContain("overflow-x-clip");
    expect(html).toContain("min-w-0");
    expect(html).toContain("touch-manipulation");
    expect(html).toContain('dir="ltr"');
    expect(html).toContain("DZD");
  });

  it("supports RTL Arabic content and respects quantityBundles disabled mode", () => {
    const html = renderWithMotion(
      <MuseSalonMotion
        product={salonService}
        products={catalog}
        content={ar}
        isRTL={true}
        currency="دج"
        quantityBundles={{ enabled: false, tiers: [] }}
      />,
    );

    expect(html).toContain('dir="rtl"');
    expect(html).toContain(ar.museSalonBookCta);
    expect(html).not.toContain(ar.museSalonBundlesTitle);
  });
});
