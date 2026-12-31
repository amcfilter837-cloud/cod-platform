import React, { useEffect, useMemo, useState } from "react";
import PartixCheckoutSection from "@/theme/components/checkout/PartixCheckoutSection";
import type {
  CheckoutOrderItem,
  CheckoutOrderPayload,
  Locale,
  WilayaOption,
} from "@/theme/showcases/checkout-types";
import {
  ORB_CATALOG,
  ORB_COPY,
  ORB_SIZES,
  orbAddBtnLabel,
  orbBagBtnLabel,
  orbConfirmedTitle,
  orbFormatDa,
  orbGenerateOrderId,
  orbLoadBag,
  orbReelLabel,
  orbSaveBag,
  orbShoeBtnClass,
  orbSizeBtnClass,
  orbSummaryLine,
  orbVariantLabel,
  type OrbitBagItem,
} from "@/theme/showcases/orbit-sneaker-data";
import "@/theme/styles/orbit-sneaker.css";

export interface OrbitSneakerShowcaseProps {
  tenantSlug: string;
  themeId?: string;
  locale?: Locale;
  dir?: "rtl" | "ltr";
  heroVideoUrl?: string;
  heroVideoPoster?: string;
  wilayas: WilayaOption[];
}

export const OrbitSneakerShowcase: React.FC<OrbitSneakerShowcaseProps> = ({
  tenantSlug,
  themeId = "theme-20",
  locale = "en",
  dir,
  heroVideoUrl,
  heroVideoPoster,
  wilayas,
}) => {
  const copy = ORB_COPY[locale] ?? ORB_COPY.en;
  const effectiveDir = dir ?? copy.dir;

  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState(42);
  const [showHeroVideo, setShowHeroVideo] = useState(Boolean(heroVideoUrl));
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderConfirmation, setOrderConfirmation] = useState<{
    orderId: string;
    totalDzd: number;
    shippingFeeDzd: number;
  } | null>(null);

  const [bag, setBag] = useState<OrbitBagItem[]>(() => orbLoadBag());
  useEffect(() => {
    orbSaveBag(bag);
  }, [bag]);

  const activeShoe = ORB_CATALOG[activeIdx] ?? ORB_CATALOG[0];
  const bagCount = bag.reduce((s, x) => s + x.qty, 0);

  const addToBag = () => {
    setBag((prev) => {
      const i = prev.findIndex(
        (x) => x.id === activeShoe.id && x.sizeEu === selectedSize,
      );
      if (i > -1) {
        const next = [...prev];
        next[i] = { ...next[i], qty: next[i].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          id: activeShoe.id,
          sku: activeShoe.sku,
          name: activeShoe.name,
          collection: activeShoe.collection,
          priceDzd: activeShoe.priceDzd,
          sizeEu: selectedSize,
          qty: 1,
        },
      ];
    });
    setOrderConfirmation(null);
    setCheckoutOpen(true);
  };

  const checkoutItems: CheckoutOrderItem[] = useMemo(
    () =>
      bag.map((item) => ({
        productId: item.id,
        title: item.name,
        sku: item.sku,
        variant: orbVariantLabel(item.sizeEu),
        unitPriceDzd: item.priceDzd,
        qty: item.qty,
      })),
    [bag],
  );

  const handleSubmitOrder = async (payload: CheckoutOrderPayload) => {
    const enrichedPayload: CheckoutOrderPayload = {
      ...payload,
      context: {
        ...payload.context,
        themeId,
        tenantSlug,
        locale,
        dir: effectiveDir,
        heroVideoUrl,
      },
    };

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent<CheckoutOrderPayload>("partix:checkout-submitted", {
          detail: enrichedPayload,
        }),
      );
    }

    setOrderConfirmation({
      orderId: orbGenerateOrderId(),
      totalDzd: enrichedPayload.totalDzd,
      shippingFeeDzd: enrichedPayload.shippingFeeDzd,
    });
    setBag([]);
  };

  return (
    <div
      dir={effectiveDir}
      data-theme-binding={themeId}
      className="orb-shell min-h-screen p-4 sm:p-8 overflow-x-hidden"
    >
      <div className="max-w-6xl mx-auto space-y-6">
        {heroVideoUrl && (
          <section className="orb-reel rounded-2xl overflow-hidden">
            <div className="orb-reel-bar flex items-center justify-between gap-3 px-5 py-3 text-xs">
              <span className="orb-reel-label tracking-widest uppercase">
                {orbReelLabel(copy.reelPrefix, activeShoe.collection)}
              </span>
              <button
                type="button"
                onClick={() => setShowHeroVideo((v) => !v)}
                className="orb-reel-btn min-h-[36px] px-3 rounded-full text-xs font-medium"
              >
                {showHeroVideo ? copy.hideVideo : copy.playVideo}
              </button>
            </div>
            {showHeroVideo && (
              <video
                src={heroVideoUrl}
                poster={heroVideoPoster}
                controls
                autoPlay
                muted
                loop
                playsInline
                className="w-full max-h-[340px] object-cover"
              />
            )}
          </section>
        )}

        <section className="orb-stage rounded-3xl p-5 sm:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-5">
            <p className="orb-muted text-[11px] font-semibold uppercase tracking-[0.2em]">
              {copy.previewBadge}
            </p>

            <div className="flex gap-2 flex-wrap">
              {ORB_CATALOG.map((shoe, idx) => (
                <button
                  key={shoe.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`${orbShoeBtnClass(idx === activeIdx)} min-h-[40px] px-3.5 rounded-full text-xs font-semibold transition-colors`}
                >
                  {shoe.name}
                </button>
              ))}
            </div>

            <div className="orb-arc-visual rounded-2xl p-6 sm:p-8 flex items-center justify-center">
              <svg
                viewBox="0 0 420 220"
                className="w-full max-w-[380px] h-auto"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <ellipse
                  cx="210"
                  cy="168"
                  rx="168"
                  ry="28"
                  className="orb-ring-stroke"
                  strokeWidth="1.5"
                  strokeDasharray="6 6"
                />
                <path
                  d="M72 146 C96 92 152 72 206 94 C244 108 278 96 312 108 C340 118 352 136 350 152 L72 152 Z"
                  fill={activeShoe.tint}
                />
                <path
                  d="M68 150 L354 150 C358 164 344 174 322 174 L92 174 C70 174 62 164 68 150 Z"
                  fill={activeShoe.sole}
                  stroke={activeShoe.tint}
                  strokeWidth="2"
                />
                <path
                  d="M150 128 Q210 144 282 118"
                  stroke={activeShoe.accent}
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <circle cx="330" cy="142" r="5" fill={activeShoe.accent} />
              </svg>
            </div>

            <div className="space-y-1">
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
                {activeShoe.name}
              </h1>
              <p
                dir="ltr"
                className="text-lg font-semibold tabular-nums inline-block"
              >
                {orbFormatDa(activeShoe.priceDzd, copy.currencyUnit)}
              </p>
            </div>

            <div className="space-y-2">
              <span className="orb-muted text-xs font-medium block">
                {copy.sizeLabel}
              </span>
              <div className="flex gap-2 flex-wrap">
                {ORB_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`${orbSizeBtnClass(selectedSize === sz)} min-w-[44px] min-h-[44px] rounded-lg text-xs font-semibold tabular-nums transition-colors`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={addToBag}
                className="orb-cta-primary min-h-[48px] px-6 rounded-full text-sm font-semibold transition-colors"
              >
                {orbAddBtnLabel(copy.addPrefix, selectedSize, copy.addSuffix)}
              </button>
              <button
                type="button"
                onClick={() => setCheckoutOpen((o) => !o)}
                className="orb-cta-secondary min-h-[48px] px-5 rounded-full text-xs font-semibold transition-colors tabular-nums"
              >
                {orbBagBtnLabel(copy.bagPrefix, bagCount)}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            {orderConfirmation ? (
              <div className="orb-ok-card rounded-2xl p-5 space-y-2 text-sm">
                <div className="font-bold">
                  {orbConfirmedTitle(
                    copy.confirmedPrefix,
                    orderConfirmation.orderId,
                  )}
                </div>
                <div dir="ltr" className="orb-ok-sub tabular-nums">
                  {orbSummaryLine(
                    copy.shippingLabel,
                    orbFormatDa(
                      orderConfirmation.shippingFeeDzd,
                      copy.currencyUnit,
                    ),
                  )}
                </div>
                <div dir="ltr" className="font-bold tabular-nums">
                  {orbSummaryLine(
                    copy.totalLabel,
                    orbFormatDa(
                      orderConfirmation.totalDzd,
                      copy.currencyUnit,
                    ),
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setOrderConfirmation(null)}
                  className="orb-ok-btn mt-2 min-h-[44px] px-5 rounded-lg text-xs font-semibold"
                >
                  {copy.newOrderLabel}
                </button>
              </div>
            ) : checkoutOpen ? (
              <PartixCheckoutSection
                themeId={themeId}
                tenantSlug={tenantSlug}
                locale={locale}
                dir={effectiveDir}
                heroVideoUrl={heroVideoUrl}
                wilayas={wilayas}
                cartItems={checkoutItems}
                onSubmitOrder={handleSubmitOrder}
                onClose={() => setCheckoutOpen(false)}
              />
            ) : (
              <div className="orb-empty rounded-2xl p-6 text-center text-sm">
                {copy.emptyPrompt}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default OrbitSneakerShowcase;
