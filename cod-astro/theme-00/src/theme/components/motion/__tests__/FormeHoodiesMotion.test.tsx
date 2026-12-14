// @vitest-environment node
/// <reference types="vitest/globals" />

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FormeHoodiesMotion, type FormeHoodiesPrimaryProduct } from "../FormeHoodiesMotion";
import { resolveColorHex } from "@/theme/utils/showcase-mode";

const formeProduct: FormeHoodiesPrimaryProduct = {
  id: "prod-forme-hoodie",
  name: "FORME Heavyweight Boxy Hoodie",
  price: 6400,
  comparePrice: 7800,
  images: [
    "https://media.boutique.test/forme-obsidian.webp",
    "https://media.boutique.test/forme-bone.webp",
    "https://media.boutique.test/forme-stone.webp",
    "https://media.boutique.test/forme-forest.webp",
  ],
  description: "460gsm brushed fleece with expressive oversized silhouette.",
  variantOptions: [
    {
      name: "Colorway",
      values: [
        { value: "OBSIDIAN", hexColor: "#141416" },
        { value: "BONE", hexColor: "#EDE8DF" },
        { value: "STONE", hexColor: "#C6C0B6" },
        { value: "FOREST", hexColor: "#1E3A2F" },
        { value: "SAND", hexColor: "#DEC5A4" },
        { value: "CRIMSON", hexColor: "#8B1E24" },
      ],
    },
    {
      name: "Size",
      values: [
        { value: "XS" },
        { value: "S" },
        { value: "M" },
        { value: "L" },
        { value: "XL" },
        { value: "XXL" },
      ],
    },
  ],
  variants: [
    {
      id: "fh-v-1",
      name: "OBSIDIAN / M",
      options: { Colorway: "OBSIDIAN", Size: "M" },
      price: 6400,
      inventory: 15,
    },
    {
      id: "fh-v-2",
      name: "CRIMSON / L",
      options: { Colorway: "CRIMSON", Size: "L" },
      price: 6800,
      inventory: 7,
    },
  ],
};

describe("FormeHoodiesMotion stage & 375px COD storefront", () => {
  it("renders light stage, backdrop typography, side previews, swatches, sizes, and dir='ltr' DZD pricing", () => {
    const html = renderToStaticMarkup(
      <FormeHoodiesMotion
        product={formeProduct}
        isRTL={true}
        currency="DZD"
        storeName="FORME"
        scarcityOffer={{ enabled: true, label: "إصدار محدود", countdownMinutes: 15 }}
      />,
    );

    expect(html).toContain('data-forme-hoodies-stage="true"');
    expect(html).toContain("overflow-x-clip");
    expect(html).toContain("min-w-0");
    expect(html).toContain("min-h-[240px]");
    expect(html).toContain("max-h-[260px]");
    expect(html).toContain("clamp(2.75rem,13vw,10.5rem)");
    expect(html).toContain("min-h-[44px] min-w-[44px]");
    expect(html).toContain("touch-manipulation");
    expect(html).toContain("object-contain");
    expect(html).toContain('dir="ltr"');
    expect(html).toContain("DZD");
    expect(html).toContain("FORME");
    expect(html).toContain("1/4");
    expect(html).toContain("OBSIDIAN");
    expect(html).toContain("BONE");
    expect(html).toContain("STONE");
    expect(html).toContain("FOREST");
    expect(html).toContain("SAND");
    expect(html).toContain("CRIMSON");
    expect(html).toContain("XS");
    expect(html).toContain("XXL");
    expect(html).toContain("إصدار محدود");
    expect(html).toContain("15:00");
  });

  it("supports quantityBundles disabled and custom modes plus toggleable scarcityOffer", () => {
    const disabledHtml = renderToStaticMarkup(
      <FormeHoodiesMotion
        product={formeProduct}
        currency="DZD"
        quantityBundles={{ enabled: false, tiers: [] }}
        scarcityOffer={{ enabled: false }}
      />,
    );
    expect(disabledHtml).not.toContain("2 ×");
    expect(disabledHtml).not.toContain("15:00");

    const customHtml = renderToStaticMarkup(
      <FormeHoodiesMotion
        product={formeProduct}
        currency="DZD"
        quantityBundles={{
          enabled: true,
          tiers: [
            { qty: 1, label: "هودي واحد", discountType: "fixed", discountValue: 0 },
            { qty: 2, label: "عرض الثنائي", discountType: "percent", discountValue: 15, badge: "-15%", freeShipping: true },
          ],
        }}
      />,
    );
    expect(customHtml).toContain("عرض الثنائي");
    expect(customHtml).toContain("-15%");
  });

  it("resolves crisp hex swatches for all Forme Hoodies colorways", () => {
    expect(resolveColorHex("OBSIDIAN", "#000000")).toBe("#141416");
    expect(resolveColorHex("BONE", "#000000")).toBe("#EDE8DF");
    expect(resolveColorHex("STONE", "#000000")).toBe("#C6C0B6");
    expect(resolveColorHex("FOREST", "#000000")).toBe("#1E3A2F");
    expect(resolveColorHex("SAND", "#000000")).toBe("#DEC5A4");
    expect(resolveColorHex("CRIMSON", "#000000")).toBe("#8B1E24");
  });
});
