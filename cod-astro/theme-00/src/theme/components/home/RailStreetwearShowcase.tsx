import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Mail,
  MapPin,
  Minus,
  Phone,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  Trash2,
  Truck,
  User,
  X,
} from "lucide-react";
import {
  RW_CATEGORIES,
  RW_CONTACT_EMAIL,
  RW_CONTACT_PHONE,
  RW_COPY,
  RW_DOMICILE_FEE_DZD,
  RW_GARMENTS,
  RW_LOGO_PATH,
  RW_STOPDESK_FEE_DZD,
  RW_SVG_FONT_SANS,
  RW_SVG_FONT_SERIF,
  RW_SVG_TF_BACK,
  RW_SVG_TF_CENTER,
  RW_SVG_HOOK_STROKE,
  RW_SVG_METAL,
  RW_SVG_SHADOW_FILL,
  RW_SVG_STRING,
  RW_SVG_TAG_BG,
  RW_SVG_TAG_INK,
  RW_SVG_TAG_STROKE,
  RW_SVG_WOOD,
  RW_USD_TO_DZD,
  rwBagTitle,
  rwCategorySub,
  rwDeliveryRowLabel,
  rwFormatDestination,
  rwFormatDzd,
  rwFormatMoney,
  rwGarmentFrameClass,
  rwGetWilayas,
  rwIsValidDzPhone,
  rwLoadCart,
  rwMetaLine,
  rwModeClass,
  rwNavClass,
  rwOrderRef,
  rwPillClass,
  rwSaveCart,
  rwTagLabel,
  rwWilayaLabel,
  type RwAddState,
  type RwCartItem,
  type RwCheckoutMode,
  type RwConfirmedOrder,
  type RwCurrency,
  type RwDeliveryType,
  type RwFilterKey,
  type RwGarment,
  type RwLocale,
  type RwSide,
  type RwView,
} from "@/theme/showcases/rail-streetwear-data";
import "@/theme/styles/rail-streetwear.css";

interface HangingGarmentSVGProps {
  item: RwGarment;
  view?: RwSide;
  showTag?: boolean;
  currency?: RwCurrency;
  className?: string;
}

