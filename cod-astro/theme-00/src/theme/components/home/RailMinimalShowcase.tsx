import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import {
  RM_BUTTON_YS,
  RM_FILTER_KEYS,
  RM_GARMENTS,
  RM_LANGS,
  RM_SIDES,
  RM_SIZES,
  RM_SVG_BLACK,
  RM_SVG_FONT,
  RM_SVG_HOOK,
  RM_SVG_INK,
  RM_SVG_LAPEL,
  RM_SVG_LAPEL_STROKE,
  RM_SVG_LIGHT,
  RM_SVG_NAVY_DARK,
  RM_SVG_ROTATE_CL,
  RM_SVG_ROTATE_CR,
  RM_SVG_ROTATE_L,
  RM_SVG_ROTATE_R,
  RM_SVG_SERIF,
  RM_SVG_STRING,
  RM_SVG_TAG_BG,
  RM_SVG_TAG_BORDER,
  RM_SVG_TF_STAR,
  RM_SVG_TF_TAG,
  RM_SVG_WHITE,
  RM_SVG_WOOD,
  RM_SVG_WOOD_DARK,
  RM_TRANSLATIONS,
  RM_USD_TO_DZD,
  rmAddBtnClass,
  rmBagHeading,
  rmCountLabel,
  rmFilterLabel,
  rmFlyClass,
  rmFormatDzd,
  rmFormatPrice,
  rmGetWilayas,
  rmIsValidDzPhone,
  rmLangClass,
  rmLoadCart,
  rmModeClass,
  rmNavClass,
  rmOrderRef,
  rmRackInnerStyle,
  rmRackItemStyle,
  rmRefLine,
  rmSaveCart,
  rmShippingReceipt,
  rmSizeClass,
  rmTabClass,
  rmWilayaLabel,
  rmWilayaLine,
  type RmCartItem,
  type RmConfirmedOrder,
  type RmCurrency,
  type RmDeliveryMode,
  type RmFilter,
  type RmGarment,
  type RmSide,
  type RmView,
} from "@/theme/showcases/rail-minimal-data";
import type { Locale } from "@/theme/showcases/checkout-types";
import "@/theme/styles/rail-minimal.css";

interface GarmentSVGProps {
  garment: RmGarment;
  view?: RmSide;
  showTag?: boolean;
  className?: string;
}

