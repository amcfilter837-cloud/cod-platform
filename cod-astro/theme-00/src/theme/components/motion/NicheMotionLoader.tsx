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
const EditorialShowcaseMotion = lazy(() => import("./EditorialShowcaseMotion"));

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
  | "editorial";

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
          />
        )}
      </Suspense>
    </div>
    </MotionConfig>
  );
}
