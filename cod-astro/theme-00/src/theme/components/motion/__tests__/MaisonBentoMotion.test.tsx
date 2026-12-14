import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MotionConfig } from "framer-motion";
import { en } from "@/theme/content/en";
import { ar } from "@/theme/content/ar";
import { fr } from "@/theme/content/fr";
import { maisonBentoContentAr } from "@/theme/content/ar/maison-bento-motion";
import { maisonBentoContentEn } from "@/theme/content/en/maison-bento-motion";
import { maisonBentoContentFr } from "@/theme/content/fr/maison-bento-motion";
import {
  MaisonBentoMotion,
  type MaisonBentoPrimaryProduct,
  type MaisonBentoCatalogItem,
} from "../MaisonBentoMotion";

const apparelProduct: MaisonBentoPrimaryProduct = {
  id: "prod_maison_1",
  name: "Silk Trench Coat — Sand",
  price: 18500,
  comparePrice: 22000,
  images: [
    "https://cdn.example.com/maison-front.webp",
    "https://cdn.example.com/maison-back.webp",
    "https://cdn.example.com/maison-side.webp",
    "https://cdn.example.com/maison-model.webp",
    "https://cdn.example.com/maison-detail.webp",
  ],
  reviewStats: {
    avgRating: 4.9,
    reviewCount: 42,
  },
  variantOptions: [
    {
      name: "Size",
      values: [{ value: "S" }, { value: "M" }, { value: "L" }],
    },
    {
      name: "Color",
      values: [
        { value: "Sand", hexColor: "#E4DFD7" },
        { value: "Noir", hexColor: "#1C1B19" },
      ],
    },
  ],
  variants: [
    {
      id: "var_maison_m",
      name: "M / Sand",
      options: { Size: "M", Color: "Sand" },
      price: 18500,
      inventory: 9,
      image: "https://cdn.example.com/maison-front.webp",
    },
  ],
};

const catalog: MaisonBentoCatalogItem[] = [
  {
    id: "prod_maison_1",
    name: "Silk Trench Coat",
    price: 18500,
    image: "https://cdn.example.com/maison-front.webp",
    categoryName: "Outerwear",
    categorySlug: "outerwear",
  },
  {
    id: "prod_maison_2",
    name: "Pleated Midi Skirt",
    price: 9800,
    image: "https://cdn.example.com/maison-skirt.webp",
    categoryName: "Skirts",
    categorySlug: "skirts",
  },
];

function renderWithMotion(node: React.ReactElement): string {
  return renderToStaticMarkup(
    <MotionConfig reducedMotion="user">{node}</MotionConfig>,
  );
}

describe("MaisonBentoMotion Ghost Mannequin & 375px COD storefront", () => {
  it("renders Ghost Mannequin angles, uncropped photography, and trilingual content packs", () => {
    expect(maisonBentoContentEn.cod.currencyCode).toBe("DZD");
    expect(maisonBentoContentAr.cod.currencyCode).toBe("DZD");
    expect(maisonBentoContentFr.cod.currencyCode).toBe("DZD");

    const html = renderWithMotion(
      <MaisonBentoMotion
        product={apparelProduct}
        products={catalog}
        content={en}
        isRTL={false}
        currency="DZD"
        storeName="MAISON"
        scarcityOffer={{ enabled: true, countdownMinutes: 15 }}
      />,
    );

    expect(html).toContain('data-template="maison-bento"');
    expect(html).toContain("maison-mannequin-image");
    expect(html).toContain("overflow-x-clip");
    expect(html).toContain("min-w-0");
    expect(html).toContain(en.maisonBentoAngleFront);
    expect(html).toContain(en.maisonBentoAngleBack);
    expect(html).toContain(en.maisonBentoAngleSide);
    expect(html).toContain(en.maisonBentoAngleOnModel);
    expect(html).toContain(en.maisonBentoAngleDetail);
    expect(html).toContain(en.maisonBentoSearchPlaceholder);
    expect(html).toContain('dir="ltr"');
  });

  it("renders Arabic RTL layout with Arabic Ghost Mannequin labels and DZD pricing", () => {
    const html = renderWithMotion(
      <MaisonBentoMotion
        product={apparelProduct}
        products={catalog}
        content={ar}
        isRTL={true}
        currency="DZD"
        storeName="MAISON"
      />,
    );

    expect(html).toContain('dir="rtl"');
    expect(html).toContain(ar.maisonBentoAngleFront);
    expect(html).toContain(ar.maisonBentoAngleOnModel);
    expect(html).toContain('dir="ltr"');

    const frHtml = renderWithMotion(
      <MaisonBentoMotion
        product={apparelProduct}
        products={catalog}
        content={fr}
        isRTL={false}
        currency="DZD"
        storeName="MAISON"
      />,
    );

    expect(frHtml).toContain(fr.maisonBentoAngleFront);
    expect(frHtml).toContain(fr.maisonBentoFitFeedbackLabel);
  });
});
