import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MotionConfig } from "framer-motion";
import { en } from "@/theme/content/en";
import { ar } from "@/theme/content/ar";
import { fr } from "@/theme/content/fr";
import { brumeSkincareContentAr } from "@/theme/content/ar/brume-skincare-motion";
import { brumeSkincareContentEn } from "@/theme/content/en/brume-skincare-motion";
import { brumeSkincareContentFr } from "@/theme/content/fr/brume-skincare-motion";
import {
  BrumeSkincareMotion,
  type BrumePrimaryProduct,
  type BrumeCatalogItem,
} from "../BrumeSkincareMotion";

const serumProduct: BrumePrimaryProduct = {
  id: "prod_brume_1",
  name: "Botanical Radiance Face Serum",
  price: 4200,
  images: ["https://cdn.example.com/brume-serum.webp"],
  variantOptions: [
    {
      name: "Volume",
      values: [{ value: "30 ml" }, { value: "50 ml" }],
    },
  ],
};

const brumeCatalog: BrumeCatalogItem[] = [
  {
    id: "prod_brume_1",
    name: "Botanical Radiance Face Serum",
    price: 4200,
    image: "https://cdn.example.com/brume-serum.webp",
  },
  {
    id: "prod_brume_2",
    name: "Cloud Barrier Face Cream",
    price: 4800,
    image: "https://cdn.example.com/brume-cream.webp",
  },
];

function renderWithMotion(node: React.ReactElement): string {
  return renderToStaticMarkup(
    <MotionConfig reducedMotion="user">{node}</MotionConfig>,
  );
}

describe("BrumeSkincareMotion 6-slot editorial skincare & 69-Wilaya COD storefront", () => {
  it("renders 6 skincare slots, atmospheric data attributes, editorial sections, and 375px guards", () => {
    expect(brumeSkincareContentEn.cod.currencyCode).toBe("DZD");
    expect(brumeSkincareContentAr.cod.currencyCode).toBe("DZD");
    expect(brumeSkincareContentFr.cod.currencyCode).toBe("DZD");

    const html = renderWithMotion(
      <BrumeSkincareMotion
        product={serumProduct}
        products={brumeCatalog}
        content={en}
        isRTL={false}
        currency="DZD"
        storeName="BRUME"
        scarcityOffer={{ enabled: true, countdownMinutes: 15 }}
      />,
    );

    expect(html).toContain('data-template="brume-skincare"');
    expect(html).toContain('data-brume-slot="face-serum"');
    expect(html).toContain("brume-product-image");
    expect(html).toContain("overflow-x-clip");
    expect(html).toContain("min-w-0");
    expect(html).toContain(en.brumeSlotFaceSerum);
    expect(html).toContain(en.brumeSlotBodyLotion);
    expect(html).toContain(en.brumePhilosophyTitle);
    expect(html).toContain(en.brumeIngredientsTitle);
    expect(html).toContain('dir="ltr"');
  });

  it("renders Arabic RTL and French labels cleanly", () => {
    const arHtml = renderWithMotion(
      <BrumeSkincareMotion
        product={serumProduct}
        products={brumeCatalog}
        content={ar}
        isRTL={true}
        currency="DZD"
        storeName="BRUME"
      />,
    );
    expect(arHtml).toContain('dir="rtl"');
    expect(arHtml).toContain(ar.brumeAddToBagLabel);
    expect(arHtml).toContain('dir="ltr"');

    const frHtml = renderWithMotion(
      <BrumeSkincareMotion
        product={serumProduct}
        products={brumeCatalog}
        content={fr}
        isRTL={false}
        currency="DZD"
        storeName="BRUME"
      />,
    );
    expect(frHtml).toContain(fr.brumeAddToBagLabel);
    expect(frHtml).toContain(fr.brumePhilosophyTitle);
  });
});
