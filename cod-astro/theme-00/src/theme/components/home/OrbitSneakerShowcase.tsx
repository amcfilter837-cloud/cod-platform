import React, { useEffect, useMemo, useRef, useState } from "react";
import { Search, ShoppingBag, User, X } from "lucide-react";
import PartixCheckoutSection from "@/theme/components/checkout/PartixCheckoutSection";
import type {
  CheckoutOrderItem,
  CheckoutOrderPayload,
  Locale,
  WilayaOption,
} from "@/theme/showcases/checkout-types";
import {
  ORB_COPY,
  ORB_GUIDE_ARC_PATH,
  ORB_LOGO_PATH,
  ORB_NAV_KEYS,
  ORB_SIZES,
  ORB_SNEAKERS,
  ORB_SVG_SHADOW,
  ORB_SVG_STROKE,
  ORB_SVG_WHITE,
  ORB_USD_TO_DZD,
  ORB_WHEEL_TICKS,
  orbAddBtnClass,
  orbAngleCounter,
  orbArcStyle,
  orbBagTitle,
  orbConfirmedTitle,
  orbFormatDa,
  orbFormatPrice,
  orbGenerateRef,
  orbLoadBag,
  orbNavClass,
  orbNavLabel,
  orbReelText,
  orbSaveBag,
  orbSizeClass,
  orbSummaryLine,
  orbThumbClass,
  orbTickClass,
  orbToastMiniText,
  orbToastOrbitText,
  orbVariantLabel,
  type OrbitBagItem,
  type OrbitSneaker,
  type OrbitToastState,
} from "@/theme/showcases/orbit-sneaker-data";
import "@/theme/styles/orbit-sneaker.css";

interface SneakerArtworkProps {
  shoe: OrbitSneaker;
  angleIdx?: number;
  className?: string;
}

