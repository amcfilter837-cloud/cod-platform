import React, { useEffect, useMemo, useState } from "react";
import ProductActionButtons from "@/theme/components/checkout/ProductActionButtons";
import { triggerPartixQuickOrder } from "@/theme/components/checkout/PartixCheckoutProvider";
import {
  Award,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  Globe,
  Headphones,
  Heart,
  MapPin,
  Minus,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Truck,
  Wrench,
  X,
} from "lucide-react";
import {
  WS_ALGERIA_WILAYAS,
  WS_BRANDS,
  WS_DEFAULT_WILAYA_INDEX,
  WS_DOMICILE_FEE_DA,
  WS_FREE_SHIPPING_DA,
  WS_I18N,
  WS_MESH_LINES,
  WS_PRODUCTS,
  WS_RECT_TICKS,
  WS_STOPDESK_FEE_DA,
  WS_SVG_BLACK_HEX,
  WS_SVG_FONT,
  WS_SVG_INDEX_DARK,
  WS_SVG_INDEX_LIGHT,
  WS_SVG_SHADOW_HEX,
  WS_SVG_STITCH_HEX,
  WS_SVG_SUBDIAL_DARK,
  WS_SVG_SUBDIAL_LIGHT,
  WS_SVG_WHITE_HEX,
  wsAlignClass,
  wsBadgeEndClass,
  wsBadgeStartClass,
  wsBrandRef,
  wsDarkPillClass,
  wsDeliveryBtnClass,
  wsDeliverySummary,
  wsFormatDA,
  wsGenerateOrderRef,
  wsGoldPillClass,
  wsHeartClass,
  wsIsLightDial,
  wsIsValidDzPhone,
  wsJoinToast,
  wsLoadCart,
  wsLoadWishlist,
  wsNavActiveClass,
  wsPhoneInputClass,
  wsPriceTextClass,
  wsProgressStyle,
  wsPromoLabelClass,
  wsPromoNavClass,
  wsSaveCart,
  wsSaveWishlist,
  wsSearchClearPosClass,
  wsSearchIconPosClass,
  wsWatchAria,
  type WsCartEntry,
  type WsDeliveryType,
  type WsGenderFilter,
  type WsLang,
  type WsOrderConfirmation,
  type WsSortBy,
  type WsWatch,
} from "@/theme/showcases/watch-store-16-data";

interface WatchSVGProps {
  watch: WsWatch;
  className?: string;
}

