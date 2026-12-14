import { Suspense, lazy } from "react";
import { MotionConfig } from "framer-motion";
import type { StoreFrontContent } from "@/theme/content/types";

const Vitrine360ShowroomMotion = lazy(() => import("./Vitrine360ShowroomMotion"));
const Solene3DRingLookbookMotion = lazy(() => import("./Solene3DRingLookbookMotion"));
const LuxuryPedestalMotion = lazy(() => import("./LuxuryPedestalMotion"));
const TrousseauSilkAtelierMotion = lazy(() => import("./TrousseauSilkAtelierMotion"));
const AppliancesTechAtelierMotion = lazy(() => import("./AppliancesTechAtelierMotion"));
const SkincareRitualMotion = lazy(() => import("./SkincareRitualMotion"));
const PressOnNailsStudioMotion = lazy(() => import("./PressOnNailsStudioMotion"));
const DropsoEditorialDtcMotion = lazy(() => import("./DropsoEditorialDtcMotion"));
const UrbanStudioStorefrontMotion = lazy(() => import("./UrbanStudioStorefrontMotion"));
const VelveticaDarkLookbookMotion = lazy(() => import("./VelveticaDarkLookbookMotion"));
const HaleEditorialTryOnMotion = lazy(() => import("./HaleEditorialTryOnMotion"));
const FitnessMotion = lazy(() => import("./FitnessMotion"));
const EditorialShowcaseMotion = lazy(() => import("./EditorialShowcaseMotion"));
const MaisonBentoMotion = lazy(() => import("./MaisonBentoMotion"));
const NarsAtelierMotion = lazy(() => import("./NarsAtelierMotion"));
const Streetwear3dMotion = lazy(() => import("./Streetwear3dMotion"));
const FormeHoodiesMotion = lazy(() => import("./FormeHoodiesMotion"));
const HandbagsPedestalMotion = lazy(() => import("./HandbagsPedestalMotion"));
const EyewearOneFrameMotion = lazy(() => import("./EyewearOneFrameMotion"));
const SoleBentoMotion = lazy(() => import("./SoleBentoMotion"));
const AtelierEditorialMotion = lazy(() => import("./AtelierEditorialMotion"));
const MuseSalonMotion = lazy(() => import("./MuseSalonMotion"));
const NarsSingleScreenMotion = lazy(() => import("./NarsSingleScreenMotion"));
const Streetwear3dSliderMotion = lazy(() => import("./Streetwear3dSliderMotion"));
const CosmosFootwearMotion = lazy(() => import("./CosmosFootwearMotion"));
const BrumeSkincareMotion = lazy(() => import("./BrumeSkincareMotion"));
const MotionShowcase = lazy(() => import("./MotionShowcase"));

export type NicheMotionTemplate =
  | "vitrine"
  | "solene"
  | "watch_box"
  | "trousseau"
  | "appliances"
  | "skincare"
  | "nails"
  | "dropso"
  | "urban_studio"
  | "velvetica"
  | "hale"
  | "fitness"
  | "editorial"
  | "apparel"
  | "perfumes"
  | "footwear"
  | "kids_baby"
  | "robe_blanche"
  | "gifts_boxes"
  | "cosmetics_makeup"
  | "tech_showcase"
  | "maison_bento"
  | "nars_atelier"
  | "streetwear_3d"
  | "forme_hoodies"
  | "handbags_pedestal"
  | "eyewear_one_frame"
  | "sole_bento"
  | "atelier_editorial"
  | "muse_salon"
  | "nars_single_screen"
  | "streetwear_3d_slider"
  | "cosmos_footwear"
  | "brume_skincare";

export interface NicheMotionLoaderProps {
  template: NicheMotionTemplate;
  payload: Record<string, unknown>;
  content: StoreFrontContent;
  isRTL?: boolean;
  currency?: string;
}

