import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MotionConfig } from "framer-motion";
import { en } from "@/theme/content/en";
import { ar } from "@/theme/content/ar";
import { fr } from "@/theme/content/fr";
import { cosmosFootwearContentAr } from "@/theme/content/ar/cosmos-footwear-motion";
import { cosmosFootwearContentEn } from "@/theme/content/en/cosmos-footwear-motion";
import { cosmosFootwearContentFr } from "@/theme/content/fr/cosmos-footwear-motion";
import {
  CosmosFootwearMotion,
  type CosmosFootwearPrimaryProduct,
  type CosmosFootwearCatalogItem,
} from "../CosmosFootwearMotion";

const storeShoe: CosmosFootwearPrimaryProduct = {
  id: "prod_cf_1",
  name: "Atelier Leather Sneaker — Espresso",
  price: 12900,
  comparePrice: 15500,
  inventory: 12,
  images: [
    "https://cdn.example.com/shoe-1.webp",
    "https://cdn.example.com/shoe-2.webp",
  ],
  variantOptions: [
    {
      name: "Size",
      values: [{ value: "40" }, { value: "41" }, { value: "42" }, { value: "43" }],
    },
    {
      name: "Color",
      values: [{ value: "Espresso" }, { value: "White" }],
    },
  ],
  variants: [
    {
      id: "var_cf_42",
      name: "42 / Espresso",
      options: { Size: "42", Color: "Espresso" },
      price: 12900,
      inventory: 8,
    },
  ],
};

const storeCatalog: CosmosFootwearCatalogItem[] = [
  {
    id: "prod_cf_1",
    name: "Atelier Leather Sneaker",
    price: 12900,
    comparePrice: 15500,
    image: "https://cdn.example.com/shoe-1.webp",
    categoryName: "Sneakers",
    categorySlug: "sneakers",
  },
  {
    id: "prod_cf_2",
    name: "Chelsea Suede Boot",
    price: 16400,
    image: "https://cdn.example.com/boot-1.webp",
    categoryName: "Boots",
    categorySlug: "boots",
  },
];

function renderWithMotion(node: React.ReactElement): string {
  return renderToStaticMarkup(
    <MotionConfig reducedMotion="user">{node}</MotionConfig>,
  );
}

describe("CosmosFootwearMotion store-scoped footwear & 69-Wilaya COD storefront", () => {
  it("renders store products, mega-menu categories, uncropped photography, and 375px guards", () => {
    expect(cosmosFootwearContentEn.cod.currencyCode).toBe("DZD");
    expect(cosmosFootwearContentAr.cod.currencyCode).toBe("DZD");
    expect(cosmosFootwearContentFr.cod.currencyCode).toBe("DZD");

    const html = renderWithMotion(
      <CosmosFootwearMotion
        product={storeShoe}
        products={storeCatalog}
        content={en}
        isRTL={false}
        currency="DZD"
        storeName="MY FOOTWEAR STORE"
        scarcityOffer={{ enabled: true, countdownMinutes: 15 }}
      />,
    );

    expect(html).toContain('data-template="cosmos-footwear"');
    expect(html).toContain("cosmos-product-image");
    expect(html).toContain("overflow-x-clip");
    expect(html).toContain("min-w-0");
    expect(html).toContain("MY FOOTWEAR STORE");
    expect(html).toContain("Atelier Leather Sneaker");
    expect(html).toContain("Chelsea Suede Boot");
    expect(html).toContain(en.cfMenuSneakers);
    expect(html).toContain(en.cfMenuBoots);
    expect(html).toContain('dir="ltr"');
  });

  it("renders empty-catalog state without hardcoded demo products and supports Arabic/French", () => {
    const emptyHtml = renderWithMotion(
      <CosmosFootwearMotion
        product={null}
        products={[]}
        content={ar}
        isRTL={true}
        currency="DZD"
        storeName="متجر الأحذية"
      />,
    );
    expect(emptyHtml).toContain('dir="rtl"');
    expect(emptyHtml).toContain(ar.cfEmptyCatalogLabel);
    expect(emptyHtml).not.toContain("Atelier Leather Sneaker");

    const frHtml = renderWithMotion(
      <CosmosFootwearMotion
        product={storeShoe}
        products={storeCatalog}
        content={fr}
        isRTL={false}
        currency="DZD"
        storeName="COSMOS DZ"
      />,
    );
    expect(frHtml).toContain(fr.cfMenuClassicShoes);
    expect(frHtml).toContain(fr.cfAddToBagLabel);
  });
});
