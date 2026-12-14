import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import React from "react";
import { MotionConfig } from "framer-motion";
import { en } from "@/theme/content/en";
import { ar } from "@/theme/content/ar";
import {
  EyewearOneFrameMotion,
  type EyewearOneFramePrimaryProduct,
} from "../EyewearOneFrameMotion";

const eyewearProduct: EyewearOneFramePrimaryProduct = {
  id: "prod_eyewear_1",
  name: "Atelier Acetate One-Frame",
  price: 12500,
  comparePrice: 15500,
  images: [
    "https://cdn.example.com/eyewear-front.webp",
    "https://cdn.example.com/eyewear-profile.webp",
    "https://cdn.example.com/eyewear-hinge.webp",
    "https://cdn.example.com/eyewear-lens.webp",
  ],
  reviewStats: {
    avgRating: 4.9,
    reviewCount: 41,
  },
  variantOptions: [
    {
      name: "Frame Fit",
      values: [{ value: "48-20" }, { value: "50-21" }, { value: "52-22" }],
    },
    {
      name: "Model",
      values: [
        { value: "DEFAULT", hexColor: "#111111" },
        { value: "BUSINESS", hexColor: "#3F3F46" },
        { value: "STREET", hexColor: "#52525B" },
        { value: "ACTIVE", hexColor: "#71717A" },
        { value: "COUTURE", hexColor: "#09090B" },
      ],
    },
  ],
  variants: [
    {
      id: "var_default",
      name: "50-21 / DEFAULT",
      options: { "Frame Fit": "50-21", Model: "DEFAULT" },
      price: 12500,
      inventory: 12,
      image: "https://cdn.example.com/eyewear-front.webp",
    },
  ],
};

function renderWithMotion(node: React.ReactElement): string {
  return renderToStaticMarkup(
    <MotionConfig reducedMotion="user">{node}</MotionConfig>,
  );
}

describe("EyewearOneFrameMotion style-switch & 375px COD storefront", () => {
  it("renders Style-Switch tabs, unobstructed object-contain photography, and 375px-safe layout", () => {
    const html = renderWithMotion(
      <EyewearOneFrameMotion
        product={eyewearProduct}
        content={en}
        isRTL={false}
        currency="DZD"
        storeName="Atelier Optique"
      />,
    );

    expect(html).toContain('data-eyewear-one-frame-stage="true"');
    expect(html).toContain('data-active-style="DEFAULT"');
    expect(html).toContain('data-style-switch="DEFAULT"');
    expect(html).toContain('data-style-switch="BUSINESS"');
    expect(html).toContain('data-style-switch="STREET"');
    expect(html).toContain('data-style-switch="ACTIVE"');
    expect(html).toContain('data-style-switch="COUTURE"');
    expect(html).toContain("ONE FRAME. EVERY VERSION.");
    expect(html).toContain("object-contain");
    expect(html).toContain("overflow-x-clip");
    expect(html).toContain("min-w-0");
    expect(html).toContain("min-h-[240px]");
    expect(html).toContain("max-h-[260px]");
    expect(html).toContain("min-h-[44px] min-w-[44px]");
    expect(html).toContain("touch-manipulation");
    expect(html).toContain('dir="ltr"');
    expect(html).toContain("DZD");
  });

  it("supports per-product quantity bundles override (disabled hides bundles)", () => {
    const html = renderWithMotion(
      <EyewearOneFrameMotion
        product={eyewearProduct}
        content={en}
        isRTL={false}
        quantityBundles={{ enabled: false, tiers: [] }}
      />,
    );
    expect(html).not.toContain(en.eyewearOneFrameBundleTitle);
  });

  it("renders scarcity indicator when enabled and supports RTL Arabic pack", () => {
    const html = renderWithMotion(
      <EyewearOneFrameMotion
        product={eyewearProduct}
        content={ar}
        isRTL={true}
        scarcityOffer={{ enabled: true, label: "Limited Studio Drop", countdownMinutes: 15 }}
      />,
    );
    expect(html).toContain('dir="rtl"');
    expect(html).toContain("15:00");
    expect(html).toContain(ar.eyewearOneFrameHeadline);
  });
});
