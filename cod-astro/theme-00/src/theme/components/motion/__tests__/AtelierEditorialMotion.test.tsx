import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import React from "react";
import { MotionConfig } from "framer-motion";
import { en } from "@/theme/content/en";
import { ar } from "@/theme/content/ar";
import {
  AtelierEditorialMotion,
  type AtelierEditorialPrimaryProduct,
  type AtelierEditorialCatalogItem,
} from "../AtelierEditorialMotion";

const handbagProduct: AtelierEditorialPrimaryProduct = {
  id: "prod_atelier_1",
  name: "Sac Cabas Cuir Grainé — Édition Atelier",
  price: 24500,
  comparePrice: 28900,
  images: [
    "https://cdn.example.com/atelier-texture.webp",
    "https://cdn.example.com/atelier-craft.webp",
    "https://cdn.example.com/atelier-interior.webp",
    "https://cdn.example.com/atelier-model.webp",
  ],
  variantOptions: [
    {
      name: "Format",
      values: [{ value: "Mini" }, { value: "Medium" }, { value: "Tote" }],
    },
    {
      name: "Colorway",
      values: [
        { value: "ECRU", hexColor: "#FAF8F5" },
        { value: "ESPRESSO", hexColor: "#3D2B1F" },
      ],
    },
  ],
  variants: [
    {
      id: "var_atelier_med",
      name: "Medium / ECRU",
      options: { Format: "Medium", Colorway: "ECRU" },
      price: 24500,
      inventory: 8,
      image: "https://cdn.example.com/atelier-texture.webp",
    },
  ],
};

const catalog: AtelierEditorialCatalogItem[] = [
  {
    id: "prod_atelier_1",
    name: "Sac Cabas Cuir Grainé",
    price: 24500,
    image: "https://cdn.example.com/atelier-texture.webp",
    categoryName: "Totes",
    categorySlug: "totes",
  },
  {
    id: "prod_atelier_2",
    name: "Pochette Soirée Laiton",
    price: 16900,
    image: "https://cdn.example.com/atelier-clutch.webp",
    categoryName: "Clutches",
    categorySlug: "clutches",
  },
];

function renderWithMotion(node: React.ReactElement): string {
  return renderToStaticMarkup(
    <MotionConfig reducedMotion="user">{node}</MotionConfig>,
  );
}

describe("AtelierEditorialMotion fashion-magazine & 69-Wilaya COD storefront", () => {
  it("renders Editorial & Collection tabs, uncropped stage photography, and 375px-safe layout", () => {
    const html = renderWithMotion(
      <AtelierEditorialMotion
        product={handbagProduct}
        products={catalog}
        content={en}
        isRTL={false}
        currency="DZD"
        storeName="MAISON ATELIER"
        scarcityOffer={{ enabled: true, countdownMinutes: 20 }}
      />,
    );

    expect(html).toContain('data-template="atelier-editorial"');
    expect(html).toContain('data-atelier-editorial-stage="true"');
    expect(html).toContain('data-atelier-mode="editorial"');
    expect(html).toContain("Editorial");
    expect(html).toContain("Collection");
    expect(html).toContain("atelier-product-image");
    expect(html).toContain("overflow-x-clip");
    expect(html).toContain("min-w-0");
    expect(html).toContain("touch-manipulation");
    expect(html).toContain("Limited Atelier Run");
    expect(html).toContain('dir="ltr"');
    expect(html).toContain("DZD");
  });

  it("supports RTL Arabic content and respects quantityBundles disabled mode", () => {
    const html = renderWithMotion(
      <AtelierEditorialMotion
        product={handbagProduct}
        products={catalog}
        content={ar}
        isRTL={true}
        currency="دج"
        quantityBundles={{ enabled: false, tiers: [] }}
      />,
    );

    expect(html).toContain('dir="rtl"');
    expect(html).toContain(ar.atelierEditorialOrderCta);
    expect(html).not.toContain(ar.atelierEditorialBundleTitle);
  });
});
