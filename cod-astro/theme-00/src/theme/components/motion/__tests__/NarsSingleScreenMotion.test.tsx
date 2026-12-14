import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import React from "react";
import { MotionConfig } from "framer-motion";
import { en } from "@/theme/content/en";
import { ar } from "@/theme/content/ar";
import {
  NarsSingleScreenMotion,
  type NarsSinglePrimaryProduct,
  type NarsSingleCatalogItem,
} from "../NarsSingleScreenMotion";

const lipstickProduct: NarsSinglePrimaryProduct = {
  id: "prod_nars_1",
  name: "Explicit Lipstick — Pure Desire",
  price: 5900,
  comparePrice: 7200,
  images: ["https://cdn.example.com/nars-lipstick.webp"],
  variantOptions: [
    {
      name: "Shade",
      values: [
        { value: "Orgasm", hexColor: "#D96B70" },
        { value: "Cruella", hexColor: "#8B1E24" },
      ],
    },
  ],
  variants: [
    {
      id: "var_nars_1",
      name: "Orgasm",
      options: { Shade: "Orgasm" },
      price: 5900,
      inventory: 16,
      image: "https://cdn.example.com/nars-lipstick.webp",
    },
  ],
};

const quartet: NarsSingleCatalogItem[] = [
  { id: "prod_nars_1", name: "Explicit Lipstick", price: 5900, image: "https://cdn.example.com/1.webp" },
  { id: "prod_nars_2", name: "Orgasm Blush", price: 6400, image: "https://cdn.example.com/2.webp" },
  { id: "prod_nars_3", name: "Radiant Concealer", price: 5200, image: "https://cdn.example.com/3.webp" },
  { id: "prod_nars_4", name: "Light Reflecting Foundation", price: 8900, image: "https://cdn.example.com/4.webp" },
];

function renderWithMotion(node: React.ReactElement): string {
  return renderToStaticMarkup(
    <MotionConfig reducedMotion="user">{node}</MotionConfig>,
  );
}

describe("NarsSingleScreenMotion single-viewport & 69-Wilaya COD storefront", () => {
  it("renders pure white single-screen showcase, 4-item gallery, and 375px-safe layout", () => {
    const html = renderWithMotion(
      <NarsSingleScreenMotion
        product={lipstickProduct}
        products={quartet}
        content={en}
        isRTL={false}
        currency="DZD"
        storeName="NARS"
        scarcityOffer={{ enabled: true, countdownMinutes: 15 }}
      />,
    );

    expect(html).toContain('data-template="nars-single-screen"');
    expect(html).toContain('data-nars-single-stage="true"');
    expect(html).toContain("nars-single-product-image");
    expect(html).toContain('data-nars-gallery-item="prod_nars_1"');
    expect(html).toContain('data-nars-gallery-item="prod_nars_4"');
    expect(html).toContain("overflow-x-clip");
    expect(html).toContain("min-w-0");
    expect(html).toContain("touch-manipulation");
    expect(html).toContain('dir="ltr"');
    expect(html).toContain("DZD");
  });

  it("supports RTL Arabic content and respects quantityBundles disabled mode", () => {
    const html = renderWithMotion(
      <NarsSingleScreenMotion
        product={lipstickProduct}
        products={quartet}
        content={ar}
        isRTL={true}
        currency="دج"
        quantityBundles={{ enabled: false, tiers: [] }}
      />,
    );

    expect(html).toContain('dir="rtl"');
    expect(html).toContain(ar.narsSinglePrimaryCta);
    expect(html).not.toContain(ar.narsSingleBundlesTitle);
  });
});
