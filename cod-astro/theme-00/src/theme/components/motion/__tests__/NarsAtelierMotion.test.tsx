// @vitest-environment node
/// <reference types="vitest/globals" />

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NarsAtelierMotion, type NarsAtelierPrimaryProduct } from "../NarsAtelierMotion";

const beautyProduct: NarsAtelierPrimaryProduct = {
  id: "prod-oud-elixir",
  name: "Éclat Velours & Oud Elixir",
  price: 4200,
  comparePrice: 5400,
  images: [
    "https://media.boutique.test/oud-1.webp",
    "https://media.boutique.test/oud-2.webp",
    "https://media.boutique.test/oud-3.webp",
  ],
  description: "Sérum et parfum longue tenue.",
  variantOptions: [
    {
      name: "Shade",
      values: [
        { value: "Rose Nude", hexColor: "#C87D7B" },
        { value: "Velvet Berry", hexColor: "#7A2E45" },
      ],
    },
    {
      name: "Volume",
      values: [
        { value: "30ml" },
        { value: "50ml" },
        { value: "100ml" },
      ],
    },
  ],
  variants: [
    {
      id: "v-1",
      name: "Rose Nude / 30ml",
      options: { Shade: "Rose Nude", Volume: "30ml" },
      price: 3600,
      inventory: 10,
    },
    {
      id: "v-2",
      name: "Rose Nude / 50ml",
      options: { Shade: "Rose Nude", Volume: "50ml" },
      price: 4200,
      inventory: 8,
    },
    {
      id: "v-3",
      name: "Velvet Berry / 100ml",
      options: { Shade: "Velvet Berry", Volume: "100ml" },
      price: 5900,
      inventory: 5,
    },
  ],
};

describe("NarsAtelierMotion mobile 375px & beauty COD stage", () => {
  it("enforces overflow-x-clip, compact mobile stage, >=44px touch targets, and dir='ltr' DZD pricing", () => {
    const html = renderToStaticMarkup(
      <NarsAtelierMotion
        product={beautyProduct}
        isRTL={true}
        currency="DZD"
        storeName="Atelier Alger"
        scarcityOffer={{ enabled: true, label: "عرض محدود", countdownMinutes: 15 }}
      />,
    );

    expect(html).toContain("overflow-x-clip");
    expect(html).toContain("aspect-[4/4.3]");
    expect(html).toContain("max-h-[54vh]");
    expect(html).toContain("min-h-[44px] min-w-[44px]");
    expect(html).toContain("touch-manipulation");
    expect(html).toContain('dir="ltr"');
    expect(html).toContain("DZD");
    expect(html).toContain("30ml");
    expect(html).toContain("50ml");
    expect(html).toContain("100ml");
    expect(html).toContain("Rose Nude");
    expect(html).toContain("عرض محدود");
  });

  it("supports quantityBundles disabled and custom modes plus toggleable scarcityOffer", () => {
    const disabledHtml = renderToStaticMarkup(
      <NarsAtelierMotion
        product={beautyProduct}
        currency="DZD"
        quantityBundles={{ enabled: false, tiers: [] }}
        scarcityOffer={{ enabled: false }}
      />,
    );
    expect(disabledHtml).not.toContain("nars-2");
    expect(disabledHtml).not.toContain("15:00");

    const customHtml = renderToStaticMarkup(
      <NarsAtelierMotion
        product={beautyProduct}
        currency="DZD"
        quantityBundles={{
          enabled: true,
          tiers: [
            { qty: 1, label: "عبوة واحدة", discountType: "fixed", discountValue: 0 },
            { qty: 2, label: "ثنائي التوفير", discountType: "percent", discountValue: 15, badge: "-15%", freeShipping: true },
          ],
        }}
      />,
    );
    expect(customHtml).toContain("ثنائي التوفير");
    expect(customHtml).toContain("-15%");
  });

  it("renders cine-storyboard studio pedestal mode with object-contain and editorial toggle", () => {
    const cineHtml = renderToStaticMarkup(
      <NarsAtelierMotion
        product={beautyProduct}
        isRTL={true}
        currency="DZD"
        motionMode="cine-storyboard"
      />,
    );
    expect(cineHtml).toContain('data-motion-mode="cine-storyboard"');
    expect(cineHtml).toContain("object-contain");
    expect(cineHtml).toContain("سينما ستوديو");
    expect(cineHtml).toContain("كلاسيكي");
    expect(cineHtml).toContain("1/3");

    const editorialHtml = renderToStaticMarkup(
      <NarsAtelierMotion
        product={beautyProduct}
        isRTL={false}
        currency="DZD"
        motionMode="editorial"
      />,
    );
    expect(editorialHtml).toContain('data-motion-mode="editorial"');
    expect(editorialHtml).toContain("object-cover");
  });
});