function WatchSVG({ watch, className = "w-full h-full" }: WatchSVGProps) {
  const {
    shape,
    isChrono,
    hasCrystal,
    strapType,
    dialColorHex,
    caseColorHex,
    bezelColorHex,
    strapColorHex,
    accentColorHex,
    handColorHex,
    brandCode,
  } = watch;

  const isLightDial = wsIsLightDial(dialColorHex);
  const indexColor = isLightDial ? WS_SVG_INDEX_DARK : WS_SVG_INDEX_LIGHT;
  const subdialStroke = isLightDial ? WS_SVG_SUBDIAL_DARK : WS_SVG_SUBDIAL_LIGHT;
  const dialGradId = `ws-dial-${watch.id}`;
  const metalGradId = `ws-metal-${watch.id}`;

  return (
    <svg
      viewBox="0 0 220 260"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={wsWatchAria(watch.brand, watch.ref)}
    >
      <defs>
        <radialGradient id={dialGradId} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor={WS_SVG_WHITE_HEX} stopOpacity={isLightDial ? "0.6" : "0.18"} />
          <stop offset="100%" stopColor={WS_SVG_BLACK_HEX} stopOpacity="0.16" />
        </radialGradient>
        <linearGradient id={metalGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={WS_SVG_WHITE_HEX} stopOpacity="0.45" />
          <stop offset="50%" stopColor={WS_SVG_BLACK_HEX} stopOpacity="0.05" />
          <stop offset="100%" stopColor={WS_SVG_BLACK_HEX} stopOpacity="0.28" />
        </linearGradient>
      </defs>

      <ellipse cx="110" cy="242" rx="48" ry="8" fill={WS_SVG_SHADOW_HEX} fillOpacity="0.08" />

      {strapType === "steel" && (
        <g>
          <rect x="80" y="14" width="60" height="58" rx="4" fill={strapColorHex} />
          <rect x="80" y="14" width="60" height="58" rx="4" fill={`url(#${metalGradId})`} />
          <line x1="80" y1="30" x2="140" y2="30" stroke={WS_SVG_BLACK_HEX} strokeOpacity="0.16" strokeWidth="1.2" />
          <line x1="80" y1="48" x2="140" y2="48" stroke={WS_SVG_BLACK_HEX} strokeOpacity="0.16" strokeWidth="1.2" />
          <line x1="98" y1="14" x2="98" y2="72" stroke={WS_SVG_BLACK_HEX} strokeOpacity="0.12" strokeWidth="1.2" />
          <line x1="122" y1="14" x2="122" y2="72" stroke={WS_SVG_BLACK_HEX} strokeOpacity="0.12" strokeWidth="1.2" />

          <rect x="80" y="182" width="60" height="56" rx="4" fill={strapColorHex} />
          <rect x="80" y="182" width="60" height="56" rx="4" fill={`url(#${metalGradId})`} />
          <line x1="80" y1="200" x2="140" y2="200" stroke={WS_SVG_BLACK_HEX} strokeOpacity="0.16" strokeWidth="1.2" />
          <line x1="80" y1="218" x2="140" y2="218" stroke={WS_SVG_BLACK_HEX} strokeOpacity="0.16" strokeWidth="1.2" />
          <line x1="98" y1="182" x2="98" y2="238" stroke={WS_SVG_BLACK_HEX} strokeOpacity="0.12" strokeWidth="1.2" />
          <line x1="122" y1="182" x2="122" y2="238" stroke={WS_SVG_BLACK_HEX} strokeOpacity="0.12" strokeWidth="1.2" />
        </g>
      )}

      {strapType === "mesh" && (
        <g>
          <rect x="82" y="14" width="56" height="58" rx="4" fill={strapColorHex} />
          <rect x="82" y="182" width="56" height="56" rx="4" fill={strapColorHex} />
          {WS_MESH_LINES.map((y) => (
            <line
              key={y}
              x1="82"
              y1={y}
              x2="138"
              y2={y}
              stroke={WS_SVG_BLACK_HEX}
              strokeOpacity="0.18"
              strokeWidth="1"
              strokeDasharray="3 2"
            />
          ))}
        </g>
      )}

      {(strapType === "leather" || strapType === "silicone") && (
        <g>
          <rect x="82" y="14" width="56" height="60" rx="5" fill={strapColorHex} />
          <rect x="82" y="180" width="56" height="58" rx="5" fill={strapColorHex} />
          {strapType === "leather" && (
            <>
              <line x1="88" y1="20" x2="88" y2="66" stroke={WS_SVG_STITCH_HEX} strokeOpacity="0.45" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="132" y1="20" x2="132" y2="66" stroke={WS_SVG_STITCH_HEX} strokeOpacity="0.45" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="88" y1="186" x2="88" y2="232" stroke={WS_SVG_STITCH_HEX} strokeOpacity="0.45" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="132" y1="186" x2="132" y2="232" stroke={WS_SVG_STITCH_HEX} strokeOpacity="0.45" strokeWidth="1" strokeDasharray="3 3" />
            </>
          )}
          {strapType === "silicone" && (
            <>
              <rect x="92" y="28" width="36" height="6" rx="2" fill={WS_SVG_BLACK_HEX} fillOpacity="0.28" />
              <rect x="92" y="42" width="36" height="6" rx="2" fill={WS_SVG_BLACK_HEX} fillOpacity="0.28" />
              <rect x="92" y="198" width="36" height="6" rx="2" fill={WS_SVG_BLACK_HEX} fillOpacity="0.28" />
              <rect x="92" y="212" width="36" height="6" rx="2" fill={WS_SVG_BLACK_HEX} fillOpacity="0.28" />
            </>
          )}
        </g>
      )}

      <path d="M74 62 L84 62 L88 82 L72 82 Z" fill={caseColorHex} />
      <path d="M136 62 L146 62 L148 82 L132 82 Z" fill={caseColorHex} />
      <path d="M72 174 L88 174 L84 194 L74 194 Z" fill={caseColorHex} />
      <path d="M132 174 L148 174 L146 194 L136 194 Z" fill={caseColorHex} />

      <rect x="169" y="121" width="9" height="14" rx="2.5" fill={caseColorHex} stroke={WS_SVG_BLACK_HEX} strokeOpacity="0.2" />
      {isChrono && (
        <>
          <rect x="164" y="96" width="8" height="10" rx="2" transform="rotate(-24 164 96)" fill={caseColorHex} />
          <rect x="167" y="148" width="8" height="10" rx="2" transform="rotate(24 167 148)" fill={caseColorHex} />
        </>
      )}

      {shape === "round" ? (
        <g>
          <circle cx="110" cy="128" r="64" fill={caseColorHex} />
          <circle cx="110" cy="128" r="64" fill={`url(#${metalGradId})`} />
          <circle cx="110" cy="128" r="59" fill={bezelColorHex} stroke={WS_SVG_BLACK_HEX} strokeOpacity="0.18" strokeWidth="1" />
          {hasCrystal &&
            Array.from({ length: 24 }).map((_, i) => {
              const angle = (i * 15 * Math.PI) / 180;
              const cx = 110 + 55 * Math.cos(angle);
              const cy = 128 + 55 * Math.sin(angle);
              return <circle key={i} cx={cx} cy={cy} r="2.1" fill={WS_SVG_WHITE_HEX} fillOpacity="0.92" />;
            })}
          <circle cx="110" cy="128" r="50" fill={dialColorHex} />
          <circle cx="110" cy="128" r="50" fill={`url(#${dialGradId})`} />

          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 30 * Math.PI) / 180;
            const r1 = i % 3 === 0 ? 40 : 42;
            const r2 = 46;
            const x1 = 110 + r1 * Math.sin(angle);
            const y1 = 128 - r1 * Math.cos(angle);
            const x2 = 110 + r2 * Math.sin(angle);
            const y2 = 128 - r2 * Math.cos(angle);
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={i % 3 === 0 ? accentColorHex : indexColor}
                strokeWidth={i % 3 === 0 ? "2.6" : "1.4"}
                strokeLinecap="round"
              />
            );
          })}

          {isChrono && (
            <g>
              <circle cx="91" cy="128" r="11" fill="none" stroke={subdialStroke} strokeWidth="1" />
              <line x1="91" y1="128" x2="91" y2="120" stroke={accentColorHex} strokeWidth="1.2" strokeLinecap="round" />

              <circle cx="129" cy="128" r="11" fill="none" stroke={subdialStroke} strokeWidth="1" />
              <line x1="129" y1="128" x2="135" y2="124" stroke={accentColorHex} strokeWidth="1.2" strokeLinecap="round" />

              <circle cx="110" cy="150" r="11" fill="none" stroke={subdialStroke} strokeWidth="1" />
              <line x1="110" y1="150" x2="110" y2="142" stroke={accentColorHex} strokeWidth="1.2" strokeLinecap="round" />
            </g>
          )}

          <text
            x="110"
            y="108"
            textAnchor="middle"
            fill={indexColor}
            fontSize="6.5"
            fontWeight="700"
            letterSpacing="1.4"
            fontFamily={WS_SVG_FONT}
          >
            {brandCode}
          </text>

          <line x1="110" y1="128" x2="87" y2="111" stroke={handColorHex} strokeWidth="3.2" strokeLinecap="round" />
          <line x1="110" y1="128" x2="137" y2="107" stroke={handColorHex} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="110" y1="138" x2="110" y2="86" stroke={accentColorHex} strokeWidth="1.1" strokeLinecap="round" />
          <circle cx="110" cy="128" r="3.4" fill={accentColorHex} stroke={handColorHex} strokeWidth="1" />
        </g>
      ) : (
        <g>
          <rect x="66" y="72" width="88" height="112" rx="12" fill={caseColorHex} />
          <rect x="66" y="72" width="88" height="112" rx="12" fill={`url(#${metalGradId})`} />
          <rect x="74" y="80" width="72" height="96" rx="8" fill={dialColorHex} stroke={bezelColorHex} strokeWidth="2" />

          {WS_RECT_TICKS.map(([x1, y1, x2, y2], idx) => (
            <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} stroke={accentColorHex} strokeWidth="2.2" />
          ))}

          <text
            x="110"
            y="108"
            textAnchor="middle"
            fill={indexColor}
            fontSize="6.8"
            fontWeight="700"
            letterSpacing="1.6"
            fontFamily={WS_SVG_FONT}
          >
            {brandCode}
          </text>

          <line x1="110" y1="128" x2="92" y2="112" stroke={handColorHex} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="110" y1="128" x2="132" y2="108" stroke={handColorHex} strokeWidth="2" strokeLinecap="round" />
          <circle cx="110" cy="128" r="2.8" fill={accentColorHex} />
        </g>
      )}
    </svg>
  );
}