function SneakerArtwork({
  shoe,
  angleIdx = 0,
  className = "w-full h-auto",
}: SneakerArtworkProps) {
  const fillUpper = shoe.angles[angleIdx % shoe.angles.length] ?? shoe.upper;
  return (
    <svg
      viewBox="0 0 360 175"
      className={className}
      fill="none"
      aria-label={shoe.name}
    >
      <ellipse cx="182" cy="152" rx="134" ry="11" fill={ORB_SVG_SHADOW} opacity="0.11" />
      <path
        d="M36 122C52 135 88 142 150 142H296C316 142 329 134 333 122L328 112L38 110L36 122Z"
        fill={shoe.sole}
      />
      <path
        d="M42 114L68 62C78 46 98 42 116 54L154 84L228 74L286 88C310 94 326 105 330 117L42 114Z"
        fill={fillUpper}
        stroke={ORB_SVG_STROKE}
        strokeOpacity="0.14"
      />
      <path d="M52 114L75 74C92 78 112 92 128 114H52Z" fill={shoe.overlay} />
      <path
        d="M150 85L222 75L268 94L168 113L150 85Z"
        fill={shoe.accent}
        opacity="0.65"
      />
      <path
        d="M112 88L244 68L249 76L119 98L112 88Z"
        fill={ORB_SVG_WHITE}
        opacity="0.88"
      />
      <path
        d="M126 108C164 114 218 106 278 96C240 115 182 125 122 120L126 108Z"
        fill={shoe.swoosh}
      />
    </svg>
  );
}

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

  const [activeNav, setActiveNav] = useState<
    "Home" | "New Orbit" | "Hard Ball Pro" | "Runway"
  >("Home");
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(42);
  const [searchQuery, setSearchQuery] = useState("");
  const [currency, setCurrency] = useState<"USD" | "DZD">("USD");
  const [viewMode, setViewMode] = useState<"orbit" | "detail">("orbit");
  const [detailAngle, setDetailAngle] = useState(0);
  const [addedFlash, setAddedFlash] = useState(false);
  const [toast, setToast] = useState<OrbitToastState | null>(null);
  const [showHeroVideo, setShowHeroVideo] = useState(Boolean(heroVideoUrl));
  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState<{
    ref: string;
    shippingDzd: number;
    totalDzd: number;
  } | null>(null);

  const [bag, setBag] = useState<OrbitBagItem[]>(() => orbLoadBag());
  useEffect(() => {
    orbSaveBag(bag);
  }, [bag]);

  const toastTimerRef = useRef<number | null>(null);
  const wheelRef = useRef<HTMLDivElement | null>(null);

  const filteredShoes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const byNav =
      activeNav === "Home"
        ? ORB_SNEAKERS
        : ORB_SNEAKERS.filter(
            (s) => s.collection.toLowerCase() === activeNav.toLowerCase(),
          );
    const pool = byNav.length ? byNav : ORB_SNEAKERS;
    if (!q) return pool;
    const matched = ORB_SNEAKERS.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.collection.toLowerCase().includes(q),
    );
    return matched.length ? matched : pool;
  }, [activeNav, searchQuery]);

  const currentShoe =
    filteredShoes[activeIndex % filteredShoes.length] ?? ORB_SNEAKERS[0];

  const bagCount = bag.reduce((sum, item) => sum + item.qty, 0);
  const subtotalUsd = bag.reduce((sum, item) => sum + item.priceUsd * item.qty, 0);

  const checkoutItems: CheckoutOrderItem[] = useMemo(
    () =>
      bag.map((item) => ({
        productId: item.id,
        title: item.name,
        sku: item.shoe.sku,
        variant: orbVariantLabel(item.size),
        unitPriceDzd: Math.round(item.priceUsd * ORB_USD_TO_DZD),
        qty: item.qty,
      })),
    [bag],
  );

  const triggerToast = (shoe: OrbitSneaker, size: number) => {
    setToast({ name: shoe.name, size, shoe });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToast(null), 4200);
  };

  const handleAddToBag = (
    shoe: OrbitSneaker = currentShoe,
    size: number = selectedSize,
  ) => {
    setBag((prev) => {
      const idx = prev.findIndex((i) => i.id === shoe.id && i.size === size);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        { id: shoe.id, sku: shoe.sku, name: shoe.name, priceUsd: shoe.priceUsd, size, qty: 1, shoe },
      ];
    });
    setAddedFlash(true);
    triggerToast(shoe, size);
    window.setTimeout(() => setAddedFlash(false), 1400);
  };

  const updateQty = (id: string, size: number, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.id === id && item.size === size
            ? { ...item, qty: item.qty + delta }
            : item,
        )
        .filter((item) => item.qty > 0),
    );
  };

  const handleWheelScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = wheelRef.current?.getBoundingClientRect();
    if (!rect) return;
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const idx = Math.min(
      filteredShoes.length - 1,
      Math.floor(ratio * filteredShoes.length),
    );
    setActiveIndex(idx);
  };

  const handleSubmitOrder = async (payload: CheckoutOrderPayload) => {
    const enriched: CheckoutOrderPayload = {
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
          detail: enriched,
        }),
      );
    }
    setOrderPlaced({
      ref: orbGenerateRef(),
      shippingDzd: enriched.shippingFeeDzd,
      totalDzd: enriched.totalDzd,
    });
    setBag([]);
  };

  return (
    <div
      dir={effectiveDir}
      data-theme-binding={themeId}
      className="orb-shell min-h-screen w-full p-3 sm:p-6 md:p-8 flex flex-col items-center justify-center gap-4 overflow-x-hidden"
    >
      {heroVideoUrl && (
        <section className="orb-reel w-full max-w-[1220px] rounded-2xl overflow-hidden">
          <div className="orb-reel-bar flex items-center justify-between gap-3 px-5 py-3 text-xs">
            <span className="orb-reel-label tracking-widest uppercase">
              {orbReelText(copy.reelPrefix, currentShoe.collection)}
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
              className="w-full max-h-[320px] object-cover"
            />
          )}
        </section>
      )}

      <div className="orb-canvas relative w-full max-w-[1220px] min-h-[680px] overflow-hidden flex flex-col justify-between px-4 sm:px-9 py-6">
        <header className="flex items-center justify-between gap-3 z-20">
          <div className="flex items-center gap-6 sm:gap-8">
            <button
              type="button"
              onClick={() => {
                setViewMode("orbit");
                setActiveNav("Home");
              }}
              className="flex items-center min-h-[44px] focus:outline-none"
              aria-label={copy.navHome}
            >
              <svg viewBox="0 0 69 24" className="w-14 h-5 orb-logo-fill">
                <path d={ORB_LOGO_PATH} />
              </svg>
            </button>

            {viewMode === "orbit" && (
              <nav className="hidden md:flex items-center gap-6">
                {ORB_NAV_KEYS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setActiveNav(key);
                      setActiveIndex(0);
                    }}
                    className={orbNavClass(activeNav === key)}
                  >
                    {orbNavLabel(key, copy)}
                  </button>
                ))}
              </nav>
            )}
          </div>

          <div className="flex items-center gap-2">
            {viewMode === "orbit" ? (
              <div className="orb-search-pill hidden sm:flex items-center rounded-full px-3.5 py-1.5">
                <Search className="w-3.5 h-3.5 orb-subtle me-2" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={copy.searchPlaceholder}
                  className="bg-transparent text-xs w-28 focus:outline-none"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setViewMode("orbit")}
                className="orb-nav-idle text-xs font-medium min-h-[44px] px-2"
              >
                {copy.backOrbit}
              </button>
            )}

            <button
              type="button"
              onClick={() => setCurrency((c) => (c === "USD" ? "DZD" : "USD"))}
              dir="ltr"
              className="orb-chip rounded-full min-h-[36px] px-2.5 text-[11px] font-semibold tabular-nums"
            >
              {currency}
            </button>

            <button
              type="button"
              onClick={() => {
                setOrderPlaced(null);
                setCheckoutOpen(true);
              }}
              aria-label={copy.accountAria}
              className="orb-icon-muted w-9 h-9 rounded-full flex items-center justify-center"
            >
              <User className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label={copy.bagAria}
              className="orb-icon-dark relative w-9 h-9 rounded-full flex items-center justify-center"
            >
              <ShoppingBag className="w-4 h-4" />
              {bagCount > 0 && (
                <span className="orb-badge-accent absolute -top-1 -end-1 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {bagCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {viewMode === "detail" && toast && (
          <div className="orb-toast-card self-end mt-3 rounded-xl shadow-lg px-3 py-2 flex items-center gap-3 z-20">
            <div className="orb-surface w-12 h-9 rounded-lg flex items-center justify-center overflow-hidden">
              <SneakerArtwork
                shoe={toast.shoe}
                angleIdx={detailAngle}
                className="w-11 h-auto"
              />
            </div>
            <div className="text-[11px]">
              <div className="font-semibold">{toast.name}</div>
              <div className="orb-subtle">
                {orbToastMiniText(toast.size, copy.addedMiniSuffix)}
              </div>
            </div>
          </div>
        )}

        {viewMode === "orbit" ? (
          <main className="relative flex-1 flex flex-col justify-between py-6">
            <svg
              viewBox="0 0 1100 440"
              className="pointer-events-none absolute inset-x-0 top-6 w-full h-[390px] opacity-65"
              fill="none"
            >
              <path
                d={ORB_GUIDE_ARC_PATH}
                className="orb-arc-stroke"
                strokeWidth="1.5"
              />
            </svg>

            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 my-auto z-10">
              <div className="lg:col-span-3 space-y-2">
                <div className="orb-subtle text-[11px] tracking-widest font-medium tabular-nums">
                  {currentShoe.code}
                </div>
                <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-[1.02]">
                  {currentShoe.name}
                </h1>
                <div dir="ltr" className="text-lg font-semibold pt-1 tabular-nums inline-block">
                  {orbFormatPrice(currentShoe.priceUsd, currency)}
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setDetailAngle(0);
                      setViewMode("detail");
                    }}
                    className="orb-link-detail inline-flex items-center gap-1.5 min-h-[44px] text-xs font-medium transition-colors"
                  >
                    <span>{copy.viewDetails}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-9 relative h-[300px] sm:h-[360px]">
                {filteredShoes.map((shoe, idx) => (
                  <button
                    key={shoe.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    style={orbArcStyle(idx, activeIndex, filteredShoes.length)}
                    className="absolute w-52 sm:w-64 transition-all duration-500 ease-out focus:outline-none cursor-pointer"
                    aria-label={shoe.name}
                  >
                    <SneakerArtwork shoe={shoe} />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-5 pt-4 z-20">
              <div className="hidden sm:block w-28" />

              <div className="flex flex-col items-center gap-1.5">
                <div
                  ref={wheelRef}
                  onClick={handleWheelScrub}
                  className="orb-wheel w-56 h-8 rounded-full px-3 flex items-center justify-between cursor-ew-resize"
                >
                  {ORB_WHEEL_TICKS.map((i) => (
                    <span
                      key={i}
                      className={orbTickClass(
                        i === activeIndex * 4 || i % 5 === 0,
                      )}
                    />
                  ))}
                </div>
                <span className="orb-subtle text-[9px] tracking-[0.2em] uppercase">
                  {copy.dragWheel}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {ORB_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`${orbSizeClass(selectedSize === sz)} w-11 h-9 rounded-md text-xs font-medium tabular-nums transition-colors`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          </main>
        ) : (
          <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 py-6">
            <div className="lg:col-span-7 flex flex-col items-center justify-between h-full gap-6">
              <div className="w-full max-w-xl flex-1 flex items-center justify-center py-4">
                <SneakerArtwork
                  shoe={currentShoe}
                  angleIdx={detailAngle}
                  className="w-full max-w-[520px] h-auto transition-all duration-300"
                />
              </div>

              <div className="w-full flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  {currentShoe.angles.map((hex, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setDetailAngle(i)}
                      className={`${orbThumbClass(detailAngle === i)} w-12 h-10 rounded-lg flex items-center justify-center`}
                    >
                      <span
                        className="orb-swatch-border w-6 h-3 rounded-full"
                        style={{ backgroundColor: hex }}
                      />
                    </button>
                  ))}
                </div>

                <div className="orb-muted flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    aria-label={copy.prevAria}
                    onClick={() => setDetailAngle((a) => (a - 1 + 7) % 7)}
                    className="orb-chip w-9 h-9 rounded-full"
                  >
                    ←
                  </button>
                  <span dir="ltr" className="px-2 font-medium tabular-nums">
                    {orbAngleCounter(detailAngle)}
                  </span>
                  <button
                    type="button"
                    aria-label={copy.nextAria}
                    onClick={() => setDetailAngle((a) => (a + 1) % 7)}
                    className="orb-chip w-9 h-9 rounded-full"
                  >
                    →
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5 max-w-md">
              <div>
                <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-none">
                  {currentShoe.name}
                </h1>
                <div dir="ltr" className="text-lg font-semibold mt-2 tabular-nums inline-block">
                  {orbFormatPrice(currentShoe.priceUsd, currency)}
                </div>
              </div>

              <div className="space-y-2">
                <div className="orb-subtle flex items-center justify-between text-[11px]">
                  <span>{copy.sizeTitle}</span>
                  <span>{copy.codReady}</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {ORB_SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`${orbSizeClass(selectedSize === sz)} h-11 rounded-lg text-xs font-semibold tabular-nums transition-colors`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleAddToBag(currentShoe, selectedSize)}
                className={orbAddBtnClass(addedFlash)}
              >
                {addedFlash ? copy.addedToBag : copy.addToBag}
              </button>

              <div className="orb-muted flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => setBagOpen(true)}
                  className="font-medium min-h-[44px] hover:opacity-75"
                >
                  {copy.viewBag}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (bag.length === 0) handleAddToBag(currentShoe, selectedSize);
                    setOrderPlaced(null);
                    setCheckoutOpen(true);
                  }}
                  className="orb-link-detail font-medium min-h-[44px]"
                >
                  {copy.codCheckout}
                </button>
              </div>
            </div>
          </main>
        )}
      </div>

      {viewMode === "orbit" && toast && (
        <div className="orb-toast-pill fixed bottom-5 end-5 z-40 rounded-full px-4 py-2.5 text-xs shadow-xl flex items-center gap-3">
          <span className="orb-toast-dot w-2 h-2 rounded-full" />
          <span>{orbToastOrbitText(toast.name, toast.size, copy.addedToastSuffix)}</span>
          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="orb-toast-link underline font-semibold"
          >
            {copy.viewBag}
          </button>
        </div>
      )}

      {bagOpen && (
        <div className="orb-overlay-40 fixed inset-0 z-50 flex justify-end">
          <div className="orb-drawer w-full max-w-md h-full p-6 flex flex-col justify-between shadow-2xl">
            <div className="space-y-4 overflow-y-auto">
              <div className="orb-border flex items-center justify-between border-b pb-3">
                <h2 className="text-base font-bold">
                  {orbBagTitle(copy.bagTitle, bagCount)}
                </h2>
                <button
                  type="button"
                  aria-label={copy.closeAria}
                  onClick={() => setBagOpen(false)}
                  className="w-10 h-10 flex items-center justify-center"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {bag.length === 0 ? (
                <p className="orb-subtle text-sm py-12 text-center">
                  {copy.emptyBag}
                </p>
              ) : (
                bag.map((item) => (
                  <div
                    key={`${item.id}-${item.size}`}
                    className="orb-border flex items-center justify-between gap-3 border-b pb-3"
                  >
                    <div className="orb-surface w-16 h-12 rounded-lg flex items-center justify-center shrink-0">
                      <SneakerArtwork shoe={item.shoe} className="w-14 h-auto" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold truncate">{item.name}</div>
                      <div className="orb-subtle text-[11px] tabular-nums">
                        {orbVariantLabel(item.size)}
                      </div>
                      <div dir="ltr" className="text-xs font-semibold mt-0.5 tabular-nums inline-block">
                        {orbFormatPrice(item.priceUsd * item.qty, currency)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, item.size, -1)}
                        className="orb-chip w-8 h-8 rounded text-xs"
                      >
                        −
                      </button>
                      <span className="text-xs w-5 text-center tabular-nums">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, item.size, 1)}
                        className="orb-chip w-8 h-8 rounded text-xs"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="orb-border border-t pt-4 space-y-3">
              <div className="flex justify-between text-sm font-bold">
                <span>{copy.subtotal}</span>
                <span dir="ltr" className="tabular-nums">
                  {orbFormatPrice(subtotalUsd, currency)}
                </span>
              </div>
              <button
                type="button"
                disabled={bag.length === 0}
                onClick={() => {
                  setBagOpen(false);
                  setOrderPlaced(null);
                  setCheckoutOpen(true);
                }}
                className="orb-btn-add w-full min-h-[48px] rounded-full text-sm font-semibold disabled:opacity-40"
              >
                {copy.proceedCheckout}
              </button>
            </div>
          </div>
        </div>
      )}

      {checkoutOpen && (
        <div className="orb-overlay-50 fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto">
            {orderPlaced ? (
              <div className="orb-ok-card rounded-2xl p-6 space-y-2 text-sm shadow-2xl">
                <div className="font-bold text-base">
                  {orbConfirmedTitle(copy.confirmedPrefix, orderPlaced.ref)}
                </div>
                <div dir="ltr" className="orb-ok-sub tabular-nums">
                  {orbSummaryLine(
                    copy.shippingLabel,
                    orbFormatDa(orderPlaced.shippingDzd),
                  )}
                </div>
                <div dir="ltr" className="font-bold tabular-nums">
                  {orbSummaryLine(
                    copy.totalLabel,
                    orbFormatDa(orderPlaced.totalDzd),
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setOrderPlaced(null);
                    setCheckoutOpen(false);
                  }}
                  className="orb-ok-btn mt-3 min-h-[44px] px-6 rounded-full text-xs font-semibold"
                >
                  {copy.newOrderLabel}
                </button>
              </div>
            ) : (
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
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default OrbitSneakerShowcase;
