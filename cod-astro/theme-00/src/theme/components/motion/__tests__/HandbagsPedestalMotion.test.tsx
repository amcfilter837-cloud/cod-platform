// @vitest-environment node
/// <reference types="vitest/globals" />

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  HandbagsPedestalMotion,
  type HandbagsPedestalPrimaryProduct,
} from "../HandbagsPedestalMotion";
import { resolveColorHex } from "@/theme/utils/showcase-mode";

const handbagProduct: HandbagsPedestalPrimaryProduct = {
  id: "prod-handbag-pedestal",
  name: "Maison Terracotta Leather Tote",
  price: 12500,
  comparePrice: 15000,
  images: [
    "https://media.boutique.test/bag-descent.webp",
    "https://media.boutique.test/bag-hardware.webp",
    "https://media.boutique.test/bag-leather.webp",
    "https://media.boutique.test/bag-arch.webp",
  ],
  description: "Full-grain calfskin structured tote with brushed gold clasp.",
  variantOptions: [
    {
      name: "Colorway",
      values: [
        { value: "IVORY", hexColor: "#FAF3E8" },
        { value: "TERRACOTTA", hexColor: "#C46D45" },
        { value: "SAND", hexColor: "#DEC5A4" },
        { value: "ESPRESSO", hexColor: "#4A2C2A" },
      ],
    },
    {
      name: "Size",
      values: [
        { value: "Mini" },
        { value: "Medium" },
        { value: "Tote" },
      ],
    },
  ],
  variants: [
    {
      id: "hp-v-1",
      name: "TERRACOTTA / Medium",
      options: { Colorway: "TERRACOTTA", Size: "Medium" },
      price: 12500,
      inventory: 12,
    },
    {
      id: "hp-v-2",
      name: "ESPRESSO / Tote",
      options: { Colorway: "ESPRESSO", Size: "Tote" },
      price: 14200,
      inventory: 6,
    },
  ],
};

describe("HandbagsPedestalMotion cine-stage & 375px COD storefront", () => {
  it("renders warm stone pedestal stage, sequential panels, swatches, sizes, and dir='ltr' DZD pricing", () => {
    const html = renderToStaticMarkup(
      <HandbagsPedestalMotion
        product={handbagProduct}
        isRTL={true}
        currency="DZD"
        storeName="MAISON ALGER"
        scarcityOffer={{ enabled: true, label: "إصدار محدود", countdownMinutes: 15 }}
      />,
    );

    expect(html).toContain('data-handbags-pedestal-stage="true"');
    expect(html).toContain('data-pedestal-plinth="true"');
    expect(html).toContain("overflow-x-clip");
    expect(html).toContain("min-w-0");
    expect(html).toContain("min-h-[240px]");
    expect(html).toContain("sm:min-h-[400px]");
    expect(html).toContain("max-h-[260px]");
    expect(html).toContain("sm:max-h-[420px]");
    expect(html).toContain("min-h-[44px] min-w-[44px]");
    expect(html).toContain("touch-manipulation");
    expect(html).toContain("object-contain");
    expect(html).toContain('dir="ltr"');
    expect(html).toContain("DZD");
    expect(html).toContain("MAISON ALGER");
    expect(html).toContain("1/4");
    expect(html).toContain("IVORY");
    expect(html).toContain("TERRACOTTA");
    expect(html).toContain("SAND");
    expect(html).toContain("ESPRESSO");
    expect(html).toContain("Mini");
    expect(html).toContain("Medium");
    expect(html).toContain("Tote");
    expect(html).toContain("إصدار محدود");
    expect(html).toContain("15:00");
  });

  it("supports quantityBundles disabled and custom modes plus toggleable scarcityOffer", () => {
    const disabledHtml = renderToStaticMarkup(
      <HandbagsPedestalMotion
        product={handbagProduct}
        currency="DZD"
        quantityBundles={{ enabled: false, tiers: [] }}
        scarcityOffer={{ enabled: false }}
      />,
    );
    expect(disabledHtml).not.toContain("2 ×");
    expect(disabledHtml).not.toContain("15:00");

    const customHtml = renderToStaticMarkup(
      <HandbagsPedestalMotion
        product={handbagProduct}
        currency="DZD"
        quantityBundles={{
          enabled: true,
          tiers: [
            { qty: 1, label: "حقيبة واحدة", discountType: "fixed", discountValue: 0 },
            { qty: 2, label: "عرض الثنائي", discountType: "percent", discountValue: 15, badge: "-15%", freeShipping: true },
          ],
        }}
      />,
    );
    expect(customHtml).toContain("عرض الثنائي");
    expect(customHtml).toContain("-15%");
  });

  it("resolves warm handbag colorway swatches", () => {
    expect(resolveColorHex("IVORY", "#000000")).toBe("#FAF3E8");
    expect(resolveColorHex("TERRACOTTA", "#000000")).toBe("#C26D53");
    expect(resolveColorHex("SAND", "#000000")).toBe("#DEC5A4");
    expect(resolveColorHex("ESPRESSO", "#000000")).toBe("#4A2C2A");
    expect(resolveColorHex("TAUPE", "#000000")).toBe("#8B7E74");
  });
});