function GarmentSVG({
  garment,
  view = "front",
  showTag = false,
  className = "w-full h-full",
}: GarmentSVGProps) {
  const { type, tint, shade, accent, graphic, tagPrice } = garment;
  const isBack = view === "back";

  return (
    <svg
      viewBox="0 0 220 290"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M110 8 C110 2, 118 2, 118 9 C118 14, 110 17, 110 23"
        stroke={RM_SVG_HOOK}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M66 56 L110 26 L154 56"
        stroke={RM_SVG_WOOD}
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M68 56 L152 56"
        stroke={RM_SVG_WOOD_DARK}
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      {showTag && (
        <g transform={RM_SVG_TF_TAG}>
          <line x1="0" y1="0" x2="0" y2="14" stroke={RM_SVG_STRING} strokeWidth="1" />
          <rect
            x="-12"
            y="14"
            width="28"
            height="16"
            rx="2"
            fill={RM_SVG_TAG_BG}
            stroke={RM_SVG_TAG_BORDER}
            strokeWidth="1"
          />
          <text
            x="2"
            y="25"
            textAnchor="middle"
            fontSize="7"
            fontWeight="700"
            fill={RM_SVG_INK}
            fontFamily={RM_SVG_FONT}
          >
            {tagPrice}
          </text>
        </g>
      )}

      <ellipse cx="110" cy="272" rx="58" ry="6" fill={RM_SVG_BLACK} fillOpacity="0.06" />

      {(type === "hoodie" || type === "ziphoodie") && (
        <g>
          <path
            d="M84 54 C84 26, 136 26, 136 54 C136 68, 124 76, 110 76 C96 76, 84 68, 84 54 Z"
            fill={shade}
          />
          {!isBack && (
            <path
              d="M92 56 C92 38, 128 38, 128 56 C128 65, 120 71, 110 71 C100 71, 92 65, 92 56 Z"
              fill={RM_SVG_INK}
              fillOpacity="0.22"
            />
          )}
          <path d="M66 64 L32 186 L56 194 L72 114 Z" fill={tint} stroke={shade} strokeWidth="1.2" />
          <rect x="30" y="184" width="25" height="14" rx="2" fill={shade} transform={RM_SVG_ROTATE_L} />
          <path d="M154 64 L188 186 L164 194 L148 114 Z" fill={tint} stroke={shade} strokeWidth="1.2" />
          <rect x="165" y="184" width="25" height="14" rx="2" fill={shade} transform={RM_SVG_ROTATE_R} />
          <path d="M64 62 Q110 52 156 62 L162 246 Q110 254 58 246 Z" fill={tint} stroke={shade} strokeWidth="1.2" />
          <path d="M58 232 Q110 240 162 232 L161 248 Q110 256 59 248 Z" fill={shade} />
          <path d="M78 100 Q72 160 76 226" stroke={RM_SVG_WHITE} strokeOpacity="0.14" strokeWidth="5" strokeLinecap="round" />
          <path d="M142 100 Q148 160 144 226" stroke={RM_SVG_BLACK} strokeOpacity="0.08" strokeWidth="5" strokeLinecap="round" />

          {!isBack && (
            <>
              <path d="M101 70 L99 108" stroke={accent} strokeWidth="2" strokeLinecap="round" />
              <path d="M119 70 L121 108" stroke={accent} strokeWidth="2" strokeLinecap="round" />
              {type === "ziphoodie" ? (
                <line x1="110" y1="70" x2="110" y2="248" stroke={RM_SVG_STRING} strokeWidth="2.5" strokeDasharray="3 2" />
              ) : (
                <path
                  d="M78 178 L142 178 L148 220 L72 220 Z"
                  fill={shade}
                  fillOpacity="0.45"
                  stroke={shade}
                  strokeWidth="1"
                />
              )}
              {graphic === "starburst" && (
                <g transform={RM_SVG_TF_STAR} stroke={RM_SVG_LIGHT} strokeOpacity="0.88">
                  <circle cx="0" cy="0" r="18" strokeWidth="1" />
                  <path d="M0 -30 L0 30 M-30 0 L30 0 M-20 -20 L20 20 M20 -20 L-20 20" strokeWidth="1.5" />
                  <polygon points="0,-16 4,-4 16,0 4,4 0,16 -4,4 -16,0 -4,-4" fill={RM_SVG_LIGHT} fillOpacity="0.8" />
                </g>
              )}
            </>
          )}

          {isBack && (
            <path d="M84 96 Q110 104 136 96" stroke={shade} strokeWidth="1.5" strokeOpacity="0.6" />
          )}
        </g>
      )}

      {type === "crewneck" && (
        <g>
          <path d="M64 62 L30 186 L54 194 L72 112 Z" fill={tint} stroke={shade} strokeWidth="1.2" />
          <rect x="28" y="184" width="25" height="14" rx="2" fill={shade} transform={RM_SVG_ROTATE_CL} />
          <path d="M156 62 L190 186 L166 194 L148 112 Z" fill={tint} stroke={shade} strokeWidth="1.2" />
          <rect x="167" y="184" width="25" height="14" rx="2" fill={shade} transform={RM_SVG_ROTATE_CR} />
          <path d="M62 60 Q110 50 158 60 L162 246 Q110 254 58 246 Z" fill={tint} stroke={shade} strokeWidth="1.2" />
          <path d="M86 58 Q110 74 134 58 Q110 48 86 58 Z" fill={shade} stroke={RM_SVG_INK} strokeOpacity="0.1" />
          <path d="M58 232 Q110 240 162 232 L161 248 Q110 256 59 248 Z" fill={shade} />
          <path d="M78 96 Q74 162 78 228" stroke={RM_SVG_WHITE} strokeOpacity="0.16" strokeWidth="5" strokeLinecap="round" />
          <path d="M142 96 Q146 162 142 228" stroke={RM_SVG_BLACK} strokeOpacity="0.08" strokeWidth="5" strokeLinecap="round" />

          {!isBack && graphic === "essentials" && (
            <text
              x="130"
              y="102"
              textAnchor="middle"
              fontSize="7"
              fontWeight="800"
              letterSpacing="1.6"
              fill={accent}
              fontFamily={RM_SVG_FONT}
            >
              ESSENTIALS
            </text>
          )}
          {!isBack && graphic === "weirdo" && (
            <g transform={RM_SVG_TF_STAR}>
              <text
                x="0"
                y="0"
                textAnchor="middle"
                fontSize="24"
                fontWeight="900"
                letterSpacing="-0.5"
                fill={accent}
                fontFamily={RM_SVG_SERIF}
              >
                WEIRDO
              </text>
              <text
                x="0"
                y="14"
                textAnchor="middle"
                fontSize="7"
                fontWeight="700"
                letterSpacing="2.4"
                fill={accent}
                fillOpacity="0.85"
                fontFamily={RM_SVG_FONT}
              >
                ORIGINAL
              </text>
            </g>
          )}
        </g>
      )}

      {type === "blazer" && (
        <g>
          <path d="M62 60 L28 196 L56 202 L72 114 Z" fill={tint} stroke={shade} strokeWidth="1.2" />
          <path d="M158 60 L192 196 L164 202 L148 114 Z" fill={tint} stroke={shade} strokeWidth="1.2" />
          <path
            d="M60 58 Q110 48 160 58 L168 258 L112 258 L110 248 L108 258 L52 258 Z"
            fill={tint}
            stroke={shade}
            strokeWidth="1.2"
          />
          {!isBack ? (
            <>
              <path d="M84 56 L110 132 L78 112 L74 88 Z" fill={RM_SVG_LAPEL} stroke={RM_SVG_LAPEL_STROKE} strokeWidth="1" />
              <path d="M136 56 L110 132 L142 112 L146 88 Z" fill={RM_SVG_LAPEL} stroke={RM_SVG_LAPEL_STROKE} strokeWidth="1" />
              <path d="M88 55 L110 120 L132 55 Z" fill={RM_SVG_LAPEL_STROKE} />
              <circle cx="94" cy="148" r="3.4" fill={RM_SVG_NAVY_DARK} stroke={accent} strokeWidth="0.6" />
              <circle cx="126" cy="148" r="3.4" fill={RM_SVG_NAVY_DARK} stroke={accent} strokeWidth="0.6" />
              <circle cx="94" cy="178" r="3.4" fill={RM_SVG_NAVY_DARK} stroke={accent} strokeWidth="0.6" />
              <circle cx="126" cy="178" r="3.4" fill={RM_SVG_NAVY_DARK} stroke={accent} strokeWidth="0.6" />
              <circle cx="94" cy="208" r="3.4" fill={RM_SVG_NAVY_DARK} stroke={accent} strokeWidth="0.6" />
              <circle cx="126" cy="208" r="3.4" fill={RM_SVG_NAVY_DARK} stroke={accent} strokeWidth="0.6" />
              <circle cx="84" cy="96" r="2.2" fill={RM_SVG_LIGHT} />
              <rect x="68" y="198" width="26" height="4" rx="1" fill={RM_SVG_NAVY_DARK} />
              <rect x="126" y="198" width="26" height="4" rx="1" fill={RM_SVG_NAVY_DARK} />
            </>
          ) : (
            <>
              <line x1="110" y1="62" x2="110" y2="254" stroke={RM_SVG_NAVY_DARK} strokeWidth="1.5" />
              <path d="M104 218 L116 218 L116 258 L104 258 Z" fill={RM_SVG_NAVY_DARK} fillOpacity="0.25" />
            </>
          )}
        </g>
      )}

      {type === "overshirt" && (
        <g>
          <path d="M62 60 L30 192 L56 198 L72 114 Z" fill={tint} stroke={shade} strokeWidth="1.2" />
          <path d="M158 60 L190 192 L164 198 L148 114 Z" fill={tint} stroke={shade} strokeWidth="1.2" />
          <path d="M60 58 Q110 50 160 58 L164 250 Q110 258 56 250 Z" fill={tint} stroke={shade} strokeWidth="1.2" />
          {!isBack ? (
            <>
              <path d="M84 56 L110 82 L136 56 L124 48 L110 64 L96 48 Z" fill={shade} />
              <line x1="110" y1="82" x2="110" y2="252" stroke={shade} strokeWidth="2" />
              <rect x="72" y="102" width="26" height="28" rx="2" fill={shade} fillOpacity="0.5" stroke={RM_SVG_NAVY_DARK} strokeOpacity="0.25" />
              <rect x="122" y="102" width="26" height="28" rx="2" fill={shade} fillOpacity="0.5" stroke={RM_SVG_NAVY_DARK} strokeOpacity="0.25" />
              {RM_BUTTON_YS.map((y) => (
                <circle key={y} cx="110" cy={y} r="2.2" fill={accent} />
              ))}
            </>
          ) : (
            <path d="M66 96 L154 96" stroke={shade} strokeWidth="1.5" />
          )}
        </g>
      )}
    </svg>
  );
}