export default function NicheMotionLoader({
  template,
  payload,
  content,
  isRTL = false,
  currency = "DZD",
}: NicheMotionLoaderProps) {
  return (
    <MotionConfig reducedMotion="user">
      <div data-motion-showcase={template}>
      <Suspense fallback={null}>
        {template === "vitrine" && (
          <Vitrine360ShowroomMotion
            products={(payload.products as never[]) ?? []}
            isRTL={isRTL}
            currency={currency}
            labels={payload.labels as never}
          />
        )}
        {template === "solene" && (
          <Solene3DRingLookbookMotion
            isRTL={isRTL}
            content={content}
            currency={currency}
            products={(payload.products as never[]) ?? []}
          />
        )}
        {template === "watch_box" && (
          <LuxuryPedestalMotion
            isRTL={isRTL}
            content={content}
            currency={currency}
            products={(payload.products as never[]) ?? []}
          />
        )}
        {template === "trousseau" && (
          <TrousseauSilkAtelierMotion
            isRTL={isRTL}
            content={content}
            currency={currency}
            products={(payload.products as never[]) ?? []}
          />
        )}
        {template === "appliances" && (
          <AppliancesTechAtelierMotion
            isRTL={isRTL}
            content={content}
            currency={currency}
            products={(payload.products as never[]) ?? []}
          />
        )}
        {template === "skincare" && (
          <SkincareRitualMotion
            isRTL={isRTL}
            content={content}
            currency={currency}
            products={(payload.products as never[]) ?? []}
          />
        )}
        {template === "nails" && (
          <PressOnNailsStudioMotion
            isRTL={isRTL}
            content={content}
            currency={currency}
            products={(payload.products as never[]) ?? []}
          />
        )}
        {template === "fitness" && (
          <FitnessMotion
            isRTL={isRTL}
            content={content}
            currency={currency}
            products={(payload.products as never[]) ?? []}
          />
        )}
        {template === "dropso" && (
          <DropsoEditorialDtcMotion
            products={(payload.products as never[]) ?? []}
            primaryProduct={(payload.primaryProduct as never) ?? null}
            crossSellProduct={(payload.crossSellProduct as never) ?? null}
            content={content}
            isRTL={isRTL}
            currency={currency}
            storeName={String(payload.storeName ?? "")}
            homeHref={String(payload.homeHref ?? "/")}
            catalogHref={String(payload.catalogHref ?? "/products")}
            socialLinks={(payload.socialLinks as never) ?? {}}
          />
        )}
        {template === "urban_studio" && Boolean(payload.data) && (
          <UrbanStudioStorefrontMotion
            data={payload.data as never}
            content={content}
            currency={currency}
            isRTL={isRTL}
          />
        )}
        {template === "velvetica" && Boolean(payload.data) && (
          <VelveticaDarkLookbookMotion
            data={payload.data as never}
            content={content}
            currency={currency}
            isRTL={isRTL}
            storeName={String(payload.storeName ?? "")}
            homeHref={String(payload.homeHref ?? "/")}
            catalogHref={String(payload.catalogHref ?? "/products")}
            searchHref={String(payload.searchHref ?? "/search")}
          />
        )}
        {template === "hale" && Boolean(payload.product) && (
          <HaleEditorialTryOnMotion
            isRTL={isRTL}
            content={content}
            product={payload.product as never}
          />
        )}
        {template === "editorial" && Boolean(payload.product) && (
          <EditorialShowcaseMotion
            isRTL={isRTL}
            content={content}
            currency={currency}
            product={payload.product as never}
            products={(payload.products as never[]) ?? undefined}
            quantityBundles={(payload.quantityBundles as never) ?? null}
            scarcityOffer={(payload.scarcityOffer as never) ?? null}
          />
        )}
        {template === "maison_bento" && (
          <MaisonBentoMotion
            isRTL={isRTL}
            content={content}
            currency={currency}
            product={(payload.product as never) ?? null}
            products={(payload.products as never[]) ?? []}
            storeName={String(payload.storeName ?? "")}
            homeHref={String(payload.homeHref ?? "/")}
            catalogHref={String(payload.catalogHref ?? "/products")}
            quantityBundles={(payload.quantityBundles as never) ?? null}
            scarcityOffer={(payload.scarcityOffer as never) ?? null}
          />
        )}
        {template === "nars_atelier" && (
          <NarsAtelierMotion
            isRTL={isRTL}
            content={content}
            currency={currency}
            nicheKey={typeof payload.nicheKey === "string" ? payload.nicheKey : undefined}
            motionMode={payload.motionMode === "editorial" || payload.motionMode === "cine-storyboard" ? payload.motionMode : undefined}
            product={(payload.product as never) ?? null}
            products={(payload.products as never[]) ?? []}
            storeName={String(payload.storeName ?? "")}
            homeHref={String(payload.homeHref ?? "/")}
            catalogHref={String(payload.catalogHref ?? "/products")}
            quantityBundles={(payload.quantityBundles as never) ?? null}
            scarcityOffer={(payload.scarcityOffer as never) ?? null}
          />
        )}
        {template === "streetwear_3d" && (
          <Streetwear3dMotion
            isRTL={isRTL}
            content={content}
            currency={currency}
            motionMode={payload.motionMode === "3d-stage" || payload.motionMode === "cine-storyboard" ? payload.motionMode : undefined}
            product={(payload.product as never) ?? null}
            products={(payload.products as never[]) ?? []}
            storeName={String(payload.storeName ?? "")}
            homeHref={String(payload.homeHref ?? "/")}
            catalogHref={String(payload.catalogHref ?? "/products")}
            quantityBundles={(payload.quantityBundles as never) ?? null}
            scarcityOffer={(payload.scarcityOffer as never) ?? null}
          />
        )}
        {template === "streetwear_3d_slider" && (
          <Streetwear3dSliderMotion
            isRTL={isRTL}
            content={content}
            currency={currency}
            product={(payload.product as never) ?? null}
            products={(payload.products as never[]) ?? []}
            storeName={String(payload.storeName ?? "")}
            homeHref={String(payload.homeHref ?? "/")}
            catalogHref={String(payload.catalogHref ?? "/products")}
            quantityBundles={(payload.quantityBundles as never) ?? null}
            scarcityOffer={(payload.scarcityOffer as never) ?? null}
          />
        )}
        {template === "cosmos_footwear" && (
          <CosmosFootwearMotion
            isRTL={isRTL}
            content={content}
            currency={currency}
            product={(payload.product as never) ?? null}
            products={(payload.products as never[]) ?? []}
            storeName={String(payload.storeName ?? "")}
            homeHref={String(payload.homeHref ?? "/")}
            catalogHref={String(payload.catalogHref ?? "/products")}
            quantityBundles={(payload.quantityBundles as never) ?? null}
            scarcityOffer={(payload.scarcityOffer as never) ?? null}
          />
        )}
        {template === "brume_skincare" && (
          <BrumeSkincareMotion
            isRTL={isRTL}
            content={content}
            currency={currency}
            product={(payload.product as never) ?? null}
            products={(payload.products as never[]) ?? []}
            storeName={String(payload.storeName ?? "")}
            homeHref={String(payload.homeHref ?? "/")}
            catalogHref={String(payload.catalogHref ?? "/products")}
            quantityBundles={(payload.quantityBundles as never) ?? null}
            scarcityOffer={(payload.scarcityOffer as never) ?? null}
          />
        )}
        {template === "forme_hoodies" && (
          <FormeHoodiesMotion
            isRTL={isRTL}
            content={content}
            currency={currency}
            product={(payload.product as never) ?? null}
            products={(payload.products as never[]) ?? []}
            storeName={String(payload.storeName ?? "")}
            homeHref={String(payload.homeHref ?? "/")}
            catalogHref={String(payload.catalogHref ?? "/products")}
            quantityBundles={(payload.quantityBundles as never) ?? null}
            scarcityOffer={(payload.scarcityOffer as never) ?? null}
          />
        )}
        {template === "handbags_pedestal" && (
          <HandbagsPedestalMotion
            isRTL={isRTL}
            content={content}
            currency={currency}
            product={(payload.product as never) ?? null}
            products={(payload.products as never[]) ?? []}
            storeName={String(payload.storeName ?? "")}
            homeHref={String(payload.homeHref ?? "/")}
            catalogHref={String(payload.catalogHref ?? "/products")}
            quantityBundles={(payload.quantityBundles as never) ?? null}
            scarcityOffer={(payload.scarcityOffer as never) ?? null}
          />
        )}
        {template === "eyewear_one_frame" && (
          <EyewearOneFrameMotion
            isRTL={isRTL}
            content={content}
            currency={currency}
            product={(payload.product as never) ?? null}
            products={(payload.products as never[]) ?? []}
            storeName={String(payload.storeName ?? "")}
            homeHref={String(payload.homeHref ?? "/")}
            catalogHref={String(payload.catalogHref ?? "/products")}
            quantityBundles={(payload.quantityBundles as never) ?? null}
            scarcityOffer={(payload.scarcityOffer as never) ?? null}
          />
        )}
        {template === "sole_bento" && (
          <SoleBentoMotion
            isRTL={isRTL}
            content={content}
            currency={currency}
            product={(payload.product as never) ?? null}
            products={(payload.products as never[]) ?? []}
            storeName={String(payload.storeName ?? "")}
            homeHref={String(payload.homeHref ?? "/")}
            catalogHref={String(payload.catalogHref ?? "/products")}
            quantityBundles={(payload.quantityBundles as never) ?? null}
            scarcityOffer={(payload.scarcityOffer as never) ?? null}
          />
        )}
        {template === "atelier_editorial" && (
          <AtelierEditorialMotion
            isRTL={isRTL}
            content={content}
            currency={currency}
            product={(payload.product as never) ?? null}
            products={(payload.products as never[]) ?? []}
            storeName={String(payload.storeName ?? "")}
            homeHref={String(payload.homeHref ?? "/")}
            catalogHref={String(payload.catalogHref ?? "/products")}
            quantityBundles={(payload.quantityBundles as never) ?? null}
            scarcityOffer={(payload.scarcityOffer as never) ?? null}
          />
        )}
        {template === "muse_salon" && (
          <MuseSalonMotion
            isRTL={isRTL}
            content={content}
            currency={currency}
            product={(payload.product as never) ?? null}
            products={(payload.products as never[]) ?? []}
            storeName={String(payload.storeName ?? "")}
            homeHref={String(payload.homeHref ?? "/")}
            catalogHref={String(payload.catalogHref ?? "/products")}
            quantityBundles={(payload.quantityBundles as never) ?? null}
            scarcityOffer={(payload.scarcityOffer as never) ?? null}
          />
        )}
        {template === "nars_single_screen" && (
          <NarsSingleScreenMotion
            isRTL={isRTL}
            content={content}
            currency={currency}
            product={(payload.product as never) ?? null}
            products={(payload.products as never[]) ?? []}
            storeName={String(payload.storeName ?? "")}
            homeHref={String(payload.homeHref ?? "/")}
            catalogHref={String(payload.catalogHref ?? "/products")}
            quantityBundles={(payload.quantityBundles as never) ?? null}
            scarcityOffer={(payload.scarcityOffer as never) ?? null}
          />
        )}
        {template === "apparel" && (
          <MotionShowcase
            mode="apparel_rail_motion"
            products={(payload.products as never[]) ?? []}
            content={content}
            isRTL={isRTL}
            currency={currency}
          />
        )}
        {template === "perfumes" && (
          <MotionShowcase
            mode="perfume_atelier_motion"
            products={(payload.products as never[]) ?? []}
            content={content}
            isRTL={isRTL}
            currency={currency}
          />
        )}
        {template === "footwear" && (
          <MotionShowcase
            mode="diagonal_staircase_motion"
            products={(payload.products as never[]) ?? []}
            content={content}
            isRTL={isRTL}
            currency={currency}
          />
        )}
        {template === "kids_baby" && (
          <MotionShowcase
            mode="kids_playful_stage_motion"
            products={(payload.products as never[]) ?? []}
            content={content}
            isRTL={isRTL}
            currency={currency}
          />
        )}
        {template === "robe_blanche" && (
          <MotionShowcase
            mode="bridal_runway_motion"
            products={(payload.products as never[]) ?? []}
            content={content}
            isRTL={isRTL}
            currency={currency}
          />
        )}
        {template === "gifts_boxes" && (
          <MotionShowcase
            mode="gift_box_unveil_motion"
            products={(payload.products as never[]) ?? []}
            content={content}
            isRTL={isRTL}
            currency={currency}
          />
        )}
        {template === "cosmetics_makeup" && (
          <MotionShowcase
            mode="cosmetics_swatch_studio_motion"
            products={(payload.products as never[]) ?? []}
            content={content}
            isRTL={isRTL}
            currency={currency}
          />
        )}
        {template === "tech_showcase" && (
          <MotionShowcase
            mode="tech_showcase_motion"
            products={(payload.products as never[]) ?? []}
            content={content}
            isRTL={isRTL}
            currency={currency}
          />
        )}
      </Suspense>
    </div>
    </MotionConfig>
  );
}
