import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MotionConfig } from "framer-motion";
import { en } from "@/theme/content/en";
import { ar } from "@/theme/content/ar";
import { fr } from "@/theme/content/fr";
import { streetwear3dSliderContentAr } from "@/theme/content/ar/streetwear-3d-slider-motion";
import { streetwear3dSliderContentEn } from "@/theme/content/en/streetwear-3d-slider-motion";
import { streetwear3dSliderContentFr } from "@/theme/content/fr/streetwear-3d-slider-motion";
import {
  Streetwear3dSliderMotion,
  type Streetwear3dSliderPrimaryProduct,
} from "../Streetwear3dSliderMotion";

const hoodieProduct: Streetwear3dSliderPrimaryProduct = {
  id: "prod_sws_1",
  name: "Heavyweight Boxy Hoodie 520GSM",
  price: 8900,
  comparePrice: 10500,
  images: [
    "https://cdn.example.com/hoodie-obsidian.webp",
    "https://cdn.example.com/hoodie-bone.webp",
    "https://cdn.example.com/hoodie-stone.webp",
    "https://cdn.example.com/hoodie-forest.webp",
    "https://cdn.example.com/hoodie-sand.webp",
    "https://cdn.example.com/hoodie-crimson.webp",
  ],
  variantOptions: [
    {
      name: "Size",
      values: [{ value: "S" }, { value: "M" }, { value: "L" }, { value: "XL" }],
    },
  ],
};

function renderWithMotion(node: React.ReactElement): string {
  return renderToStaticMarkup(
    <MotionConfig reducedMotion="user">{node}</MotionConfig>,
  );
}

describe("Streetwear3dSliderMotion single-screen 3D slider & 375px COD stage", () => {
  it("renders 6 hoodie colorways, uncropped photography, 375px overflow guards, and trilingual content", () => {
    expect(streetwear3dSliderContentEn.cod.currencyCode).toBe("DZD");
    expect(streetwear3dSliderContentAr.cod.currencyCode).toBe("DZD");
    expect(streetwear3dSliderContentFr.cod.currencyCode).toBe("DZD");

    const html = renderWithMotion(
      <Streetwear3dSliderMotion
        product={hoodieProduct}
        content={en}
        isRTL={false}
        currency="DZD"
        storeName="FORME 3D"
        scarcityOffer={{ enabled: true, countdownMinutes: 15 }}
      />,
    );

    expect(html).toContain('data-template="streetwear-3d-slider"');
    expect(html).toContain("streetwear-slider-image");
    expect(html).toContain("overflow-x-clip");
    expect(html).toContain("min-w-0");
    expect(html).toContain("OBSIDIAN");
    expect(html).toContain("BONE");
    expect(html).toContain("STONE");
    expect(html).toContain("FOREST");
    expect(html).toContain("SAND");
    expect(html).toContain("CRIMSON");
    expect(html).toContain(en.swsAddToBagLabel);
    expect(html).toContain('dir="ltr"');
  });

  it("renders Arabic RTL and French labels cleanly", () => {
    const arHtml = renderWithMotion(
      <Streetwear3dSliderMotion
        product={hoodieProduct}
        content={ar}
        isRTL={true}
        currency="DZD"
        storeName="FORME 3D"
      />,
    );
    expect(arHtml).toContain('dir="rtl"');
    expect(arHtml).toContain(ar.swsAddToBagLabel);
    expect(arHtml).toContain('dir="ltr"');

    const frHtml = renderWithMotion(
      <Streetwear3dSliderMotion
        product={hoodieProduct}
        content={fr}
        isRTL={false}
        currency="DZD"
        storeName="FORME 3D"
      />,
    );
    expect(frHtml).toContain(fr.swsAddToBagLabel);
  });
});