interface RailMinimalShowcaseProps {
  initialLocale?: Locale;
}

export default function RailMinimalShowcase({
  initialLocale = "en",
}: RailMinimalShowcaseProps) {
  const [lang, setLang] = useState<Locale>(initialLocale);
  const [currency, setCurrency] = useState<RmCurrency>("DZD");
  const [view, setView] = useState<RmView>("rail");
  const [activeIndex, setActiveIndex] = useState(2);
  const [garmentView, setGarmentView] = useState<RmSide>("front");
  const [selectedSize, setSelectedSize] = useState("L");
  const [shopFilter, setShopFilter] = useState<RmFilter>("All");
  const [addedFlash, setAddedFlash] = useState(false);
  const [flyingThumb, setFlyingThumb] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState<RmConfirmedOrder | null>(null);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [wilayaCode, setWilayaCode] = useState("16");
  const [commune, setCommune] = useState("");
  const [deliveryMode, setDeliveryMode] = useState<RmDeliveryMode>("domicile");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState("");

  const [cart, setCart] = useState<RmCartItem[]>(() => rmLoadCart());
  useEffect(() => {
    rmSaveCart(cart);
  }, [cart]);

  const t = RM_TRANSLATIONS[lang];
  const isRtl = lang === "ar";
  const wilayas = useMemo(() => rmGetWilayas(lang), [lang]);
  const activeGarment = RM_GARMENTS[activeIndex] ?? RM_GARMENTS[2];

  const selectedWilaya = useMemo(
    () => wilayas.find((w) => w.code === wilayaCode) ?? wilayas[0],
    [wilayas, wilayaCode],
  );

  useEffect(() => {
    setCommune(selectedWilaya?.communes?.[0] ?? "");
  }, [selectedWilaya]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart],
  );
  const subtotalUsd = useMemo(
    () => cart.reduce((sum, item) => sum + item.priceUsd * item.qty, 0),
    [cart],
  );
  const subtotalDzd = subtotalUsd * RM_USD_TO_DZD;
  const shippingFeeDzd =
    cart.length === 0
      ? 0
      : deliveryMode === "stop_desk"
        ? selectedWilaya.stopDeskFee
        : selectedWilaya.domicileFee;
  const totalDzd = subtotalDzd + shippingFeeDzd;

  const filteredShop = useMemo(() => {
    if (shopFilter === "All") return RM_GARMENTS;
    return RM_GARMENTS.filter((g) => g.group === shopFilter);
  }, [shopFilter]);

  const handleAddToCart = (
    garment: RmGarment,
    size = selectedSize,
    withFlight = false,
  ) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.id === garment.id && i.size === size);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          id: garment.id,
          title: garment.title,
          category: garment.category,
          priceUsd: garment.priceUsd,
          size,
          qty: 1,
        },
      ];
    });

    if (withFlight) {
      setAddedFlash(true);
      setFlyingThumb(true);
      window.setTimeout(() => setFlyingThumb(false), 750);
      window.setTimeout(() => setAddedFlash(false), 2600);
    } else {
      setCartOpen(true);
    }
  };

  const updateCartQty = (id: string, size: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.id === id && i.size === size ? { ...i, qty: i.qty + delta } : i,
        )
        .filter((i) => i.qty > 0),
    );
  };

  const openDetailFor = (idx: number) => {
    setActiveIndex(idx);
    setGarmentView("front");
    setAddedFlash(false);
    setView("detail");
  };

  const handleCodSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError("");
    if (!fullName.trim()) {
      setFormError(t.nameError);
      return;
    }
    if (!rmIsValidDzPhone(phone)) {
      setFormError(t.phoneError);
      return;
    }
    if (deliveryMode === "domicile" && !address.trim()) {
      setFormError(t.addressError);
      return;
    }

    setOrderConfirmed({
      ref: rmOrderRef(),
      customerName: fullName.trim(),
      phone: phone.trim(),
      wilaya: rmWilayaLabel(selectedWilaya, isRtl),
      commune,
      deliveryMode,
      shippingFeeDzd,
      totalDzd,
    });
    setCart([]);
  };

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      data-theme-binding="theme-18"
      className="rm-shell min-h-screen w-full p-3 sm:p-6 md:p-10 flex items-center justify-center overflow-x-hidden"
    >
      <div className="rm-window relative w-full max-w-[1260px] min-h-[720px] overflow-hidden flex flex-col">
        <header className="rm-header flex items-center justify-between px-4 sm:px-10 h-16 backdrop-blur-sm z-30 gap-2">
          <button
            type="button"
            onClick={() => setView("rail")}
            className="text-xl font-bold tracking-tight min-h-[44px] hover:opacity-75 transition-opacity"
          >
            {t.brand}
          </button>

          <div className="flex items-center gap-2 sm:gap-5 text-xs font-medium">
            <button
              type="button"
              onClick={() => setView("shop")}
              className={rmNavClass(view === "shop")}
            >
              {t.navShop}
            </button>
            <button
              type="button"
              onClick={() => setView("rail")}
              className={`hidden sm:inline ${rmNavClass(view === "rail")}`}
            >
              {t.navHome}
            </button>
            <button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="hidden md:inline rm-nav-idle transition-colors"
            >
              {t.navAccount}
            </button>

            <div className="rm-lang-wrap flex items-center rounded-full p-0.5 text-[10px] font-semibold">
              {RM_LANGS.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={rmLangClass(lang === code)}
                >
                  {code}
                </button>
              ))}
            </div>

            <button
              type="button"
              dir="ltr"
              onClick={() => setCurrency((c) => (c === "DZD" ? "USD" : "DZD"))}
              className="rm-chip px-2.5 min-h-[34px] rounded-full text-[10px] font-bold transition-colors tabular-nums"
            >
              {currency}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative flex items-center gap-1.5 font-semibold min-h-[44px] hover:opacity-75 transition-opacity"
            >
              <span className="hidden sm:inline">{t.navCart}</span>
              <span className="rm-badge min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            </button>
          </div>
        </header>

        {view === "rail" && (
          <main className="flex-1 flex flex-col justify-between py-10 sm:py-12 relative">
            <div className="text-center px-4">
              <p className="rm-subtle text-[10px] sm:text-[11px] font-semibold tracking-[0.22em] uppercase">
                {t.eyebrow}
              </p>
            </div>

            <div className="rm-no-scrollbar relative w-full my-auto py-8 overflow-x-auto">
              <div className="rm-rod w-full h-[6px] absolute left-0 right-0 top-[46px] z-0" />

              <div className="relative z-10 flex items-start justify-center px-4 sm:px-8 min-w-[820px] lg:min-w-0 max-w-[1180px] mx-auto">
                {RM_GARMENTS.map((garment, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={garment.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => openDetailFor(idx)}
                      className="group relative flex flex-col items-center focus:outline-none transition-all duration-500 ease-out cursor-pointer"
                      style={rmRackItemStyle(idx, activeIndex)}
                      aria-label={garment.title}
                    >
                      <div
                        className="w-full h-[270px] flex items-start justify-center transition-all duration-500"
                        style={rmRackInnerStyle(idx, activeIndex)}
                      >
                        <GarmentSVG
                          garment={garment}
                          view="front"
                          showTag={isActive}
                          className="w-full h-full drop-shadow-md"
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="text-center px-6 space-y-4">
              <div className="space-y-1">
                <h1 className="text-base sm:text-lg font-semibold">
                  {activeGarment.category}
                </h1>
                <p className="rm-subtle text-xs">{t.tagline}</p>
              </div>

              <button
                type="button"
                onClick={() => openDetailFor(activeIndex)}
                className="rm-cta-pill inline-flex items-center gap-2 min-h-[44px] px-7 rounded-full text-xs font-medium transition-all duration-300 shadow-sm"
              >
                {t.ctaShopCollection}
              </button>
            </div>
          </main>
        )}

        {view === "detail" && (
          <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 px-6 sm:px-14 py-10 relative">
            <div className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden">
              <span className="rm-watermark text-[16vw] font-black tracking-tighter uppercase">
                {activeGarment.category}
              </span>
            </div>

            <div className="lg:col-span-7 relative flex flex-col items-center justify-center z-10">
              <button
                type="button"
                onClick={() => setView("rail")}
                className="rm-nav-idle self-start mb-4 inline-flex items-center gap-1.5 min-h-[44px] text-xs font-medium"
              >
                {isRtl ? (
                  <ArrowRight className="w-3.5 h-3.5" />
                ) : (
                  <ArrowLeft className="w-3.5 h-3.5" />
                )}
                <span>{t.backToRail}</span>
              </button>

              <div className="relative w-full max-w-[380px] h-[420px] flex items-center justify-center">
                <GarmentSVG
                  garment={activeGarment}
                  view={garmentView}
                  showTag={false}
                  className="w-full h-full drop-shadow-xl transition-transform duration-300"
                />

                {flyingThumb && (
                  <div className={rmFlyClass(isRtl)}>
                    <GarmentSVG
                      garment={activeGarment}
                      view={garmentView}
                      className="w-full h-full"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 max-w-md w-full mx-auto lg:mx-0 space-y-5 z-10">
              <div className="space-y-1.5">
                <p className="rm-subtle text-[11px] font-medium tracking-widest tabular-nums">
                  {activeGarment.sku}
                </p>
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                  {activeGarment.title}
                </h1>
                <p
                  dir="ltr"
                  className="text-lg font-semibold tabular-nums inline-block"
                >
                  {rmFormatPrice(activeGarment.priceUsd, currency)}
                </p>
              </div>

              <div className="rm-border flex items-center gap-4 border-b pb-2.5 text-xs font-medium">
                {RM_SIDES.map((side) => (
                  <button
                    key={side}
                    type="button"
                    onClick={() => setGarmentView(side)}
                    className={rmTabClass(garmentView === side)}
                  >
                    {side === "front" ? t.front : t.back}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <span className="rm-subtle text-[11px] font-semibold uppercase tracking-wider block">
                  {t.size}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {RM_SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`${rmSizeClass(selectedSize === sz)} w-11 h-11 rounded-full text-xs font-semibold transition-all`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    handleAddToCart(activeGarment, selectedSize, true)
                  }
                  className={rmAddBtnClass(addedFlash)}
                >
                  {addedFlash ? t.addedToCart : t.addToCart}
                </button>

                {addedFlash && (
                  <button
                    type="button"
                    onClick={() => setCartOpen(true)}
                    className="rm-accent-text inline-block min-h-[44px] text-xs font-semibold hover:underline"
                  >
                    {t.viewCart}
                  </button>
                )}
              </div>

              <div className="rm-border flex items-center justify-between pt-5 border-t text-xs">
                <span className="rm-subtle">{activeGarment.category}</span>
                <button
                  type="button"
                  onClick={() => setView("shop")}
                  className="rm-accent-text font-semibold hover:underline"
                >
                  {t.viewInShop}
                </button>
              </div>
            </div>
          </main>
        )}

        {view === "shop" && (
          <main className="flex-1 px-6 sm:px-10 py-8 space-y-6 overflow-y-auto">
            <div className="rm-border flex flex-wrap items-center justify-between gap-4 border-b pb-4">
              <div className="flex items-center gap-2 flex-wrap">
                {RM_FILTER_KEYS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setShopFilter(key)}
                    className={`${rmSizeClass(shopFilter === key)} min-h-[40px] px-4 rounded-full text-xs font-semibold transition-colors`}
                  >
                    {rmFilterLabel(key, t)}
                  </button>
                ))}
              </div>
              <span className="rm-subtle text-xs tabular-nums">
                {rmCountLabel(filteredShop.length, t.itemsSuffix)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredShop.map((garment) => {
                const originalIndex = RM_GARMENTS.findIndex(
                  (g) => g.id === garment.id,
                );
                return (
                  <div
                    key={garment.id}
                    className="rm-card group rounded-2xl p-4 flex flex-col justify-between transition-shadow hover:shadow-md"
                  >
                    <button
                      type="button"
                      onClick={() => openDetailFor(originalIndex)}
                      className="rm-surface w-full h-56 rounded-xl flex items-center justify-center p-3 mb-4 focus:outline-none"
                    >
                      <GarmentSVG
                        garment={garment}
                        view="front"
                        className="w-full h-full group-hover:scale-105 transition-transform duration-300"
                      />
                    </button>

                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="rm-subtle text-[10px] uppercase tracking-wider">
                            {garment.category}
                          </p>
                          <h3 className="text-sm font-bold">{garment.title}</h3>
                        </div>
                        <span
                          dir="ltr"
                          className="text-xs font-semibold tabular-nums shrink-0"
                        >
                          {rmFormatPrice(garment.priceUsd, currency)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddToCart(garment, "L", false)}
                          className="rm-btn-quick flex-1 min-h-[40px] rounded-full text-[11px] font-semibold transition-colors"
                        >
                          {t.quickAdd}
                        </button>
                        <button
                          type="button"
                          onClick={() => openDetailFor(originalIndex)}
                          className="rm-chip min-h-[40px] px-4 rounded-full text-[11px] font-semibold"
                        >
                          {t.details}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </main>
        )}
      </div>

      {cartOpen && (
        <div className="rm-overlay-40 fixed inset-0 z-50 backdrop-blur-[2px] flex justify-end">
          <div className="rm-drawer w-full max-w-md h-full p-6 flex flex-col justify-between shadow-2xl">
            <div className="space-y-4 overflow-y-auto">
              <div className="rm-border flex items-center justify-between border-b pb-4">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4" />
                  <span>{rmBagHeading(t.bagTitle, cartCount)}</span>
                </h2>
                <button
                  type="button"
                  aria-label={t.closeAria}
                  onClick={() => setCartOpen(false)}
                  className="rm-icon-btn w-10 h-10 rounded-full flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {cart.length === 0 ? (
                <p className="rm-subtle text-xs text-center py-16">
                  {t.bagEmpty}
                </p>
              ) : (
                cart.map((item) => {
                  const garmentObj =
                    RM_GARMENTS.find((g) => g.id === item.id) ?? RM_GARMENTS[0];
                  return (
                    <div
                      key={`${item.id}-${item.size}`}
                      className="rm-card flex items-center gap-3.5 p-3 rounded-xl"
                    >
                      <div className="rm-surface w-16 h-20 rounded-lg flex items-center justify-center shrink-0">
                        <GarmentSVG garment={garmentObj} className="w-14 h-16" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold truncate">
                          {item.title}
                        </p>
                        <p className="rm-subtle text-[11px]">
                          {t.size}: {item.size}
                        </p>
                        <p
                          dir="ltr"
                          className="text-xs font-semibold mt-1 tabular-nums inline-block"
                        >
                          {rmFormatPrice(item.priceUsd * item.qty, currency)}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <button
                          type="button"
                          aria-label={t.closeAria}
                          onClick={() =>
                            updateCartQty(item.id, item.size, -item.qty)
                          }
                          className="rm-subtle p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <div className="rm-border flex items-center gap-1 border rounded-full px-1 py-0.5">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.id, item.size, -1)}
                            className="w-7 h-7 flex items-center justify-center"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-semibold w-4 text-center tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.id, item.size, 1)}
                            className="w-7 h-7 flex items-center justify-center"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="rm-border border-t pt-4 space-y-3">
              <div className="flex justify-between text-sm font-bold">
                <span>{t.subtotal}</span>
                <span dir="ltr" className="tabular-nums">
                  {rmFormatPrice(subtotalUsd, currency)}
                </span>
              </div>
              <button
                type="button"
                disabled={cart.length === 0}
                onClick={() => {
                  setCartOpen(false);
                  setOrderConfirmed(null);
                  setCheckoutOpen(true);
                }}
                className="rm-btn-quick w-full min-h-[48px] rounded-full text-xs font-semibold transition-colors disabled:opacity-40"
              >
                {t.checkoutBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {checkoutOpen && (
        <div className="rm-overlay-50 fixed inset-0 z-50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="rm-window w-full max-w-lg max-h-[92vh] overflow-y-auto p-6 shadow-2xl space-y-4">
            <div className="rm-border flex items-start justify-between border-b pb-3">
              <div>
                <h2 className="text-base font-bold">{t.codTitle}</h2>
                <p className="rm-subtle text-[11px]">{t.codSubtitle}</p>
              </div>
              <button
                type="button"
                aria-label={t.closeAria}
                onClick={() => {
                  setCheckoutOpen(false);
                  setOrderConfirmed(null);
                }}
                className="rm-icon-btn w-10 h-10 rounded-full flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {orderConfirmed ? (
              <div className="py-6 space-y-4 text-center">
                <CheckCircle2 className="rm-ok w-12 h-12 mx-auto" />
                <div className="space-y-1">
                  <h3 className="text-lg font-bold">{t.orderConfirmed}</h3>
                  <p dir="ltr" className="rm-accent-text text-xs font-semibold tabular-nums">
                    {rmRefLine(t.orderRef, orderConfirmed.ref)}
                  </p>
                </div>
                <div className="rm-card rounded-xl p-4 text-xs space-y-1.5 text-start">
                  <p>
                    <strong>{t.fullName}:</strong> {orderConfirmed.customerName}
                  </p>
                  <p>
                    <strong>{t.phone}:</strong>{" "}
                    <span dir="ltr" className="tabular-nums">
                      {orderConfirmed.phone}
                    </span>
                  </p>
                  <p>
                    <strong>{t.wilaya}:</strong>{" "}
                    {rmWilayaLine(orderConfirmed.wilaya, orderConfirmed.commune)}
                  </p>
                  <p>
                    <strong>{t.shipping}:</strong>{" "}
                    {rmShippingReceipt(
                      rmFormatDzd(orderConfirmed.shippingFeeDzd),
                      orderConfirmed.deliveryMode === "domicile"
                        ? t.domicile
                        : t.stopDesk,
                    )}
                  </p>
                  <p className="rm-border font-bold text-sm pt-1 border-t">
                    <span>{t.total}: </span>
                    <span dir="ltr" className="tabular-nums">
                      {rmFormatDzd(orderConfirmed.totalDzd)}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCheckoutOpen(false);
                    setOrderConfirmed(null);
                    setView("rail");
                  }}
                  className="rm-btn-primary min-h-[44px] px-6 rounded-full text-xs font-semibold"
                >
                  {t.continueShopping}
                </button>
              </div>
            ) : (
              <form onSubmit={handleCodSubmit} className="space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t.fullName}
                    className="rm-input w-full min-h-[44px] px-3 rounded-lg focus:outline-none"
                  />
                  <input
                    required
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t.phonePlaceholder}
                    className="rm-input w-full min-h-[44px] px-3 rounded-lg focus:outline-none tabular-nums"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={wilayaCode}
                    onChange={(e) => setWilayaCode(e.target.value)}
                    className="rm-input w-full min-h-[44px] px-3 rounded-lg focus:outline-none"
                  >
                    {wilayas.map((w) => (
                      <option key={w.code} value={w.code}>
                        {rmWilayaLabel(w, isRtl)}
                      </option>
                    ))}
                  </select>

                  <select
                    value={commune}
                    onChange={(e) => setCommune(e.target.value)}
                    className="rm-input w-full min-h-[44px] px-3 rounded-lg focus:outline-none"
                  >
                    {(selectedWilaya?.communes ?? []).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setDeliveryMode("domicile")}
                    className={`${rmModeClass(deliveryMode === "domicile")} min-h-[48px] p-3 rounded-lg border text-start transition-colors`}
                  >
                    <div>{t.domicile}</div>
                    <div dir="ltr" className="rm-subtle text-[11px] tabular-nums">
                      {rmFormatDzd(selectedWilaya.domicileFee)}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryMode("stop_desk")}
                    className={`${rmModeClass(deliveryMode === "stop_desk")} min-h-[48px] p-3 rounded-lg border text-start transition-colors`}
                  >
                    <div>{t.stopDesk}</div>
                    <div dir="ltr" className="rm-subtle text-[11px] tabular-nums">
                      {rmFormatDzd(selectedWilaya.stopDeskFee)}
                    </div>
                  </button>
                </div>

                {deliveryMode === "domicile" && (
                  <input
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={t.address}
                    className="rm-input w-full min-h-[44px] px-3 rounded-lg focus:outline-none"
                  />
                )}

                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.notes}
                  className="rm-input w-full min-h-[44px] px-3 rounded-lg focus:outline-none"
                />

                {formError && <p className="rm-danger font-medium">{formError}</p>}

                <div className="rm-card rounded-xl p-3.5 space-y-1.5 tabular-nums">
                  <div className="flex justify-between">
                    <span className="rm-subtle">{t.subtotal}</span>
                    <span dir="ltr">{rmFormatDzd(subtotalDzd)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="rm-subtle">{t.shipping}</span>
                    <span dir="ltr">{rmFormatDzd(shippingFeeDzd)}</span>
                  </div>
                  <div className="rm-border flex justify-between font-bold text-sm pt-1.5 border-t">
                    <span>{t.total}</span>
                    <span dir="ltr">{rmFormatDzd(totalDzd)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={cart.length === 0}
                  className="rm-btn-accent w-full min-h-[48px] rounded-full font-semibold transition-colors disabled:opacity-40"
                >
                  {t.confirmOrder}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
