import { DiagonalStaircaseMotion } from "./DiagonalStaircaseMotion";
import { ApparelRailMotion } from "./ApparelRailMotion";
import { PerfumeAtelierMotion } from "./PerfumeAtelierMotion";
import { KidsPlayfulStageMotion } from "./KidsPlayfulStageMotion";
import { BridalRunwayMotion } from "./BridalRunwayMotion";
import { GiftBoxUnveilMotion } from "./GiftBoxUnveilMotion";
import { CosmeticsSwatchStudioMotion } from "./CosmeticsSwatchStudioMotion";
import { LuxuryPedestalMotion } from "./LuxuryPedestalMotion";
import { TechShowcaseMotion } from "./TechShowcaseMotion";
import { EditorialShowcaseMotion } from "./EditorialShowcaseMotion";
import { TrousseauSilkAtelierMotion } from "./TrousseauSilkAtelierMotion";
import type { StoreFrontContent } from "@/theme/content/types";

export interface MotionShowcaseProduct {
  id: string;
  name: string;
  price: number;
  comparePrice?: number;
  images: string[];
}

interface Props {
  mode:
    | "apparel_rail_motion"
    | "perfume_atelier_motion"
    | "diagonal_staircase_motion"
    | "kids_playful_stage_motion"
    | "bridal_runway_motion"
    | "gift_box_unveil_motion"
    | "cosmetics_swatch_studio_motion"
    | "luxury_velvet_box_motion"
    | "tech_showcase_motion"
    | "editorial_showcase_motion"
    | "trousseau_lingerie_motion";
  products: MotionShowcaseProduct[];
  title?: string;
  content?: StoreFrontContent;
  isRTL?: boolean;
  currency?: string;
}

const image = (product: MotionShowcaseProduct) => product.images[0] || "";

export default function MotionShowcase({ mode, products, title, content, isRTL, currency }: Props) {
  if (products.length === 0) return null;
  if (mode === "tech_showcase_motion") {
    return <TechShowcaseMotion><ProductStrip products={products} title={title} /></TechShowcaseMotion>;
  }
  if (mode === "editorial_showcase_motion") {
    return (
      <EditorialShowcaseMotion
        product={products[0]!}
        products={products}
        content={content}
        isRTL={isRTL}
        currency={currency}
        onOrder={() => {
          document.getElementById("order-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
      />
    );
  }
  if (mode === "trousseau_lingerie_motion") {
    return (
      <TrousseauSilkAtelierMotion
        products={products.map((p) => ({
          id: p.id,
          name: p.name,
          price: p.price,
          comparePrice: p.comparePrice,
          image: image(p),
          images: p.images,
        }))}
        content={content}
        isRTL={isRTL}
        currency={currency}
        title={title}
      />
    );
  }
  if (mode === "luxury_velvet_box_motion") {
    return (
      <LuxuryPedestalMotion
        products={products.map((p) => ({
          id: p.id,
          name: p.name,
          price: p.price,
          comparePrice: p.comparePrice,
          image: image(p),
          images: p.images,
        }))}
        content={content}
        isRTL={isRTL}
        currency={currency}
        title={title}
      />
    );
  }
  if (mode === "apparel_rail_motion") {
    return <ApparelRailMotion><ProductStrip products={products} title={title} /></ApparelRailMotion>;
  }
  if (mode === "perfume_atelier_motion") {
    return <PerfumeAtelierMotion><ProductStrip products={products} title={title} /></PerfumeAtelierMotion>;
  }
  if (mode === "diagonal_staircase_motion") {
    return <DiagonalStaircaseMotion><ProductStrip products={products} title={title} /></DiagonalStaircaseMotion>;
  }
  if (mode === "kids_playful_stage_motion") {
    return <KidsPlayfulStageMotion products={products.map((p) => ({
      ...p,
      images: p.images.length ? p.images : [image(p)],
      colors: [],
      sizes: [],
      ageGroup: "0-12m",
    }))} title={title} onOrder={() => undefined} />;
  }
  if (mode === "bridal_runway_motion") {
    return <BridalRunwayMotion products={products.map((p) => ({
      ...p,
      images: { front: image(p), back: p.images[1] || image(p), train: p.images[2] || image(p) },
      silhouette: "a-line",
      colors: [],
      details: { fabric: "", neckline: "", sleeves: "", trainLength: "", embellishments: "" },
    }))} title={title} onOrder={() => undefined} />;
  }
  if (mode === "gift_box_unveil_motion") {
    return <GiftBoxUnveilMotion products={products.map((p) => ({
      ...p,
      images: { boxClosed: image(p), boxOpen: p.images[1] || image(p), contents: p.images },
      contents: [],
      ribbonColors: [],
      boxStyles: [{ name: "default", image: image(p) }],
    }))} title={title} onOrder={() => undefined} />;
  }
  return <CosmeticsSwatchStudioMotion products={products.map((p) => ({
    ...p,
    category: "lipstick",
    shades: [{
      name: "default",
      hex: "#b05b6f",
      swatchImage: image(p),
      modelImages: { light: image(p), medium: image(p), dark: image(p) },
      finish: "satin",
      description: "",
    }],
  }))} title={title} onOrder={() => undefined} />;
}

function ProductStrip({ products, title }: { products: MotionShowcaseProduct[]; title?: string }) {
  return <section aria-label={title}>
    {title && <h2>{title}</h2>}
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "1rem" }}>
      {products.map((product) => <article key={product.id}><img src={image(product)} alt={product.name} loading="lazy" /><h3>{product.name}</h3></article>)}
    </div>
  </section>;
}
