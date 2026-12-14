// @vitest-environment node
/// <reference types="vitest/globals" />

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Streetwear3dMotion, type Streetwear3dPrimaryProduct } from "../Streetwear3dMotion";

const streetwearProduct: Streetwear3dPrimaryProduct = {
  id: "prod-hoodie-3d",
  name: "Oversized Boxy Hoodie",
  price: 5800,
  comparePrice: 7200,
  images: [
    "https://media.boutique.test/hoodie-front.webp",
    "https://media.boutique.test/hoodie-back.webp",
    "https://media.boutique.test/hoodie-model.webp",
    "https://media.boutique.test/hoodie-details.webp",
  ],
  description: "Heavyweight cotton streetwear hoodie.",
  variantOptions: [
    {
      name: "Color",
      values: [
        { value: "Onyx Black", hexColor: "#111111" },
        { value: "Acid Lime", hexColor: "#CCFF00" },
      ],
    },
    {
      name: "Size",
      values: [
        { value: "M" },
        { value: "L" },
        { value: "XL" },
      ],
    },
  ],
  variants: [
    {
      id: "v-1",
      name: "Onyx Black / M",
      options: { Color: "Onyx Black", Size: "M" },
      price: 5800,
      inventory: 12,
    },
    {
      id: "v-2",
      name: "Acid Lime / L",
      options: { Color: "Acid Lime", Size: "L" },
      price: 6200,
      inventory: 6,
    },
  ],
};

describe("Streetwear3dMotion sequential cine-stage & 375px COD stage", () => {
  it("enforces overflow-x-clip, >=44px touch targets, object-contain, and dir='ltr' DZD pricing", () => {
    const html = renderToStaticMarkup(
      <Streetwear3dMotion
        product={streetwearProduct}
        isRTL={true}
        currency="DZD"
        storeName="Algiers Drop"
        scarcityOffer={{ enabled: true, label: "عرض محدود", countdownMinutes: 20 }}
      />,
    );

    expect(html).toContain("overflow-x-clip");
    expect(html).toContain("min-h-[44px] min-w-[44px]");
    expect(html).toContain("touch-manipulation");
    expect(html).toContain("object-contain");
    expect(html).toContain('dir="ltr"');
    expect(html).toContain("DZD");
    expect(html).toContain("Onyx Black");
    expect(html).toContain("Acid Lime");
    expect(html).toContain("M");
    expect(html).toContain("L");
    expect(html).toContain("XL");
    expect(html).toContain("عرض محدود");
  });

  it("supports quantityBundles disabled and custom modes plus toggleable scarcityOffer", () => {
    const disabledHtml = renderToStaticMarkup(
      <Streetwear3dMotion
        product={streetwearProduct}
        currency="DZD"
        quantityBundles={{ enabled: false, tiers: [] }}
        scarcityOffer={{ enabled: false }}
      />,
    );
    expect(disabledHtml).not.toContain("sw3d-2");
    expect(disabledHtml).not.toContain("20:00");

    const customHtml = renderToStaticMarkup(
      <Streetwear3dMotion
        product={streetwearProduct}
        currency="DZD"
        quantityBundles={{
          enabled: true,
          tiers: [
            { qty: 1, label: "قطعة واحدة", discountType: "fixed", discountValue: 0 },
            { qty: 2, label: "عرض الثنائي", discountType: "percent", discountValue: 15, badge: "-15%", freeShipping: true },
          ],
        }}
      />,
    );
    expect(customHtml).toContain("عرض الثنائي");
    expect(customHtml).toContain("-15%");
  });

  it("renders cine-storyboard sequential angle stage by default and supports 3d-stage toggle", () => {
    const cineHtml = renderToStaticMarkup(
      <Streetwear3dMotion
        product={streetwearProduct}
        isRTL={true}
        currency="DZD"
        motionMode="cine-storyboard"
      />,
    );
    expect(cineHtml).toContain('data-motion-mode="cine-storyboard"');
    expect(cineHtml).toContain("object-contain");
    expect(cineHtml).toContain("سينما ستوديو");
    expect(cineHtml).toContain("منصة 3D");
    expect(cineHtml).toContain("1/4");
    expect(cineHtml).toContain("أمامي");
    expect(cineHtml).toContain("خلفي");
    expect(cineHtml).toContain("على العارض");
    expect(cineHtml).toContain("التفاصيل");

    const stageHtml = renderToStaticMarkup(
      <Streetwear3dMotion
        product={streetwearProduct}
        isRTL={false}
        currency="DZD"
        motionMode="3d-stage"
      />,
    );
    expect(stageHtml).toContain('data-motion-mode="3d-stage"');
    expect(stageHtml).toContain("object-contain");
  });
});