function HangingGarmentSVG({
  item,
  view = "front",
  showTag = true,
  currency = "USD",
  className = "w-full h-full",
}: HangingGarmentSVGProps) {
  const isTee = item.categoryKey === "tshirt";
  const isOvershirt = item.categoryKey === "overshirt";
  const isHoodie = item.categoryKey === "hoodie";
  const priceLabel = rwTagLabel(item.priceUSD, currency);
  const filterId = `rw-shadow-${item.id}`;

  return (
    <svg
      viewBox="0 0 240 340"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <filter id={filterId} x="-15%" y="-5%" width="130%" height="120%">
          <feDropShadow
            dx="0"
            dy="10"
            stdDeviation="8"
            floodColor={RW_SVG_SHADOW_FILL}
            floodOpacity="0.14"
          />
        </filter>
      </defs>

      <path
        d="M120 4 C120 0, 128 0, 128 7 C128 13, 120 15, 120 22 L120 34"
        stroke={RW_SVG_HOOK_STROKE}
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      />

      <path
        d="M62 66 Q120 32 178 66"
        stroke={item.hanger === "wood" ? RW_SVG_WOOD : RW_SVG_METAL}
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
      />

      {showTag && (
        <g transform="translate(152, 46) rotate(8)">
          <line
            x1="8"
            y1="0"
            x2="16"
            y2="20"
            stroke={RW_SVG_STRING}
            strokeWidth="1.2"
          />
          <rect
            x="4"
            y="18"
            width="44"
            height="19"
            rx="3"
            fill={RW_SVG_TAG_BG}
            stroke={RW_SVG_TAG_STROKE}
            strokeWidth="1.2"
          />
          <circle cx="10" cy="27.5" r="2" fill={RW_SVG_TAG_STROKE} />
          <text
            x="28"
            y="31"
            textAnchor="middle"
            fontSize="9"
            fontWeight="700"
            fill={RW_SVG_TAG_INK}
            fontFamily={RW_SVG_FONT_SANS}
          >
            {priceLabel}
          </text>
        </g>
      )}

      <g filter={`url(#${filterId})`}>
        {isTee ? (
          <path
            d="M84 74 L156 74 L214 106 L194 156 L168 142 L172 302 L68 302 L72 142 L46 156 L26 106 Z"
            fill={item.tint}
            stroke={item.shade}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        ) : isOvershirt ? (
          <>
            <path
              d="M82 74 L158 74 L212 110 L204 306 L36 306 L28 110 Z"
              fill={item.tint}
              stroke={item.shade}
              strokeWidth="1.6"
            />
            {view === "front" && (
              <>
                <line
                  x1="120"
                  y1="86"
                  x2="120"
                  y2="306"
                  stroke={item.shade}
                  strokeWidth="2.2"
                />
                <rect
                  x="64"
                  y="156"
                  width="38"
                  height="44"
                  rx="3"
                  stroke={item.accent}
                  strokeOpacity="0.45"
                  strokeWidth="1.5"
                />
                <rect
                  x="138"
                  y="156"
                  width="38"
                  height="44"
                  rx="3"
                  stroke={item.accent}
                  strokeOpacity="0.45"
                  strokeWidth="1.5"
                />
              </>
            )}
          </>
        ) : (
          <>
            <path
              d="M78 76 L162 76 L216 114 L204 308 L36 308 L24 114 Z"
              fill={item.tint}
              stroke={item.shade}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <rect
              x="36"
              y="290"
              width="168"
              height="18"
              rx="4"
              fill={item.shade}
              fillOpacity="0.65"
            />
            <rect
              x="24"
              y="286"
              width="32"
              height="18"
              rx="4"
              fill={item.shade}
              fillOpacity="0.65"
            />
            <rect
              x="184"
              y="286"
              width="32"
              height="18"
              rx="4"
              fill={item.shade}
              fillOpacity="0.65"
            />
            {view === "front" && isHoodie && (
              <path
                d="M66 226 L174 226 L182 288 L58 288 Z"
                fill={item.shade}
                fillOpacity="0.32"
                stroke={item.shade}
                strokeOpacity="0.45"
              />
            )}
            {isHoodie && (
              <path
                d="M76 74 Q120 42 164 74 Q146 112 120 112 Q94 112 76 74 Z"
                fill={item.shade}
                fillOpacity="0.55"
              />
            )}
            {view === "front" && isHoodie && (
              <>
                <line
                  x1="106"
                  y1="102"
                  x2="104"
                  y2="152"
                  stroke={item.accent}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <line
                  x1="134"
                  y1="102"
                  x2="136"
                  y2="152"
                  stroke={item.accent}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </>
            )}
          </>
        )}

        <path
          d="M90 76 Q120 98 150 76"
          stroke={item.shade}
          strokeWidth="4.5"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M84 130 Q76 210 82 285"
          stroke={item.shade}
          strokeOpacity="0.28"
          strokeWidth="2"
          fill="none"
        />
        <path
          d="M156 130 Q164 210 158 285"
          stroke={item.shade}
          strokeOpacity="0.28"
          strokeWidth="2"
          fill="none"
        />

        {view === "front" && item.graphic === "weirdo" && (
          <g transform="translate(120, 178)" textAnchor="middle">
            <text
              y="0"
              fontSize="28"
              fontWeight="900"
              letterSpacing="1.5"
              fill={item.accent}
              fontFamily={RW_SVG_FONT_SANS}
            >
              WEIRDO
            </text>
            <text
              y="18"
              fontSize="9"
              fontWeight="700"
              letterSpacing="4.5"
              fill={item.accent}
              opacity="0.88"
              fontFamily={RW_SVG_FONT_SANS}
            >
              ORIGINAL
            </text>
            <path
              d="M66 78 L69 85 L76 88 L69 91 L66 98 L63 91 L56 88 L63 85 Z"
              fill={item.accent}
              opacity="0.85"
            />
          </g>
        )}

        {view === "front" && item.graphic === "reign" && (
          <g transform="translate(120, 166)" textAnchor="middle">
            <text
              y="0"
              fontSize="30"
              fontWeight="800"
              fontStyle="italic"
              fill={item.accent}
              fontFamily={RW_SVG_FONT_SERIF}
            >
              Reign
            </text>
            <path
              d="M0 -34 L3 -26 L11 -26 L5 -21 L7 -13 L0 -18 L-7 -13 L-5 -21 L-11 -26 L-3 -26 Z"
              fill={item.accent}
              opacity="0.9"
            />
          </g>
        )}

        {view === "front" && item.graphic === "atheist" && (
          <g
            transform={RW_SVG_TF_CENTER}
            textAnchor="middle"
            fill={item.accent}
            fontFamily={RW_SVG_FONT_SANS}
            fontWeight="800"
          >
            <text y="0" fontSize="11" letterSpacing="1.5">
              ARCHIVE
            </text>
            <text y="14" fontSize="11" letterSpacing="1.5">
              STUDIO
            </text>
            <text y="28" fontSize="13" letterSpacing="2">
              SERIES
            </text>
          </g>
        )}

        {view === "front" && item.graphic === "minimal" && (
          <g transform="translate(138, 148)">
            <rect
              x="0"
              y="0"
              width="28"
              height="3.5"
              rx="1.5"
              fill={item.accent}
              opacity="0.55"
            />
            <rect
              x="0"
              y="7"
              width="18"
              height="2.5"
              rx="1"
              fill={item.accent}
              opacity="0.35"
            />
          </g>
        )}

        {view === "back" && (
          <g
            transform={RW_SVG_TF_BACK}
            textAnchor="middle"
            fill={item.accent}
            opacity="0.72"
            fontFamily={RW_SVG_FONT_SANS}
          >
            <text y="0" fontSize="10" fontWeight="700" letterSpacing="4">
              BACK ARCHIVE
            </text>
            <line
              x1="-34"
              y1="12"
              x2="34"
              y2="12"
              stroke={item.accent}
              strokeWidth="1"
              opacity="0.4"
            />
            <text y="28" fontSize="8.5" letterSpacing="2.5">
              {item.gsm.toUpperCase()}
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}

interface RailStreetwearShowcaseProps {
  initialLocale?: RwLocale;
}

export default function RailStreetwearShowcase({
  initialLocale = "en",
}: RailStreetwearShowcaseProps) {
  const [lang, setLang] = useState<RwLocale>(initialLocale);
  const t = RW_COPY[lang];

  const wilayas = useMemo(() => rwGetWilayas(lang), [lang]);

  const [currency, setCurrency] = useState<RwCurrency>("USD");
  const [view, setView] = useState<RwView>("home");
  const [activeIndex, setActiveIndex] = useState(4);
  const [selectedGarmentId, setSelectedGarmentId] = useState("g-05");
  const [detailSide, setDetailSide] = useState<RwSide>("front");
  const [selectedSize, setSelectedSize] = useState("M");
  const [addBtnState, setAddBtnState] = useState<RwAddState>("idle");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [catalogCategory, setCatalogCategory] = useState<RwFilterKey>("all");

  const railRef = useRef<HTMLDivElement | null>(null);

  const [cart, setCart] = useState<RwCartItem[]>(() => rwLoadCart());
  useEffect(() => {
    rwSaveCart(cart);
  }, [cart]);

  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutMode, setCheckoutMode] = useState<RwCheckoutMode>("cod");
  const [deliveryType, setDeliveryType] = useState<RwDeliveryType>("domicile");
  const [wilayaCode, setWilayaCode] = useState("16");
  const [commune, setCommune] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [address, setAddress] = useState("");
  const [orderConfirmed, setOrderConfirmed] = useState<RwConfirmedOrder | null>(
    null,
  );

  const selectedWilaya = useMemo(
    () => wilayas.find((w) => w.code === wilayaCode) ?? wilayas[0],
    [wilayas, wilayaCode],
  );

  useEffect(() => {
    setCommune(selectedWilaya?.communes?.[0] ?? "");
  }, [selectedWilaya]);

  const activeRailGarment = RW_GARMENTS[activeIndex] ?? RW_GARMENTS[4];
  const detailGarment =
    RW_GARMENTS.find((g) => g.id === selectedGarmentId) ?? RW_GARMENTS[4];

  const scrollRail = (delta: number) => {
    const nextIdx =
      (activeIndex + delta + RW_GARMENTS.length) % RW_GARMENTS.length;
    setActiveIndex(nextIdx);
    if (railRef.current) {
      railRef.current.scrollBy({ left: delta * 220, behavior: "smooth" });
    }
  };

  const openProductDetail = (garment: RwGarment) => {
    setSelectedGarmentId(garment.id);
    setDetailSide("front");
    setSelectedSize("M");
    setAddBtnState("idle");
    setView("detail");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleAddToCart = (garment: RwGarment, size: string) => {
    setAddBtnState("adding");
    window.setTimeout(() => {
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.id === garment.id && i.size === size,
        );
        if (idx >= 0) {
          return prev.map((i, k) => (k === idx ? { ...i, qty: i.qty + 1 } : i));
        }
        return [...prev, { ...garment, size, qty: 1 }];
      });
      setAddBtnState("added");
    }, 300);
  };

  const updateQty = (id: string, size: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.id === id && i.size === size ? { ...i, qty: i.qty + delta } : i,
        )
        .filter((i) => i.qty > 0),
    );
  };

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const subtotalUSD = cart.reduce((s, i) => s + i.priceUSD * i.qty, 0);
  const subtotalDZD = Math.round(subtotalUSD * RW_USD_TO_DZD);
  const deliveryFeeDZD =
    cart.length === 0
      ? 0
      : deliveryType === "domicile"
        ? RW_DOMICILE_FEE_DZD
        : RW_STOPDESK_FEE_DZD;
  const totalDZD = subtotalDZD + deliveryFeeDZD;

  const filteredCatalog = useMemo(() => {
    return RW_GARMENTS.filter((g) => {
      const catMatch =
        catalogCategory === "all" || g.categoryKey === catalogCategory;
      const q = searchQuery.trim().toLowerCase();
      const qMatch =
        !q ||
        g.name.toLowerCase().includes(q) ||
        g.categoryLabel.toLowerCase().includes(q) ||
        g.gsm.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [catalogCategory, searchQuery]);

  const handleCheckoutSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPhoneError("");
    if (checkoutMode === "cod" && !rwIsValidDzPhone(phone)) {
      setPhoneError(t.invalidPhoneErr);
      return;
    }
    const modeLabel = deliveryType === "domicile" ? t.domicile : t.stopDesk;
    setOrderConfirmed({
      ref: rwOrderRef(),
      name: fullName.trim(),
      phone: phone.trim(),
      mode: checkoutMode === "cod" ? t.codMode : t.cardMode,
      destination:
        checkoutMode === "cod"
          ? rwFormatDestination(
              rwWilayaLabel(selectedWilaya, t.dir),
              commune,
              modeLabel,
            )
          : address.trim(),
      total:
        checkoutMode === "cod"
          ? rwFormatDzd(totalDZD)
          : rwFormatMoney(subtotalUSD, currency),
    });
  };

  return (
    <div
      dir={t.dir}
      data-theme-binding="theme-01"
      className="rw-shell min-h-screen py-4 sm:py-8 px-3 sm:px-6 lg:px-10 overflow-x-hidden"
    >
      <div className="rw-container max-w-[1360px] mx-auto rounded-2xl overflow-hidden">
        <header className="rw-header sticky top-0 z-30 backdrop-blur px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setView("home")}
            aria-label={t.navHome}
            className="flex items-center shrink-0 min-h-[44px] hover:opacity-75 transition-opacity"
          >
            <svg viewBox="0 0 64 24" className="w-12 h-5 rw-logo-fill">
              <path d={RW_LOGO_PATH} />
            </svg>
          </button>

          <nav className="hidden md:flex items-center gap-8">
            <button
              type="button"
              onClick={() => setView("home")}
              className={rwNavClass(view === "home")}
            >
              {t.navHome}
            </button>
            <button
              type="button"
              onClick={() => setView("catalog")}
              className={rwNavClass(view === "catalog")}
            >
              {t.navCatalog}
            </button>
            <button
              type="button"
              onClick={() => setView("contact")}
              className={rwNavClass(view === "contact")}
            >
              {t.navContact}
            </button>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {searchOpen ? (
              <div className="rw-search-pill flex items-center h-9 px-3 rounded-full">
                <Search className="w-3.5 h-3.5 shrink-0 me-2" />
                <input
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (view !== "catalog") setView("catalog");
                  }}
                  placeholder={t.searchPlaceholder}
                  className="bg-transparent text-xs outline-none w-24 sm:w-36"
                />
                <button
                  type="button"
                  aria-label={t.closeAria}
                  onClick={() => {
                    setSearchQuery("");
                    setSearchOpen(false);
                  }}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="rw-search-pill hidden sm:flex items-center gap-2 h-9 px-4 rounded-full text-xs transition-colors"
              >
                <Search className="w-3.5 h-3.5" />
                <span>{t.searchPlaceholder}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setCurrency((c) => (c === "USD" ? "DZD" : "USD"))}
              className="rw-chip h-9 px-2.5 rounded-full text-[11px] font-bold tabular-nums"
              dir="ltr"
            >
              {currency}
            </button>

            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as RwLocale)}
              aria-label={t.langAria}
              className="rw-chip h-9 px-2 rounded-full text-[11px] font-bold outline-none cursor-pointer"
            >
              <option value="en">EN</option>
              <option value="fr">FR</option>
              <option value="ar">AR</option>
            </select>

            <button
              type="button"
              onClick={() => setView("contact")}
              aria-label={t.accountAria}
              className="rw-icon-btn w-10 h-10 rounded-full flex items-center justify-center"
            >
              <User className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label={t.bagAria}
              className="rw-icon-btn relative w-10 h-10 rounded-full flex items-center justify-center"
            >
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="rw-badge-count absolute top-1 end-1 min-w-[16px] h-[16px] px-1 rounded-full text-[9px] font-bold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {view === "home" && (
          <section className="py-10 sm:py-14">
            <p className="rw-eyebrow text-center text-[10px] sm:text-[11px] font-semibold tracking-[0.22em] uppercase mb-8 px-4">
              {t.eyebrow}
            </p>

            <div className="relative">
              <div className="rw-rail-rod absolute top-[22px] left-0 right-0 h-[6px] z-10 pointer-events-none" />
              <button
                type="button"
                onClick={() => scrollRail(-1)}
                aria-label={t.prevAria}
                className="rw-rail-arrow absolute left-1 sm:left-3 top-[6px] z-20 w-9 h-9 rounded-sm flex items-center justify-center shadow transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollRail(1)}
                aria-label={t.nextAria}
                className="rw-rail-arrow absolute right-1 sm:right-3 top-[6px] z-20 w-9 h-9 rounded-sm flex items-center justify-center shadow transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <div
                ref={railRef}
                className="rw-scrollbar-none flex items-start justify-start lg:justify-center gap-1 sm:gap-2 overflow-x-auto px-10 pb-6"
              >
                {RW_GARMENTS.map((garment, idx) => {
                  const isCentered = idx === activeIndex;
                  return (
                    <button
                      type="button"
                      key={garment.id}
                      onClick={() => {
                        if (isCentered) {
                          openProductDetail(garment);
                        } else {
                          setActiveIndex(idx);
                        }
                      }}
                      className={rwGarmentFrameClass(isCentered)}
                    >
                      <HangingGarmentSVG
                        item={garment}
                        view="front"
                        showTag={true}
                        currency={currency}
                        className="w-full h-[270px] sm:h-[300px]"
                      />
                      {isCentered && (
                        <span className="block text-[9px] font-bold uppercase tracking-[0.18em] -mt-2">
                          {t.inspect}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 text-center space-y-4 px-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                  {activeRailGarment.categoryLabel}
                </h1>
                <p
                  dir="ltr"
                  className="rw-muted text-xs mt-1 tabular-nums"
                >
                  {rwMetaLine(
                    rwFormatMoney(activeRailGarment.priceUSD, currency),
                    activeRailGarment.gsm,
                  )}
                </p>
              </div>

              <button
                type="button"
                onClick={() => openProductDetail(activeRailGarment)}
                className="rw-cta-pill min-h-[44px] px-6 rounded-full text-xs font-semibold transition-all shadow-sm"
              >
                {t.shopCollection}
              </button>

              <p className="rw-tagline text-xs sm:text-sm pt-4 font-medium">
                {t.tagline}
              </p>
            </div>
          </section>
        )}

        {view === "detail" && (
          <section className="rw-detail-wrap">
            <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
              <div className="rw-detail-stage lg:col-span-7 flex items-center justify-center p-8 sm:p-14 border-b lg:border-b-0 lg:border-e relative">
                <button
                  type="button"
                  onClick={() => setView("home")}
                  aria-label={t.closeAria}
                  className="rw-chip absolute top-5 end-5 w-11 h-11 rounded-full flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="w-[290px] sm:w-[370px] transition-transform duration-500 hover:scale-[1.03]">
                  <HangingGarmentSVG
                    item={detailGarment}
                    view={detailSide}
                    showTag={false}
                    currency={currency}
                    className="w-full h-[420px] sm:h-[490px]"
                  />
                </div>
              </div>

              <div className="lg:col-span-5 p-7 sm:p-12 flex flex-col justify-between">
                <div className="space-y-6">
                  <div>
                    <p className="rw-muted text-[10px] font-bold uppercase tracking-[0.18em]">
                      {rwCategorySub(
                        detailGarment.categoryLabel,
                        detailGarment.gsm,
                      )}
                    </p>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
                      {detailGarment.name}
                    </h1>
                    <p
                      dir="ltr"
                      className="text-base font-semibold mt-1.5 tabular-nums inline-block"
                    >
                      {rwFormatMoney(detailGarment.priceUSD, currency)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDetailSide("front")}
                      className={`${rwPillClass(detailSide === "front")} min-h-[44px] px-4 rounded-md text-xs font-semibold transition-colors`}
                    >
                      {t.front}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDetailSide("back")}
                      className={`${rwPillClass(detailSide === "back")} min-h-[44px] px-4 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5`}
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{t.back}</span>
                    </button>
                  </div>

                  <div>
                    <p className="rw-muted text-[10px] font-bold uppercase tracking-[0.16em] mb-2.5">
                      {t.size}
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {detailGarment.sizes.map((sz) => (
                        <button
                          type="button"
                          key={sz}
                          onClick={() => {
                            setSelectedSize(sz);
                            setAddBtnState("idle");
                          }}
                          className={`${rwPillClass(selectedSize === sz)} w-11 h-11 rounded-full text-xs font-bold tabular-nums transition-all`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleAddToCart(detailGarment, selectedSize)
                      }
                      className="rw-btn-primary w-full h-12 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                    >
                      {addBtnState === "adding" && <span>{t.adding}</span>}
                      {addBtnState === "added" && (
                        <>
                          <Check className="w-4 h-4" />
                          <span>{t.addedToCart}</span>
                        </>
                      )}
                      {addBtnState === "idle" && <span>{t.addToCart}</span>}
                    </button>

                    {addBtnState === "added" && (
                      <button
                        type="button"
                        onClick={() => setBagOpen(true)}
                        className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-semibold underline underline-offset-4"
                      >
                        <span>{t.viewCart}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="rw-border pt-8 mt-8 border-t flex items-center justify-between text-xs">
                  <span className="font-semibold">{detailGarment.name}</span>
                  <button
                    type="button"
                    onClick={() => setView("home")}
                    className="rw-muted-dark font-medium underline underline-offset-4"
                  >
                    {t.viewInShop}
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {view === "catalog" && (
          <section className="p-6 sm:p-10 space-y-8">
            <div className="rw-border flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b pb-5">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  {t.catalogTitle}
                </h1>
                <p className="rw-muted text-xs sm:text-sm mt-1">
                  {t.catalogSubtitle}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {RW_CATEGORIES.map((cat) => (
                  <button
                    type="button"
                    key={cat}
                    onClick={() => setCatalogCategory(cat)}
                    className={`${rwPillClass(catalogCategory === cat)} min-h-[44px] px-4 rounded-full text-xs font-semibold capitalize transition-colors`}
                  >
                    {cat === "all" ? t.allCategories : cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {filteredCatalog.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => openProductDetail(item)}
                  className="rw-card text-start rounded-xl p-3 sm:p-4 cursor-pointer transition-colors group"
                >
                  <div className="rw-surface h-48 sm:h-56 rounded-lg flex items-center justify-center overflow-hidden">
                    <HangingGarmentSVG
                      item={item}
                      view="front"
                      showTag={false}
                      currency={currency}
                      className="w-36 sm:w-40 h-44 sm:h-52 group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{item.name}</p>
                      <p className="rw-muted text-[10px] truncate">{item.gsm}</p>
                    </div>
                    <span
                      dir="ltr"
                      className="text-xs font-semibold tabular-nums shrink-0"
                    >
                      {rwFormatMoney(item.priceUSD, currency)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {view === "contact" && (
          <section className="p-8 sm:p-14 max-w-3xl mx-auto space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {t.contactTitle}
              </h1>
              <p className="rw-muted text-sm mt-1">{t.contactSubtitle}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rw-card rounded-xl p-5 space-y-2">
                <Mail className="w-4 h-4" />
                <p className="text-xs font-bold">{t.emailLabel}</p>
                <p dir="ltr" className="rw-muted text-xs">
                  {RW_CONTACT_EMAIL}
                </p>
              </div>
              <div className="rw-card rounded-xl p-5 space-y-2">
                <Phone className="w-4 h-4" />
                <p className="text-xs font-bold">{t.orderDeskLabel}</p>
                <p dir="ltr" className="rw-muted text-xs tabular-nums">
                  {RW_CONTACT_PHONE}
                </p>
              </div>
            </div>
          </section>
        )}
      </div>

      {bagOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            onClick={() => setBagOpen(false)}
            className="rw-overlay-45 absolute inset-0"
          />
          <aside className="rw-detail-wrap relative w-full max-w-md h-full flex flex-col shadow-2xl">
            <div className="rw-border p-5 border-b flex items-center justify-between">
              <h3 className="font-bold text-sm">
                {rwBagTitle(t.bag, cartCount)}
              </h3>
              <button
                type="button"
                aria-label={t.closeAria}
                onClick={() => setBagOpen(false)}
                className="w-11 h-11 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <p className="rw-muted text-xs text-center py-16">
                  {t.emptyBag}
                </p>
              ) : (
                cart.map((item) => (
                  <div
                    key={`${item.id}-${item.size}`}
                    className="rw-border flex gap-3.5 pb-4 border-b"
                  >
                    <div className="rw-surface w-16 h-20 rounded-lg flex items-center justify-center shrink-0">
                      <HangingGarmentSVG
                        item={item}
                        view="front"
                        showTag={false}
                        className="w-12 h-16"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold truncate">{item.name}</p>
                      <p className="rw-muted text-[11px] tabular-nums">
                        {t.size}: {item.size}
                      </p>
                      <div className="flex items-center justify-between mt-2.5">
                        <div className="rw-border flex items-center border rounded-full overflow-hidden">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, item.size, -1)}
                            className="rw-icon-btn w-9 h-9 flex items-center justify-center"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, item.size, 1)}
                            className="rw-icon-btn w-9 h-9 flex items-center justify-center"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            dir="ltr"
                            className="text-xs font-bold tabular-nums"
                          >
                            {rwFormatMoney(item.priceUSD * item.qty, currency)}
                          </span>
                          <button
                            type="button"
                            aria-label={t.closeAria}
                            onClick={() =>
                              updateQty(item.id, item.size, -item.qty)
                            }
                            className="rw-muted hover:opacity-75 p-2"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="rw-border p-5 border-t space-y-3">
                <div className="flex justify-between text-xs font-bold">
                  <span>{t.subtotal}</span>
                  <span dir="ltr" className="tabular-nums">
                    {rwFormatMoney(subtotalUSD, currency)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setBagOpen(false);
                    setOrderConfirmed(null);
                    setPhoneError("");
                    setCheckoutOpen(true);
                  }}
                  className="rw-btn-primary w-full h-11 rounded-full text-xs font-semibold"
                >
                  {t.checkout}
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {checkoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setCheckoutOpen(false)}
            className="rw-overlay-55 absolute inset-0 backdrop-blur-sm"
          />
          <div className="rw-card relative rounded-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto p-6 shadow-2xl">
            {orderConfirmed ? (
              <div className="text-center py-6 space-y-4">
                <CheckCircle2 className="w-12 h-12 mx-auto" />
                <h3 className="text-xl font-bold">{t.orderConfirmedTitle}</h3>
                <p
                  dir="ltr"
                  className="rw-muted text-xs tabular-nums"
                >
                  {t.referenceLabel}: {orderConfirmed.ref}
                </p>
                <div className="rw-surface rounded-xl p-4 text-xs text-start space-y-1.5">
                  <p>
                    {t.customerLabel}: <strong>{orderConfirmed.name}</strong>
                  </p>
                  <p>
                    {t.phoneLabel}:{" "}
                    <strong dir="ltr" className="tabular-nums">
                      {orderConfirmed.phone}
                    </strong>
                  </p>
                  <p>
                    {t.destinationLabel}:{" "}
                    <strong>{orderConfirmed.destination}</strong>
                  </p>
                  <p className="rw-border pt-2 border-t font-bold flex justify-between text-sm">
                    <span>{t.total}</span>
                    <span dir="ltr" className="tabular-nums">
                      {orderConfirmed.total}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCart([]);
                    setCheckoutOpen(false);
                  }}
                  className="rw-btn-primary h-11 px-8 rounded-full text-xs font-semibold"
                >
                  {t.doneLabel}
                </button>
              </div>
            ) : (
              <form onSubmit={handleCheckoutSubmit} className="space-y-4 text-xs">
                <div className="rw-border flex items-center justify-between border-b pb-3">
                  <h3 className="text-base font-bold">{t.checkout}</h3>
                  <button
                    type="button"
                    aria-label={t.closeAria}
                    onClick={() => setCheckoutOpen(false)}
                    className="w-10 h-10 flex items-center justify-center"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCheckoutMode("cod")}
                    className={`${rwModeClass(checkoutMode === "cod")} min-h-[44px] p-2.5 rounded-lg border font-semibold flex items-center justify-center gap-1.5`}
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>{t.codMode}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCheckoutMode("card")}
                    className={`${rwModeClass(checkoutMode === "card")} min-h-[44px] p-2.5 rounded-lg border font-semibold flex items-center justify-center gap-1.5`}
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>{t.cardMode}</span>
                  </button>
                </div>

                <div>
                  <label className="font-semibold block mb-1">
                    {t.fullNameLabel}
                  </label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t.fullNamePlaceholder}
                    className="rw-input w-full min-h-[44px] px-3 rounded-lg outline-none"
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">
                    {t.phoneLabel}
                  </label>
                  <input
                    required
                    dir="ltr"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (phoneError) setPhoneError("");
                    }}
                    placeholder={
                      checkoutMode === "cod"
                        ? t.phonePlaceholderCod
                        : t.phonePlaceholderCard
                    }
                    className="rw-input w-full min-h-[44px] px-3 rounded-lg outline-none tabular-nums"
                  />
                  {phoneError && (
                    <p className="rw-danger text-[11px] mt-1">{phoneError}</p>
                  )}
                </div>

                {checkoutMode === "cod" ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="font-semibold mb-1 flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          <span>{t.wilayaLabel}</span>
                        </label>
                        <select
                          value={wilayaCode}
                          onChange={(e) => setWilayaCode(e.target.value)}
                          className="rw-input w-full min-h-[44px] px-2.5 rounded-lg outline-none"
                        >
                          {wilayas.map((w) => (
                            <option key={w.code} value={w.code}>
                              {rwWilayaLabel(w, t.dir)}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="font-semibold block mb-1">
                          {t.communeLabel}
                        </label>
                        <select
                          value={commune}
                          onChange={(e) => setCommune(e.target.value)}
                          className="rw-input w-full min-h-[44px] px-2.5 rounded-lg outline-none"
                        >
                          {(selectedWilaya?.communes ?? []).map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setDeliveryType("domicile")}
                        className={`${rwModeClass(deliveryType === "domicile")} min-h-[48px] p-3 rounded-lg border text-start`}
                      >
                        <p className="font-bold">{t.domicile}</p>
                        <p
                          dir="ltr"
                          className="rw-muted text-[11px] tabular-nums"
                        >
                          {rwFormatDzd(RW_DOMICILE_FEE_DZD)}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeliveryType("stopdesk")}
                        className={`${rwModeClass(deliveryType === "stopdesk")} min-h-[48px] p-3 rounded-lg border text-start`}
                      >
                        <p className="font-bold">{t.stopDesk}</p>
                        <p
                          dir="ltr"
                          className="rw-muted text-[11px] tabular-nums"
                        >
                          {rwFormatDzd(RW_STOPDESK_FEE_DZD)}
                        </p>
                      </button>
                    </div>
                  </>
                ) : (
                  <div>
                    <label className="font-semibold block mb-1">
                      {t.shippingAddressLabel}
                    </label>
                    <input
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder={t.shippingAddressPlaceholder}
                      className="rw-input w-full min-h-[44px] px-3 rounded-lg outline-none"
                    />
                  </div>
                )}

                <div className="rw-surface rounded-xl p-4 space-y-1.5 tabular-nums">
                  <div className="flex justify-between">
                    <span>{t.subtotal}</span>
                    <span dir="ltr">
                      {checkoutMode === "cod"
                        ? rwFormatDzd(subtotalDZD)
                        : rwFormatMoney(subtotalUSD, currency)}
                    </span>
                  </div>
                  {checkoutMode === "cod" && (
                    <>
                      <div className="flex justify-between">
                        <span>
                          {rwDeliveryRowLabel(
                            t.delivery,
                            deliveryType === "domicile"
                              ? t.domicile
                              : t.stopDesk,
                          )}
                        </span>
                        <span dir="ltr">{rwFormatDzd(deliveryFeeDZD)}</span>
                      </div>
                      <p className="rw-muted text-[11px]">{t.singleFeeNote}</p>
                    </>
                  )}
                  <div className="rw-border flex justify-between font-bold text-sm pt-2 border-t">
                    <span>{t.total}</span>
                    <span dir="ltr">
                      {checkoutMode === "cod"
                        ? rwFormatDzd(totalDZD)
                        : rwFormatMoney(subtotalUSD, currency)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="rw-btn-primary w-full min-h-[44px] rounded-full font-semibold"
                >
                  {checkoutMode === "cod" ? t.confirmCod : t.payCard}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