interface WatchStore16ShowcaseProps {
  initialLang?: WsLang;
}

export default function WatchStore16Showcase({
  initialLang = "ar",
}: WatchStore16ShowcaseProps) {
  const [lang, setLang] = useState<WsLang>(initialLang);
  const t = WS_I18N[lang];
  const isRTL = lang === "ar";

  const [selectedGender, setSelectedGender] = useState<WsGenderFilter>("all");
  const [selectedBrand, setSelectedBrand] = useState("all");
  const [promoOnly, setPromoOnly] = useState(false);
  const [sortBy, setSortBy] = useState<WsSortBy>("popular");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [quickViewWatch, setQuickViewWatch] = useState<WsWatch | null>(null);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toast, setToast] = useState("");

  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cart, setCart] = useState<WsCartEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [wilaya, setWilaya] = useState(WS_ALGERIA_WILAYAS[WS_DEFAULT_WILAYA_INDEX]);
  const [deliveryType, setDeliveryType] = useState<WsDeliveryType>("domicile");
  const [address, setAddress] = useState("");
  const [orderConfirmed, setOrderConfirmed] = useState<WsOrderConfirmation | null>(null);

  useEffect(() => {
    setWishlist(wsLoadWishlist());
    setCart(wsLoadCart());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    wsSaveWishlist(wishlist);
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    wsSaveCart(cart);
  }, [cart, hydrated]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = WS_PRODUCTS.filter((p) => {
      const matchGender = selectedGender === "all" || p.gender === selectedGender;
      const matchBrand = selectedBrand === "all" || p.brand === selectedBrand;
      const matchPromo = !promoOnly || Boolean(p.originalPriceDA);
      const matchSearch =
        !q ||
        p.brand.toLowerCase().includes(q) ||
        p.ref.toLowerCase().includes(q) ||
        p.titleAr.toLowerCase().includes(q) ||
        p.titleFr.toLowerCase().includes(q);
      return matchGender && matchBrand && matchPromo && matchSearch;
    });

    if (sortBy === "low-high") {
      return [...list].sort((a, b) => a.priceDA - b.priceDA);
    }
    if (sortBy === "high-low") {
      return [...list].sort((a, b) => b.priceDA - a.priceDA);
    }
    return [...list].sort((a, b) => Number(b.bestSeller) - Number(a.bestSeller));
  }, [selectedGender, selectedBrand, promoOnly, searchQuery, sortBy]);

  const toggleWishlist = (id: string) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const addToCart = (watch: WsWatch, openDrawer = false) => {
    setCart((prev) => {
      const exists = prev.find((i) => i.id === watch.id);
      if (exists) {
        return prev.map((i) =>
          i.id === watch.id ? { ...i, qty: i.qty + 1 } : i,
        );
      }
      return [...prev, { id: watch.id, qty: 1 }];
    });
    setToast(wsJoinToast(t.addedToast, watch.brand, watch.ref));
    if (openDrawer) setBagOpen(true);
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0),
    );
  };

  const cartItemsDetailed = useMemo(
    () =>
      cart
        .map((item) => {
          const watch = WS_PRODUCTS.find((p) => p.id === item.id);
          return watch ? { watch, qty: item.qty } : null;
        })
        .filter((entry): entry is { watch: WsWatch; qty: number } => Boolean(entry)),
    [cart],
  );

  const cartCount = cartItemsDetailed.reduce((sum, i) => sum + i.qty, 0);
  const subtotalDA = cartItemsDetailed.reduce(
    (sum, i) => sum + i.watch.priceDA * i.qty,
    0,
  );
  const remainingForFree = Math.max(0, WS_FREE_SHIPPING_DA - subtotalDA);
  const deliveryFeeDA =
    cartItemsDetailed.length === 0
      ? 0
      : subtotalDA >= WS_FREE_SHIPPING_DA
        ? 0
        : deliveryType === "domicile"
          ? WS_DOMICILE_FEE_DA
          : WS_STOPDESK_FEE_DA;
  const totalDA = subtotalDA + deliveryFeeDA;
  const freeProgressPct = Math.min(100, (subtotalDA / WS_FREE_SHIPPING_DA) * 100);

  const scrollToCatalog = () => {
    const el = document.getElementById("ws-catalog");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleCheckoutSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/\s+/g, "");
    if (!wsIsValidDzPhone(cleanedPhone)) {
      setPhoneError(t.phoneError);
      return;
    }
    setPhoneError("");

    setOrderConfirmed({
      ref: wsGenerateOrderRef(),
      name: fullName.trim(),
      phone: cleanedPhone,
      wilaya,
      delivery:
        deliveryFeeDA === 0
          ? t.free
          : deliveryType === "domicile"
            ? wsDeliverySummary(t.domicile, t.domicileFeeText)
            : wsDeliverySummary(t.stopDesk, t.stopDeskFeeText),
      total: wsFormatDA(totalDA),
    });
  };

  const dir = isRTL ? "rtl" : "ltr";
  const alignClass = wsAlignClass(isRTL);
  const badgeStart = wsBadgeStartClass(isRTL);
  const badgeEnd = wsBadgeEndClass(isRTL);
  const searchIconPos = wsSearchIconPosClass(isRTL);
  const searchClearPos = wsSearchClearPosClass(isRTL);
  const pillarsIcons = [Truck, CheckCircle2, Headphones, ShieldCheck, Wrench];

  const categoryTiles = [
    {
      label: t.catMen,
      sub: t.catMenSub,
      action: () => {
        setSelectedGender("men");
        setSelectedBrand("all");
        setPromoOnly(false);
        scrollToCatalog();
      },
    },
    {
      label: t.catWomen,
      sub: t.catWomenSub,
      action: () => {
        setSelectedGender("women");
        setSelectedBrand("all");
        setPromoOnly(false);
        scrollToCatalog();
      },
    },
    {
      label: t.catBest,
      sub: t.catBestSub,
      action: () => {
        setSelectedGender("all");
        setSelectedBrand("all");
        setPromoOnly(false);
        setSortBy("popular");
        scrollToCatalog();
      },
    },
    {
      label: t.catAll,
      sub: t.catAllSub,
      action: () => {
        setSelectedGender("all");
        setSelectedBrand("all");
        setPromoOnly(false);
        setSearchQuery("");
        scrollToCatalog();
      },
    },
  ];

  return (
    <div dir={dir} className="ws16-shell">
      {toast && (
        <div className="ws-toast fixed bottom-6 left-1/2 -translate-x-1/2 z-[90] text-xs font-medium px-5 py-3 rounded-full shadow-xl flex items-center gap-2 max-w-[92vw]">
          <Sparkles className="w-3.5 h-3.5 ws-text-gold shrink-0" />
          <span className="truncate">{toast}</span>
        </div>
      )}

      <div className="ws-announcement text-[11px] py-2.5 px-4 text-center font-medium tracking-wide">
        {t.announcement}
      </div>

      <header className="ws-header sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
            <button
              type="button"
              onClick={() => {
                setSelectedGender("all");
                setSelectedBrand("all");
                setPromoOnly(false);
                setSearchQuery("");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="flex items-center gap-2.5 sm:gap-3 shrink-0 min-h-[44px]"
            >
              <div className="ws-emblem ws-font-serif w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg tracking-wider shrink-0">
                {t.brandNumber}
              </div>
              <div className={`${alignClass} leading-tight`}>
                <span className="ws-font-serif text-base sm:text-2xl font-bold tracking-[0.14em] ws-text-ink block" dir="ltr">
                  {t.brandWordmark}{" "}
                  <span className="ws-text-gold">{t.brandNumber}</span>
                </span>
                <span className="text-[10px] ws-text-subtle font-medium block">
                  {t.logoSub}
                </span>
              </div>
            </button>

            <nav className="hidden lg:flex items-center gap-7 text-xs font-semibold tracking-wide">
              <button
                type="button"
                onClick={() => {
                  setSelectedGender("all");
                  setSelectedBrand("all");
                  setPromoOnly(false);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="ws-nav-link transition-colors"
              >
                {t.navHome}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedGender("men");
                  setPromoOnly(false);
                  scrollToCatalog();
                }}
                className={`ws-nav-link transition-colors ${wsNavActiveClass(
                  selectedGender === "men",
                )}`}
              >
                {t.navMen}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedGender("women");
                  setPromoOnly(false);
                  scrollToCatalog();
                }}
                className={`ws-nav-link transition-colors ${wsNavActiveClass(
                  selectedGender === "women",
                )}`}
              >
                {t.navWomen}
              </button>
              <button
                type="button"
                onClick={scrollToCatalog}
                className="ws-nav-link transition-colors"
              >
                {t.navBrands}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPromoOnly(true);
                  setSelectedGender("all");
                  scrollToCatalog();
                }}
                className={`ws-nav-promo transition-colors ${wsPromoNavClass(promoOnly)}`}
              >
                {t.navPromos}
              </button>
            </nav>

            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setLang((l) => (l === "ar" ? "fr" : "ar"))}
                className="ws-lang-btn ws-font-num min-h-[38px] px-3 rounded-full text-[11px] font-bold flex items-center gap-1.5 transition-colors"
                aria-label={t.switchLangAria}
              >
                <Globe className="w-3.5 h-3.5 ws-text-gold" />
                <span>{t.langToggleLabel}</span>
              </button>

              <button
                type="button"
                onClick={() => setSearchOpen((s) => !s)}
                aria-label={t.searchAria}
                className="ws-icon-btn rounded-full flex items-center justify-center transition-colors"
              >
                <Search className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setWishlistOpen(true)}
                aria-label={t.wishlistAria}
                className="ws-icon-btn relative rounded-full flex items-center justify-center transition-colors"
              >
                <Heart className="w-4 h-4" />
                {wishlist.length > 0 && (
                  <span className="ws-bg-gold ws-font-num absolute top-1 right-1 min-w-[17px] h-[17px] rounded-full text-[10px] font-bold flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setBagOpen(true)}
                aria-label={t.bagAria}
                className="ws-bag-btn relative min-h-[40px] px-3.5 rounded-full text-xs font-semibold flex items-center gap-2 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline ws-font-num" dir="ltr">
                  {wsFormatDA(subtotalDA)}
                </span>
                {cartCount > 0 && (
                  <span className="ws-bag-count ws-font-num min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {searchOpen && (
            <div className="pb-4 relative">
              <Search
                className={`w-4 h-4 ws-text-faint absolute top-3 ${searchIconPos}`}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                autoFocus
                className="ws-search-input w-full h-10 rounded-full text-xs px-10"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label={t.closeAria}
                  className={`absolute top-2.5 w-5 h-5 ws-text-faint flex items-center justify-center ${searchClearPos}`}
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      <section className="ws-hero relative overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5 z-10">
            <span className="ws-hero-eyebrow inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-medium">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>{t.heroEyebrow}</span>
            </span>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.15] tracking-tight">
              {t.heroTitle}
              <span className="block ws-font-serif ws-text-gold font-medium mt-1">
                {t.heroSubtitle}
              </span>
            </h1>

            <p className="text-sm sm:text-base ws-text-gray-300 leading-relaxed max-w-xl">
              {t.heroDesc}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={scrollToCatalog}
                className="ws-hero-cta-primary h-12 px-7 rounded-full text-xs sm:text-sm font-bold transition-colors"
              >
                {t.heroCtaPrimary}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPromoOnly(true);
                  setSelectedGender("all");
                  scrollToCatalog();
                }}
                className="ws-hero-cta-secondary h-12 px-7 rounded-full text-xs sm:text-sm font-semibold transition-colors"
              >
                {t.heroCtaSecondary}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 max-w-md mx-auto lg:ms-auto w-full">
            <div className="ws-bg-studio rounded-2xl p-5 shadow-2xl border ws-border-gold-20">
              <WatchSVG watch={WS_PRODUCTS[3]} className="w-full h-48 sm:h-52" />
              <div className="text-center mt-1 ws-text-ink">
                <p className="text-[10px] font-bold tracking-widest ws-text-gold ws-font-num">
                  {WS_PRODUCTS[3].brandCode}
                </p>
                <p className="text-xs font-semibold ws-font-num">{WS_PRODUCTS[3].ref}</p>
              </div>
            </div>
            <div className="ws-bg-studio rounded-2xl p-5 shadow-2xl border ws-border-gold-20 translate-y-6">
              <WatchSVG watch={WS_PRODUCTS[1]} className="w-full h-48 sm:h-52" />
              <div className="text-center mt-1 ws-text-ink">
                <p className="text-[10px] font-bold tracking-widest ws-text-gold ws-font-num">
                  {WS_PRODUCTS[1].brandCode}
                </p>
                <p className="text-xs font-semibold ws-font-num">{WS_PRODUCTS[1].ref}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {categoryTiles.map((tile, idx) => (
            <button
              key={idx}
              type="button"
              onClick={tile.action}
              className="ws-cat-tile rounded-2xl p-5 text-center transition-all duration-300 min-h-[76px]"
            >
              <p className="ws-cat-tile-title text-sm sm:text-base font-bold transition-colors">
                {tile.label}
              </p>
              <p className="text-[11px] ws-text-gold font-medium mt-1 tracking-wider ws-font-num">
                {tile.sub}
              </p>
            </button>
          ))}
        </div>
      </section>

      <main id="ws-catalog" className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="border-y ws-border py-4 mb-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto ws-no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => {
                setSelectedGender("all");
                setSelectedBrand("all");
              }}
              className={`px-3.5 min-h-[36px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${wsDarkPillClass(
                selectedGender === "all" && selectedBrand === "all",
              )}`}
            >
              {t.allLabel}
            </button>

            <button
              type="button"
              onClick={() => setSelectedGender(selectedGender === "men" ? "all" : "men")}
              className={`px-3.5 min-h-[36px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${wsDarkPillClass(
                selectedGender === "men",
              )}`}
            >
              {t.catMen}
            </button>

            <button
              type="button"
              onClick={() => setSelectedGender(selectedGender === "women" ? "all" : "women")}
              className={`px-3.5 min-h-[36px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${wsDarkPillClass(
                selectedGender === "women",
              )}`}
            >
              {t.catWomen}
            </button>

            <span className="ws-divider-v h-5 w-px mx-1 shrink-0" />

            {WS_BRANDS.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setSelectedBrand(selectedBrand === b ? "all" : b)}
                className={`ws-font-num px-3.5 min-h-[36px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${wsGoldPillClass(
                  selectedBrand === b,
                )}`}
              >
                {b}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 shrink-0 flex-wrap">
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer select-none min-h-[36px]">
              <input
                type="checkbox"
                checked={promoOnly}
                onChange={(e) => setPromoOnly(e.target.checked)}
                className="ws-checkbox-crimson w-4 h-4"
              />
              <span className={wsPromoLabelClass(promoOnly)}>{t.promoOnly}</span>
            </label>

            <div className="ws-sort-wrap flex items-center gap-1.5 rounded-full px-3 h-10">
              <SlidersHorizontal className="w-3.5 h-3.5 ws-text-subtle" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as WsSortBy)}
                className="bg-transparent text-xs font-semibold outline-none cursor-pointer"
              >
                <option value="popular">{t.sortPopular}</option>
                <option value="low-high">{t.sortLowHigh}</option>
                <option value="high-low">{t.sortHighLow}</option>
              </select>
            </div>

            <span className="text-xs ws-text-subtle font-medium ws-font-num">
              {filteredProducts.length} {t.productsCount}
            </span>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="ws-bg-studio border ws-border rounded-2xl py-20 text-center space-y-4">
            <p className="text-sm ws-text-muted">{t.noResults}</p>
            <button
              type="button"
              onClick={() => {
                setSelectedGender("all");
                setSelectedBrand("all");
                setPromoOnly(false);
                setSearchQuery("");
              }}
              className="ws-btn-primary h-11 px-6 rounded-full text-xs font-semibold"
            >
              {t.resetFilters}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredProducts.map((watch) => {
              const isFav = wishlist.includes(watch.id);
              const isPromo = Boolean(watch.originalPriceDA);

              return (
                <article
                  key={watch.id}
                  className="ws-product-card group rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:shadow-lg"
                >
                  <div className="ws-bg-studio relative aspect-[4/4.3] p-5 flex items-center justify-center overflow-hidden">
                    <div className={`absolute top-3 z-10 flex flex-col gap-1.5 ${badgeStart}`}>
                      {isPromo && (
                        <span className="ws-bg-crimson px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider">
                          {t.saleBadge}
                        </span>
                      )}
                      {!isPromo && watch.isNew && (
                        <span className="ws-badge-new px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider">
                          {t.newBadge}
                        </span>
                      )}
                      {!isPromo && !watch.isNew && watch.bestSeller && (
                        <span className="ws-bg-gold px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider">
                          {t.bestBadge}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleWishlist(watch.id)}
                      aria-label={t.wishlistAria}
                      className={`ws-card-action absolute top-2.5 z-10 w-9 h-9 rounded-full flex items-center justify-center transition-colors ${badgeEnd}`}
                    >
                      <Heart className={`w-4 h-4 ${wsHeartClass(isFav)}`} />
                    </button>

                    <button
                      type="button"
                      onClick={() => setQuickViewWatch(watch)}
                      className="w-full h-full flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
                    >
                      <WatchSVG watch={watch} className="w-full h-full max-w-[200px]" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setQuickViewWatch(watch)}
                      className="ws-card-action absolute bottom-3 left-1/2 -translate-x-1/2 min-h-[34px] px-4 rounded-full text-[11px] font-semibold flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5 ws-text-gold" />
                      <span>{t.quickView}</span>
                    </button>
                  </div>

                  <div className="p-4 flex flex-col flex-1 gap-2">
                    <div className="flex items-center justify-between text-[10px] font-bold tracking-widest ws-font-num" dir="ltr">
                      <span className="ws-text-gold">{watch.brand.toUpperCase()}</span>
                      <span className="ws-text-faint">{watch.ref}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setQuickViewWatch(watch)}
                      className={`ws-product-title text-sm font-bold ws-text-ink leading-snug line-clamp-2 transition-colors ${alignClass}`}
                    >
                      {lang === "ar" ? watch.titleAr : watch.titleFr}
                    </button>

                    <div className="mt-auto pt-3 space-y-2.5">
                      <div className="flex items-baseline gap-2 ws-font-num" dir="ltr">
                        <span className={`text-base font-bold ${wsPriceTextClass(isPromo)}`}>
                          {wsFormatDA(watch.priceDA)}
                        </span>
                        {watch.originalPriceDA && (
                          <span className="text-xs ws-text-gray-400 line-through">
                            {wsFormatDA(watch.originalPriceDA)}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => addToCart(watch, false)}
                        className="ws-btn-primary w-full h-11 rounded-full text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{t.addToBag}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <section className="ws-pillars-band py-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 text-center">
          {pillarsIcons.map((Icon, idx) => (
            <div key={idx} className="space-y-2.5 flex flex-col items-center">
              <div className="ws-pillar-icon w-12 h-12 rounded-full flex items-center justify-center shadow-sm">
                <Icon className="w-5 h-5" />
              </div>
              <h4 className="text-xs sm:text-sm font-bold ws-text-ink">
                {t.pillars[idx]?.title}
              </h4>
              <p className="text-[11px] ws-text-subtle">{t.pillars[idx]?.sub}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="ws-footer">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-10 text-xs">
          <div className="space-y-3">
            <div className="ws-font-serif text-2xl font-bold tracking-[0.14em]" dir="ltr">
              {t.brandWordmark}{" "}
              <span className="ws-text-gold">{t.brandNumber}</span>
            </div>
            <p className="leading-relaxed ws-text-gray-400">{t.aboutText}</p>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-sm">{t.aboutTitle}</h4>
            <p className="flex items-center gap-2 ws-text-gray-400">
              <MapPin className="w-4 h-4 ws-text-gold shrink-0" />
              <span>{t.location}</span>
            </p>
            <p className="flex items-center gap-2 ws-text-gray-400">
              <Clock className="w-4 h-4 ws-text-gold shrink-0" />
              <span>{t.hours}</span>
            </p>
            <p className="flex items-center gap-2 ws-text-gray-400 ws-font-num" dir="ltr">
              <Phone className="w-4 h-4 ws-text-gold shrink-0" />
              <span>{t.phones}</span>
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-sm">{t.navBrands}</h4>
            <div className="flex flex-wrap gap-2">
              {WS_BRANDS.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => {
                    setSelectedBrand(b);
                    setSelectedGender("all");
                    scrollToCatalog();
                  }}
                  className="ws-footer-chip px-3 py-1.5 rounded-full text-[11px] ws-font-num transition-colors"
                >
                  {b}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="ws-footer-bottom py-5 text-center text-[11px] px-4">
          {t.footerCopy}
        </div>
      </footer>

      {quickViewWatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setQuickViewWatch(null)}
            className="ws-overlay-65 absolute inset-0 backdrop-blur-sm"
          />
          <div className="relative ws-bg-white rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2 border ws-border max-h-[92vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setQuickViewWatch(null)}
              aria-label={t.closeAria}
              className={`ws-card-action absolute top-3 z-10 w-9 h-9 rounded-full flex items-center justify-center ${badgeEnd}`}
            >
              <X className="w-4 h-4" />
            </button>

            <div className="ws-bg-studio p-8 flex items-center justify-center min-h-[280px]">
              <WatchSVG watch={quickViewWatch} className="w-full max-w-[230px] h-auto" />
            </div>

            <div className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-bold tracking-widest ws-font-num" dir="ltr">
                  <span className="ws-text-gold">{quickViewWatch.brand.toUpperCase()}</span>
                  <span className="ws-text-faint">{quickViewWatch.ref}</span>
                </div>
                <h3 className="text-xl font-bold ws-text-ink">
                  {lang === "ar" ? quickViewWatch.titleAr : quickViewWatch.titleFr}
                </h3>

                <div className="flex items-baseline gap-2.5 ws-font-num" dir="ltr">
                  <span className={`text-2xl font-bold ${wsPriceTextClass(Boolean(quickViewWatch.originalPriceDA))}`}>
                    {wsFormatDA(quickViewWatch.priceDA)}
                  </span>
                  {quickViewWatch.originalPriceDA && (
                    <span className="text-sm ws-text-gray-400 line-through">
                      {wsFormatDA(quickViewWatch.originalPriceDA)}
                    </span>
                  )}
                </div>

                <div className="border-t ws-border pt-3 space-y-2 text-xs">
                  <p className="font-bold ws-text-ink">{t.specsTitle}</p>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <span className="ws-text-subtle">{t.specCase}:</span>
                    <span className="font-semibold ws-font-num" dir="ltr">{quickViewWatch.specs.caseSize}</span>
                    <span className="ws-text-subtle">{t.specMovement}:</span>
                    <span className="font-semibold">{quickViewWatch.specs.movement}</span>
                    <span className="ws-text-subtle">{t.specWater}:</span>
                    <span className="font-semibold ws-font-num" dir="ltr">{quickViewWatch.specs.water}</span>
                    <span className="ws-text-subtle">{t.specGlass}:</span>
                    <span className="font-semibold">{quickViewWatch.specs.glass}</span>
                    <span className="ws-text-subtle">{t.specWarranty}:</span>
                    <span className="font-semibold ws-text-gold flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.specWarrantyVal}</span>
                    </span>
                    <span className="ws-text-subtle">{t.specBox}:</span>
                    <span className="font-semibold">{t.specBoxVal}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <ProductActionButtons
                  locale={lang}
                  addLabel={t.addToBag}
                  orderNowLabel={t.buyNow}
                  onAddToCart={(qty) => {
                    for (let i = 0; i < qty; i += 1) {
                      addToCart(quickViewWatch, false);
                    }
                    setQuickViewWatch(null);
                  }}
                  onOrderNow={(qty) => {
                    const item = {
                      productId: quickViewWatch.id,
                      title: `${quickViewWatch.brand} ${quickViewWatch.ref}`,
                      unitPriceDzd: Math.round(quickViewWatch.priceDA),
                      qty,
                    };
                    setQuickViewWatch(null);
                    triggerPartixQuickOrder([item]);
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {wishlistOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setWishlistOpen(false)} className="ws-overlay-50 absolute inset-0" />
          <aside className="relative w-full max-w-md ws-bg-white h-full flex flex-col shadow-2xl">
            <div className="p-5 border-b ws-border flex items-center justify-between">
              <h3 className="font-bold text-base">
                {t.wishlistTitle} <span className="ws-font-num">({wishlist.length})</span>
              </h3>
              <button
                type="button"
                onClick={() => setWishlistOpen(false)}
                aria-label={t.closeAria}
                className="ws-icon-btn rounded-full flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {wishlist.length === 0 ? (
                <p className="text-xs ws-text-subtle text-center py-14">{t.wishlistEmpty}</p>
              ) : (
                wishlist.map((id) => {
                  const watch = WS_PRODUCTS.find((p) => p.id === id);
                  if (!watch) return null;
                  return (
                    <div key={watch.id} className="flex gap-3 pb-4 border-b ws-border">
                      <div className="w-20 h-20 ws-bg-studio rounded-xl p-2 shrink-0">
                        <WatchSVG watch={watch} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-bold ws-text-gold ws-font-num" dir="ltr">
                          {wsBrandRef(watch.brand, watch.ref)}
                        </p>
                        <p className="text-xs font-bold line-clamp-1">
                          {lang === "ar" ? watch.titleAr : watch.titleFr}
                        </p>
                        <p className="text-xs font-bold mt-1 ws-font-num" dir="ltr">
                          {wsFormatDA(watch.priceDA)}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() => addToCart(watch, false)}
                            className="ws-btn-primary h-8 px-3 rounded-full text-[10px] font-semibold"
                          >
                            {t.addToBag}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleWishlist(watch.id)}
                            className="ws-trash-btn w-8 h-8 flex items-center justify-center"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </aside>
        </div>
      )}

      {bagOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setBagOpen(false)} className="ws-overlay-50 absolute inset-0" />
          <aside className="relative w-full max-w-md ws-bg-white h-full flex flex-col shadow-2xl">
            <div className="ws-bg-ink p-5 flex items-center justify-between">
              <h3 className="font-bold text-base">
                {t.bagTitle} <span className="ws-font-num">({cartCount})</span>
              </h3>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                aria-label={t.closeAria}
                className="w-10 h-10 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="ws-bg-studio px-5 py-3 border-b ws-border text-[11px]">
              {remainingForFree === 0 && subtotalDA > 0 ? (
                <p className="font-bold ws-text-gold">{t.freeShipReached}</p>
              ) : (
                <p className="ws-text-mid">
                  {t.freeShipAway}{" "}
                  <strong className="ws-font-num" dir="ltr">
                    {wsFormatDA(remainingForFree)}
                  </strong>{" "}
                  {t.freeShipSuffix}
                </p>
              )}
              <div className="ws-progress-track w-full h-1.5 rounded-full mt-2 overflow-hidden">
                <div
                  className="ws-progress-bar h-full transition-all"
                  style={wsProgressStyle(freeProgressPct)}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cartItemsDetailed.length === 0 ? (
                <p className="text-xs ws-text-subtle text-center py-14">{t.bagEmpty}</p>
              ) : (
                cartItemsDetailed.map(({ watch: item, qty }) => (
                  <div key={item.id} className="flex gap-3 pb-4 border-b ws-border">
                    <div className="w-20 h-20 ws-bg-studio rounded-xl p-2 shrink-0">
                      <WatchSVG watch={item} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold ws-text-gold ws-font-num" dir="ltr">
                        {wsBrandRef(item.brand, item.ref)}
                      </p>
                      <p className="text-xs font-bold line-clamp-1">
                        {lang === "ar" ? item.titleAr : item.titleFr}
                      </p>
                      <div className="flex items-center justify-between mt-3 gap-2">
                        <div className="flex items-center border ws-border rounded-full overflow-hidden">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, -1)}
                            className="ws-qty-btn w-8 h-8 flex items-center justify-center"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold ws-font-num">{qty}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, 1)}
                            className="ws-qty-btn w-8 h-8 flex items-center justify-center"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold ws-font-num" dir="ltr">
                            {wsFormatDA(item.priceDA * qty)}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, -qty)}
                            className="ws-trash-btn w-8 h-8 flex items-center justify-center"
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

            {cartItemsDetailed.length > 0 && (
              <div className="p-5 border-t ws-border space-y-3 ws-bg-white">
                <div className="flex justify-between text-xs">
                  <span className="ws-text-subtle">{t.subtotal}</span>
                  <span className="font-bold ws-font-num" dir="ltr">
                    {wsFormatDA(subtotalDA)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setBagOpen(false);
                    setOrderConfirmed(null);
                    setCheckoutOpen(true);
                  }}
                  className="ws-btn-primary w-full h-12 rounded-full text-xs font-bold transition-colors"
                >
                  {t.proceedCheckout}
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
            className="ws-overlay-65 absolute inset-0 backdrop-blur-sm"
          />
          <div className="relative ws-bg-white rounded-3xl w-full max-w-lg max-h-[92vh] overflow-y-auto p-6 shadow-2xl border ws-border">
            {orderConfirmed ? (
              <div className="text-center py-6 space-y-4">
                <CheckCircle2 className="w-14 h-14 mx-auto ws-text-gold" />
                <h3 className="text-2xl font-bold ws-text-ink">{t.orderSuccessTitle}</h3>
                <p className="text-xs ws-text-subtle">
                  {t.orderRefLabel}:{" "}
                  <strong className="ws-text-gold ws-font-num">{orderConfirmed.ref}</strong>
                </p>
                <div className="ws-bg-studio rounded-2xl p-4 text-xs space-y-1.5 border ws-border text-start">
                  <p>
                    {t.fullName}: <strong>{orderConfirmed.name}</strong>
                  </p>
                  <p>
                    {t.phone}:{" "}
                    <strong className="ws-font-num" dir="ltr">
                      {orderConfirmed.phone}
                    </strong>
                  </p>
                  <p>
                    {t.wilaya}: <strong>{orderConfirmed.wilaya}</strong>
                  </p>
                  <p>
                    {t.deliveryMethod}: <strong>{orderConfirmed.delivery}</strong>
                  </p>
                  <p className="pt-2 border-t ws-border text-sm">
                    {t.total}:{" "}
                    <strong className="ws-font-num ws-text-gold" dir="ltr">
                      {orderConfirmed.total}
                    </strong>
                  </p>
                </div>
                <p className="text-[11px] ws-text-subtle leading-relaxed">{t.orderSuccessNote}</p>
                <button
                  type="button"
                  onClick={() => {
                    setCart([]);
                    setCheckoutOpen(false);
                  }}
                  className="ws-btn-primary h-11 px-8 rounded-full text-xs font-bold"
                >
                  {t.backToStore}
                </button>
              </div>
            ) : (
              <form onSubmit={handleCheckoutSubmit} className="space-y-4 text-xs">
                <div className="flex items-center justify-between border-b ws-border pb-3">
                  <h3 className="text-lg font-bold ws-text-ink">{t.checkoutTitle}</h3>
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(false)}
                    aria-label={t.closeAria}
                    className="ws-icon-btn rounded-full flex items-center justify-center"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-1">
                  <label className="font-bold block">{t.fullName}</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t.fullNamePlaceholder}
                    className="ws-input w-full h-11 px-3 rounded-xl"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold block">{t.phone}</label>
                  <input
                    type="tel"
                    required
                    dir="ltr"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (phoneError) setPhoneError("");
                    }}
                    placeholder={t.phonePlaceholder}
                    className={`${wsPhoneInputClass(Boolean(phoneError))} ws-font-num w-full h-11 px-3 rounded-xl`}
                  />
                  {phoneError && (
                    <p className="text-[11px] ws-text-crimson font-medium">{phoneError}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="font-bold block">{t.wilaya}</label>
                  <select
                    value={wilaya}
                    onChange={(e) => setWilaya(e.target.value)}
                    className="ws-input w-full h-11 px-3 rounded-xl"
                  >
                    {WS_ALGERIA_WILAYAS.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold block">{t.deliveryMethod}</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setDeliveryType("domicile")}
                      className={`p-3 rounded-xl border text-start transition-colors min-h-[56px] ${wsDeliveryBtnClass(
                        deliveryType === "domicile",
                      )}`}
                    >
                      <p className="font-bold">{t.domicile}</p>
                      <p className="text-[11px] ws-text-subtle mt-0.5 ws-font-num" dir="ltr">
                        {subtotalDA >= WS_FREE_SHIPPING_DA ? t.free : t.domicileFeeText}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryType("stopdesk")}
                      className={`p-3 rounded-xl border text-start transition-colors min-h-[56px] ${wsDeliveryBtnClass(
                        deliveryType === "stopdesk",
                      )}`}
                    >
                      <p className="font-bold">{t.stopDesk}</p>
                      <p className="text-[11px] ws-text-subtle mt-0.5 ws-font-num" dir="ltr">
                        {subtotalDA >= WS_FREE_SHIPPING_DA ? t.free : t.stopDeskFeeText}
                      </p>
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-bold block">{t.address}</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="ws-input w-full h-11 px-3 rounded-xl"
                  />
                </div>

                <div className="ws-bg-studio rounded-2xl p-4 space-y-2 border ws-border">
                  <div className="flex justify-between">
                    <span>
                      {t.subtotal} <span className="ws-font-num">({cartCount})</span>
                    </span>
                    <span className="ws-font-num font-semibold" dir="ltr">
                      {wsFormatDA(subtotalDA)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t.deliveryFee}</span>
                    <span className="ws-font-num font-semibold" dir="ltr">
                      {deliveryFeeDA === 0 ? t.free : wsFormatDA(deliveryFeeDA)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-sm pt-2 border-t ws-border">
                    <span>{t.total}</span>
                    <span className="ws-text-gold ws-font-num" dir="ltr">
                      {wsFormatDA(totalDA)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="ws-btn-primary w-full h-12 rounded-full font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <Check className="w-4 h-4" />
                  <span>{t.confirmOrder}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
