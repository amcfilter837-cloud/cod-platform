import React, { useEffect, useMemo, useRef, useState } from "react";
import ProductActionButtons from "@/theme/components/checkout/ProductActionButtons";
import { triggerPartixQuickOrder } from "@/theme/components/checkout/PartixCheckoutProvider";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  GitCompare,
  Headphones,
  Heart,
  Mail,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import {
  CY_ALGERIA_WILAYAS,
  CY_DEFAULT_WILAYA_INDEX,
  CY_DOMICILE_FEE_DZD,
  CY_EGP_DELIVERY_FEE,
  CY_FRAME_SIZES,
  CY_FREE_SHIPPING_DZD,
  CY_FREE_SHIPPING_EGP,
  CY_HERO_SLIDES,
  CY_LENS_POWERS,
  CY_NAV_ITEMS,
  CY_PRODUCTS,
  CY_PROMO_CODE,
  CY_QUICK_CATEGORIES,
  CY_REVIEWS,
  CY_STOPDESK_FEE_DZD,
  CY_STRINGS,
  CY_SVG_BLACK_HEX,
  CY_SVG_DEFAULT_ACCENT,
  CY_SVG_DEFAULT_DIAL,
  CY_SVG_DEFAULT_INNER,
  CY_SVG_DEFAULT_IRIS,
  CY_SVG_DEFAULT_LENS,
  CY_SVG_DEFAULT_METAL,
  CY_SVG_DEFAULT_OUTER,
  CY_SVG_FONT,
  CY_SVG_RIM_BORDER,
  CY_SVG_SHADOW_HEX,
  CY_SVG_WATCH_BRAND,
  CY_SVG_WHITE_HEX,
  cyBuildChatReply,
  cyChatBubbleClass,
  cyChatRowClass,
  cyCompareBtnClass,
  cyCompareCountTag,
  cyCountTag,
  cyCurrencyToggleLabel,
  cyDarkPillClass,
  cyDeliveryBtnClass,
  cyDotClass,
  cyFormatNegPrice,
  cyFormatPrice,
  cyFormatSalePct,
  cyGenerateOrderRef,
  cyGetOldPrice,
  cyGetPrice,
  cyHeartClass,
  cyJoinToast,
  cyLoadCart,
  cyLoadWishlist,
  cyNavItemClass,
  cyProgressStyle,
  cyQuickPillClass,
  cyQuote,
  cySaveCart,
  cySaveWishlist,
  cySectionHeading,
  cySwatchBtnClass,
  cySwatchOptionMeta,
  cySwatchStyle,
  type CyCartItem,
  type CyCategory,
  type CyChatMessage,
  type CyCurrency,
  type CyDeliveryType,
  type CyOrderConfirmation,
  type CyPaymentMethod,
  type CyProduct,
  type CyQuickFilter,
} from "@/theme/showcases/cocyta-data";

interface ProductSVGProps {
  product: CyProduct;
  swatchIndex?: number;
  className?: string;
}

function ProductSVG({
  product,
  swatchIndex = 0,
  className = "w-full h-full",
}: ProductSVGProps) {
  const sw = product.swatches[swatchIndex] ?? product.swatches[0];

  if (product.shape === "lens") {
    const iris = sw.iris ?? CY_SVG_DEFAULT_IRIS;
    const outer = sw.outer ?? CY_SVG_DEFAULT_OUTER;
    const inner = sw.inner ?? CY_SVG_DEFAULT_INNER;
    const gradId = `cy-iris-${product.id}-${swatchIndex}`;
    return (
      <svg viewBox="0 0 220 180" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id={gradId} cx="50%" cy="50%" r="50%">
            <stop offset="20%" stopColor={inner} stopOpacity="0.95" />
            <stop offset="58%" stopColor={iris} stopOpacity="0.92" />
            <stop offset="92%" stopColor={outer} stopOpacity="1" />
          </radialGradient>
        </defs>
        <ellipse cx="110" cy="156" rx="52" ry="8" fill={CY_SVG_SHADOW_HEX} fillOpacity="0.08" />
        <circle cx="110" cy="88" r="62" fill={CY_SVG_WHITE_HEX} fillOpacity="0.65" stroke={CY_SVG_RIM_BORDER} strokeWidth="1.5" />
        <circle cx="110" cy="88" r="52" fill={`url(#${gradId})`} stroke={outer} strokeWidth="3.5" />
        {Array.from({ length: 36 }).map((_, i) => {
          const angle = (i * 10 * Math.PI) / 180;
          const x1 = 110 + 18 * Math.cos(angle);
          const y1 = 88 + 18 * Math.sin(angle);
          const r2 = i % 2 === 0 ? 48 : 42;
          const x2 = 110 + r2 * Math.cos(angle);
          const y2 = 88 + r2 * Math.sin(angle);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={i % 3 === 0 ? CY_SVG_WHITE_HEX : outer}
              strokeOpacity={i % 3 === 0 ? "0.28" : "0.35"}
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          );
        })}
        <circle
          cx="110"
          cy="88"
          r="18"
          fill={product.lensSubtype === "clear" ? CY_SVG_WHITE_HEX : CY_SVG_SHADOW_HEX}
          fillOpacity={product.lensSubtype === "clear" ? "0.35" : "0.92"}
        />
        <ellipse cx="92" cy="68" rx="11" ry="6" transform="rotate(-32 92 68)" fill={CY_SVG_WHITE_HEX} fillOpacity="0.65" />
        <circle cx="132" cy="108" r="3.5" fill={CY_SVG_WHITE_HEX} fillOpacity="0.45" />
      </svg>
    );
  }

  if (product.shape === "watch") {
    const metal = sw.frame ?? CY_SVG_DEFAULT_METAL;
    const dial = sw.lens ?? CY_SVG_DEFAULT_DIAL;
    const accent = sw.accent ?? CY_SVG_DEFAULT_ACCENT;
    return (
      <svg viewBox="0 0 220 200" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="110" cy="184" rx="40" ry="7" fill={CY_SVG_SHADOW_HEX} fillOpacity="0.1" />
        <rect x="86" y="10" width="48" height="44" rx="4" fill={metal} stroke={CY_SVG_BLACK_HEX} strokeOpacity="0.15" />
        <line x1="86" y1="24" x2="134" y2="24" stroke={CY_SVG_BLACK_HEX} strokeOpacity="0.15" />
        <line x1="86" y1="38" x2="134" y2="38" stroke={CY_SVG_BLACK_HEX} strokeOpacity="0.15" />
        <rect x="86" y="138" width="48" height="40" rx="4" fill={metal} stroke={CY_SVG_BLACK_HEX} strokeOpacity="0.15" />
        <line x1="86" y1="152" x2="134" y2="152" stroke={CY_SVG_BLACK_HEX} strokeOpacity="0.15" />
        <line x1="86" y1="166" x2="134" y2="166" stroke={CY_SVG_BLACK_HEX} strokeOpacity="0.15" />
        <rect x="155" y="90" width="7" height="12" rx="2" fill={metal} />
        <rect x="151" y="72" width="6" height="8" rx="1.5" transform="rotate(-24 151 72)" fill={metal} />
        <rect x="151" y="112" width="6" height="8" rx="1.5" transform="rotate(24 151 112)" fill={metal} />
        <circle cx="110" cy="96" r="48" fill={metal} stroke={CY_SVG_BLACK_HEX} strokeOpacity="0.16" />
        <circle cx="110" cy="96" r="41" fill={dial} />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i * 30 * Math.PI) / 180;
          return (
            <line
              key={i}
              x1={110 + 32 * Math.sin(a)}
              y1={96 - 32 * Math.cos(a)}
              x2={110 + 37 * Math.sin(a)}
              y2={96 - 37 * Math.cos(a)}
              stroke={i % 3 === 0 ? accent : CY_SVG_WHITE_HEX}
              strokeWidth={i % 3 === 0 ? "2.4" : "1.2"}
              strokeLinecap="round"
            />
          );
        })}
        <circle cx="94" cy="96" r="9" fill="none" stroke={CY_SVG_WHITE_HEX} strokeOpacity="0.3" />
        <circle cx="126" cy="96" r="9" fill="none" stroke={CY_SVG_WHITE_HEX} strokeOpacity="0.3" />
        <circle cx="110" cy="113" r="9" fill="none" stroke={CY_SVG_WHITE_HEX} strokeOpacity="0.3" />
        <text
          x="110"
          y="78"
          textAnchor="middle"
          fill={CY_SVG_WHITE_HEX}
          fontSize="6"
          fontWeight="700"
          letterSpacing="1.4"
          fontFamily={CY_SVG_FONT}
        >
          {CY_SVG_WATCH_BRAND}
        </text>
        <line x1="110" y1="96" x2="92" y2="83" stroke={CY_SVG_WHITE_HEX} strokeWidth="2.8" strokeLinecap="round" />
        <line x1="110" y1="96" x2="132" y2="79" stroke={CY_SVG_WHITE_HEX} strokeWidth="2" strokeLinecap="round" />
        <line x1="110" y1="104" x2="110" y2="62" stroke={accent} strokeWidth="1" strokeLinecap="round" />
        <circle cx="110" cy="96" r="3" fill={accent} />
      </svg>
    );
  }

  const frame = sw.frame ?? CY_SVG_DEFAULT_DIAL;
  const lens = sw.lens ?? CY_SVG_DEFAULT_LENS;
  const accent = sw.accent ?? CY_SVG_DEFAULT_ACCENT;
  const isOptical = product.category === "eyeglasses";
  const lensOpacity = isOptical ? 0.35 : 0.88;

  return (
    <svg viewBox="0 0 260 150" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="130" cy="126" rx="90" ry="7" fill={CY_SVG_SHADOW_HEX} fillOpacity="0.08" />
      <path d="M22 58 L6 66 L10 72 L24 64" fill={frame} opacity="0.7" />
      <path d="M238 58 L254 66 L250 72 L236 64" fill={frame} opacity="0.7" />
      <rect x="20" y="55" width="7" height="4" rx="1" fill={accent} />
      <rect x="233" y="55" width="7" height="4" rx="1" fill={accent} />

      {product.shape === "square" && (
        <g>
          <path d="M114 58 Q130 50 146 58" stroke={frame} strokeWidth="6" strokeLinecap="round" fill="none" />
          <rect x="26" y="42" width="90" height="62" rx="12" fill={lens} fillOpacity={lensOpacity} stroke={frame} strokeWidth="7" />
          <rect x="144" y="42" width="90" height="62" rx="12" fill={lens} fillOpacity={lensOpacity} stroke={frame} strokeWidth="7" />
        </g>
      )}

      {product.shape === "aviator" && (
        <g>
          <line x1="108" y1="44" x2="152" y2="44" stroke={frame} strokeWidth="3.2" />
          <path d="M112 56 Q130 50 148 56" stroke={frame} strokeWidth="3.2" fill="none" />
          <path d="M28 46 Q72 34 114 48 Q118 82 96 104 Q66 116 40 98 Q22 80 28 46 Z" fill={lens} fillOpacity={lensOpacity} stroke={frame} strokeWidth="4.2" />
          <path d="M232 46 Q188 34 146 48 Q142 82 164 104 Q194 116 220 98 Q238 80 232 46 Z" fill={lens} fillOpacity={lensOpacity} stroke={frame} strokeWidth="4.2" />
        </g>
      )}

      {product.shape === "cateye" && (
        <g>
          <path d="M112 58 Q130 50 148 58" stroke={frame} strokeWidth="5.5" strokeLinecap="round" fill="none" />
          <path d="M18 38 Q68 38 114 54 Q112 96 76 102 Q36 104 28 70 Z" fill={lens} fillOpacity={lensOpacity} stroke={frame} strokeWidth="6.5" strokeLinejoin="round" />
          <path d="M242 38 Q192 38 146 54 Q148 96 184 102 Q224 104 232 70 Z" fill={lens} fillOpacity={lensOpacity} stroke={frame} strokeWidth="6.5" strokeLinejoin="round" />
        </g>
      )}

      {product.shape === "round" && (
        <g>
          <path d="M112 64 Q130 56 148 64" stroke={frame} strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <circle cx="72" cy="70" r="41" fill={lens} fillOpacity={lensOpacity} stroke={frame} strokeWidth="5.5" />
          <circle cx="188" cy="70" r="41" fill={lens} fillOpacity={lensOpacity} stroke={frame} strokeWidth="5.5" />
        </g>
      )}

      <line x1="46" y1="54" x2="64" y2="86" stroke={CY_SVG_WHITE_HEX} strokeOpacity={isOptical ? "0.6" : "0.26"} strokeWidth="4" strokeLinecap="round" />
      <line x1="58" y1="52" x2="72" y2="76" stroke={CY_SVG_WHITE_HEX} strokeOpacity={isOptical ? "0.4" : "0.18"} strokeWidth="2" strokeLinecap="round" />
      <line x1="164" y1="54" x2="182" y2="86" stroke={CY_SVG_WHITE_HEX} strokeOpacity={isOptical ? "0.6" : "0.26"} strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export default function CocytaShowcase() {
  const [currency, setCurrency] = useState<CyCurrency>("DZD");
  const [activeCategory, setActiveCategory] = useState<CyCategory>("all");
  const [activeQuickFilter, setActiveQuickFilter] = useState<CyQuickFilter | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [heroIndex, setHeroIndex] = useState(0);

  const [cardSwatches, setCardSwatches] = useState<Record<string, number>>({});
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cart, setCart] = useState<CyCartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [quickViewProduct, setQuickViewProduct] = useState<CyProduct | null>(null);
  const [qvSwatch, setQvSwatch] = useState(0);
  const [qvOption, setQvOption] = useState("");
  const [compareOpen, setCompareOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toast, setToast] = useState("");

  const [promoInput, setPromoInput] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [wilaya, setWilaya] = useState(CY_ALGERIA_WILAYAS[CY_DEFAULT_WILAYA_INDEX]);
  const [deliveryType, setDeliveryType] = useState<CyDeliveryType>("domicile");
  const [paymentMethod, setPaymentMethod] = useState<CyPaymentMethod>("cod");
  const [address, setAddress] = useState("");
  const [orderConfirmed, setOrderConfirmed] = useState<CyOrderConfirmation | null>(null);

  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterDone, setNewsletterDone] = useState(false);

  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<CyChatMessage[]>([
    { from: "bot", text: CY_STRINGS.chatWelcome },
  ]);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setWishlist(cyLoadWishlist());
    setCart(cyLoadCart());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    cySaveWishlist(wishlist);
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    cySaveCart(cart);
  }, [cart, hydrated]);

  useEffect(() => {
    const timer = setInterval(
      () => setHeroIndex((i) => (i + 1) % CY_HERO_SLIDES.length),
      6000,
    );
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (chatOpen && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, chatOpen]);

  const getSalePercent = (p: CyProduct) => {
    const cur = cyGetPrice(p, currency);
    const old = cyGetOldPrice(p, currency);
    if (!old || old <= cur) return 0;
    return Math.round(((old - cur) / old) * 100);
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CY_PRODUCTS.filter((p) => {
      if (activeCategory === "sale") {
        const cur = cyGetPrice(p, currency);
        const old = cyGetOldPrice(p, currency);
        if (!old || old <= cur) return false;
      } else if (activeCategory !== "all" && p.category !== activeCategory) {
        return false;
      }
      if (activeQuickFilter) {
        if (activeQuickFilter.filterType === "shape" && p.shape !== activeQuickFilter.value) {
          return false;
        }
        if (
          activeQuickFilter.filterType === "category" &&
          p.category !== activeQuickFilter.value
        ) {
          return false;
        }
        if (
          activeQuickFilter.filterType === "lensSubtype" &&
          p.lensSubtype !== activeQuickFilter.value
        ) {
          return false;
        }
      }
      if (q) {
        const hay = `${p.brand} ${p.title} ${p.typeLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeCategory, activeQuickFilter, searchQuery, currency]);

  const coloredLenses = useMemo(
    () =>
      CY_PRODUCTS.filter(
        (p) => p.category === "lenses" && p.lensSubtype === "colored",
      ),
    [],
  );

  const toggleWishlist = (id: string) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        setToast(CY_STRINGS.cmpMaxToast);
        return prev;
      }
      setToast(CY_STRINGS.cmpAddedToast);
      return [...prev, id];
    });
  };

  const openQuickView = (product: CyProduct) => {
    setQuickViewProduct(product);
    setQvSwatch(cardSwatches[product.id] ?? 0);
    setQvOption(product.category === "lenses" ? CY_LENS_POWERS[0] : CY_FRAME_SIZES[1]);
  };

  const addToCart = (product: CyProduct, swatchIdx = 0, option = "") => {
    const chosenSwatch = product.swatches[swatchIdx]?.name ?? product.swatches[0].name;
    const key = `${product.id}-${swatchIdx}-${option}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, qty: i.qty + 1 } : i,
        );
      }
      return [
        ...prev,
        { key, id: product.id, swatchIdx, swatchName: chosenSwatch, option, qty: 1 },
      ];
    });
    setToast(cyJoinToast(CY_STRINGS.addedToastPre, product.brand));
  };

  const updateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0),
    );
  };

  const cartDetailed = useMemo(
    () =>
      cart
        .map((item) => {
          const product = CY_PRODUCTS.find((p) => p.id === item.id);
          return product ? { ...item, product } : null;
        })
        .filter((entry): entry is CyCartItem & { product: CyProduct } => Boolean(entry)),
    [cart],
  );

  const cartCount = cartDetailed.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = cartDetailed.reduce(
    (sum, i) => sum + cyGetPrice(i.product, currency) * i.qty,
    0,
  );
  const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const freeShippingThreshold =
    currency === "DZD" ? CY_FREE_SHIPPING_DZD : CY_FREE_SHIPPING_EGP;
  const remainingFree = Math.max(0, freeShippingThreshold - (subtotal - discount));
  const freeProgressPct = Math.min(
    100,
    ((subtotal - discount) / freeShippingThreshold) * 100,
  );

  const deliveryFee =
    cartDetailed.length === 0
      ? 0
      : remainingFree === 0
        ? 0
        : currency === "DZD"
          ? deliveryType === "domicile"
            ? CY_DOMICILE_FEE_DZD
            : CY_STOPDESK_FEE_DZD
          : CY_EGP_DELIVERY_FEE;

  const grandTotal = subtotal - discount + deliveryFee;

  const handleApplyPromo = () => {
    if (promoInput.trim().toUpperCase() === CY_PROMO_CODE) {
      setPromoApplied(true);
      setToast(CY_STRINGS.promoSuccess);
    } else {
      setToast(CY_STRINGS.promoError);
    }
  };

  const handleCheckoutSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setOrderConfirmed({
      ref: cyGenerateOrderRef(),
      name: fullName.trim(),
      phone: phone.trim(),
      location: currency === "DZD" ? wilaya : address.trim(),
      total: cyFormatPrice(grandTotal, currency),
    });
  };

  const handleChatSend = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const txt = chatInput.trim();
    if (!txt) return;
    setChatMessages((prev) => [...prev, { from: "user", text: txt }]);
    setChatInput("");
    const freeThresholdText = cyFormatPrice(freeShippingThreshold, currency);
    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        { from: "bot", text: cyBuildChatReply(txt, freeThresholdText) },
      ]);
    }, 500);
  };

  const scrollToCatalog = () => {
    const el = document.getElementById("cy-catalog");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const activeSlide = CY_HERO_SLIDES[heroIndex];
  const slideProduct = CY_PRODUCTS[activeSlide.productIndex];

  return (
    <div dir="rtl" className="cocyta-shell">
      {toast && (
        <div className="cy-toast fixed bottom-6 left-1/2 -translate-x-1/2 z-[90] text-xs font-medium px-5 py-3 rounded-full shadow-xl flex items-center gap-2 max-w-[92vw]">
          <Sparkles className="w-3.5 h-3.5 cy-text-gold shrink-0" />
          <span className="truncate">{toast}</span>
        </div>
      )}

      <div className="cy-announcement text-[11px] py-2 px-4 text-center font-medium tracking-wide">
        {CY_STRINGS.announcementPre}{" "}
        <span className="cy-text-gold font-bold cy-font-num" dir="ltr">
          {cyFormatPrice(freeShippingThreshold, currency)}
        </span>
        {CY_STRINGS.announcementPost}
      </div>

      <header className="cy-header sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                setActiveCategory("all");
                setActiveQuickFilter(null);
                setSearchQuery("");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="flex items-center gap-2 shrink-0 min-h-[44px]"
            >
              <span className="cy-font-brand text-xl sm:text-3xl font-bold tracking-[0.14em] cy-text-ink" dir="ltr">
                {CY_STRINGS.brandEn}
              </span>
              <span className="cy-divider-v h-5 w-px" />
              <span className="text-sm sm:text-base font-bold cy-text-gold">
                {CY_STRINGS.brandAr}
              </span>
            </button>

            <nav className="hidden xl:flex items-center gap-6 text-xs font-semibold">
              {CY_NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveCategory(item.id);
                    setActiveQuickFilter(null);
                    if (item.id !== "all") scrollToCatalog();
                  }}
                  className={`transition-colors ${
                    item.id === "sale" ? "cy-nav-sale" : "cy-nav-link"
                  } ${cyNavItemClass(activeCategory === item.id, item.id === "sale")}`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setCurrency((c) => (c === "DZD" ? "EGP" : "DZD"))}
                className="cy-curr-btn cy-font-num min-h-[38px] px-2.5 sm:px-3 rounded-full text-[11px] font-bold transition-colors shrink-0"
              >
                {cyCurrencyToggleLabel(currency)}
              </button>

              <button
                type="button"
                onClick={() => setSearchOpen((s) => !s)}
                aria-label={CY_STRINGS.searchAria}
                className="cy-icon-btn rounded-full flex items-center justify-center transition-colors"
              >
                <Search className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                aria-label={CY_STRINGS.compareAria}
                className="cy-icon-btn relative rounded-full hidden sm:flex items-center justify-center transition-colors"
              >
                <GitCompare className="w-4 h-4" />
                {compareIds.length > 0 && (
                  <span className="cy-bg-ink cy-font-num absolute top-0.5 right-0.5 min-w-[16px] h-[16px] rounded-full text-[10px] font-bold flex items-center justify-center">
                    {compareIds.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setWishlistOpen(true)}
                aria-label={CY_STRINGS.wishlistAria}
                className="cy-icon-btn relative rounded-full flex items-center justify-center transition-colors"
              >
                <Heart className="w-4 h-4" />
                {wishlist.length > 0 && (
                  <span className="cy-bg-gold cy-font-num absolute top-0.5 right-0.5 min-w-[16px] h-[16px] rounded-full text-[10px] font-bold flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setBagOpen(true)}
                aria-label={CY_STRINGS.bagAria}
                className="cy-btn-primary relative min-h-[40px] px-3 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="cy-font-num">{cartCount}</span>
              </button>
            </div>
          </div>

          {searchOpen && (
            <div className="pb-4 relative">
              <Search className="w-4 h-4 cy-text-faint absolute top-3 right-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={CY_STRINGS.searchPlaceholder}
                autoFocus
                className="cy-search-input w-full h-10 pr-10 pl-10 rounded-full text-xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label={CY_STRINGS.closeAria}
                  className="absolute top-2.5 left-3.5 cy-text-faint w-5 h-5 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      <section className="cy-hero relative overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5 z-10">
            <span className="cy-hero-badge inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-semibold">
              <Tag className="w-3.5 h-3.5 shrink-0" />
              <span>{activeSlide.eyebrow}</span>
            </span>

            <h1 className="text-3xl sm:text-5xl font-bold leading-tight">
              {activeSlide.title}
            </h1>
            <p className="text-sm sm:text-base cy-text-gray-300 max-w-xl leading-relaxed">
              {activeSlide.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setActiveCategory(activeSlide.targetCategory);
                  setActiveQuickFilter(null);
                  scrollToCatalog();
                }}
                className="cy-bg-gold-ink h-11 px-7 rounded-full text-xs sm:text-sm font-bold transition-colors"
              >
                {activeSlide.cta}
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("sale");
                  scrollToCatalog();
                }}
                className="cy-hero-sec-btn h-11 px-6 rounded-full text-xs sm:text-sm font-semibold transition-colors"
              >
                {CY_STRINGS.heroSecondaryCta}
              </button>
            </div>

            <div className="flex items-center gap-3 pt-4">
              <button
                type="button"
                onClick={() =>
                  setHeroIndex(
                    (i) => (i - 1 + CY_HERO_SLIDES.length) % CY_HERO_SLIDES.length,
                  )
                }
                className="cy-slide-arrow w-9 h-9 rounded-full flex items-center justify-center"
                aria-label={CY_STRINGS.prevSlideAria}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <div className="flex gap-1.5">
                {CY_HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setHeroIndex(idx)}
                    className={`h-1.5 rounded-full transition-all ${cyDotClass(idx === heroIndex)}`}
                    aria-label={s.title}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setHeroIndex((i) => (i + 1) % CY_HERO_SLIDES.length)}
                className="cy-slide-arrow w-9 h-9 rounded-full flex items-center justify-center"
                aria-label={CY_STRINGS.nextSlideAria}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="cy-bg-studio rounded-3xl p-8 flex flex-col items-center justify-center shadow-2xl border cy-border-gold-30">
            <ProductSVG
              product={slideProduct}
              swatchIndex={0}
              className="w-full max-w-[340px] h-52 sm:h-64"
            />
            <div className="text-center mt-2 cy-text-ink">
              <p className="cy-font-brand text-xs tracking-[0.2em] cy-text-gold font-bold" dir="ltr">
                {slideProduct.brand}
              </p>
              <p className="text-sm font-bold mt-0.5">{slideProduct.title}</p>
              <p className="text-base font-bold cy-text-sale mt-1 cy-font-num" dir="ltr">
                {cyFormatPrice(cyGetPrice(slideProduct, currency), currency)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
        <div className="flex items-center gap-2.5 overflow-x-auto cy-no-scrollbar pb-2">
          <button
            type="button"
            onClick={() => {
              setActiveQuickFilter(null);
              setActiveCategory("all");
            }}
            className={`px-4 min-h-[38px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${cyDarkPillClass(
              !activeQuickFilter && activeCategory === "all",
            )}`}
          >
            {CY_STRINGS.showAll}{" "}
            <span className="cy-font-num">{cyCountTag(CY_PRODUCTS.length)}</span>
          </button>
          {CY_QUICK_CATEGORIES.map((qc) => {
            const isActive = activeQuickFilter?.id === qc.id;
            return (
              <button
                key={qc.id}
                type="button"
                onClick={() => {
                  setActiveQuickFilter(isActive ? null : qc);
                  setActiveCategory("all");
                  scrollToCatalog();
                }}
                className={`px-4 min-h-[38px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${cyQuickPillClass(
                  isActive,
                )}`}
              >
                {qc.label}
              </button>
            );
          })}
        </div>
      </section>

      <main id="cy-catalog" className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6 pb-3 border-b cy-border">
          <h2 className="text-xl sm:text-2xl font-bold cy-text-ink">
            {cySectionHeading(activeCategory, activeQuickFilter?.label ?? null)}
          </h2>
          <span className="text-xs cy-text-subtle cy-font-num">
            {filteredProducts.length} {CY_STRINGS.productUnit}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredProducts.map((product) => {
            const swIdx = cardSwatches[product.id] ?? 0;
            const salePct = getSalePercent(product);
            const isFav = wishlist.includes(product.id);
            const isCmp = compareIds.includes(product.id);
            const oldPrice = cyGetOldPrice(product, currency);

            return (
              <article
                key={product.id}
                className="cy-product-card group rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:shadow-lg"
              >
                <div className="cy-bg-studio relative aspect-[4/3.6] p-4 flex items-center justify-center overflow-hidden">
                  {salePct > 0 && (
                    <span
                      className="cy-bg-sale cy-font-num absolute top-3 right-3 z-10 px-2.5 py-0.5 rounded-full text-[10px] font-bold"
                      dir="ltr"
                    >
                      {cyFormatSalePct(salePct)}
                    </span>
                  )}

                  <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      aria-label={CY_STRINGS.wishlistAria}
                      className="cy-card-action w-9 h-9 rounded-full flex items-center justify-center"
                    >
                      <Heart className={`w-4 h-4 ${cyHeartClass(isFav)}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleCompare(product.id)}
                      aria-label={CY_STRINGS.compareAria}
                      className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${cyCompareBtnClass(
                        isCmp,
                      )}`}
                    >
                      <GitCompare className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => openQuickView(product)}
                    className="w-full h-full flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
                  >
                    <ProductSVG
                      product={product}
                      swatchIndex={swIdx}
                      className="w-full h-full max-h-[175px]"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => openQuickView(product)}
                    className="cy-qv-pill absolute bottom-3 left-1/2 -translate-x-1/2 min-h-[34px] px-4 rounded-full text-[11px] font-semibold flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap"
                  >
                    <Eye className="w-3.5 h-3.5 cy-text-gold" />
                    <span>{CY_STRINGS.quickView}</span>
                  </button>
                </div>

                <div className="p-4 flex flex-col flex-1 gap-2">
                  <div className="flex items-center justify-between">
                    <span className="cy-font-brand text-xs font-bold tracking-[0.14em] cy-text-gold" dir="ltr">
                      {product.brand}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-[11px] cy-font-num cy-text-ink">
                      <Star className="w-3 h-3 cy-text-gold fill-current" />
                      <span>{product.rating}</span>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => openQuickView(product)}
                    className="cy-card-title text-sm font-bold cy-text-ink leading-snug line-clamp-2 text-right transition-colors"
                  >
                    {product.title}
                  </button>

                  {product.swatches.length > 1 && (
                    <div className="flex items-center gap-1.5 pt-1">
                      {product.swatches.map((sw, idx) => (
                        <button
                          key={sw.name}
                          type="button"
                          onClick={() =>
                            setCardSwatches((prev) => ({ ...prev, [product.id]: idx }))
                          }
                          title={sw.name}
                          aria-label={sw.name}
                          className={`w-5 h-5 rounded-full border p-0.5 transition-all ${cySwatchBtnClass(
                            swIdx === idx,
                          )}`}
                        >
                          <span
                            className="block w-full h-full rounded-full"
                            style={cySwatchStyle(sw.iris ?? sw.frame ?? CY_SVG_DEFAULT_DIAL)}
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto pt-3 space-y-2.5">
                    <div className="flex items-baseline gap-2 cy-font-num" dir="ltr">
                      <span className="text-base font-bold cy-text-ink">
                        {cyFormatPrice(cyGetPrice(product, currency), currency)}
                      </span>
                      {oldPrice && (
                        <span className="text-xs cy-text-gray-light line-through">
                          {cyFormatPrice(oldPrice, currency)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => addToCart(product, swIdx)}
                      className="cy-btn-primary w-full h-11 rounded-full text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>{CY_STRINGS.addToCart}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </main>

      <section className="cy-lenses-band py-12 my-10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <p className="cy-font-brand text-xs tracking-[0.2em] cy-text-gold font-bold" dir="ltr">
                {CY_STRINGS.lensesEyebrow}
              </p>
              <h2 className="text-2xl font-bold cy-text-ink mt-1">
                {CY_STRINGS.lensesTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveCategory("lenses");
                setActiveQuickFilter(null);
                scrollToCatalog();
              }}
              className="cy-link-gold-underline text-xs font-bold pb-0.5 self-start min-h-[32px]"
            >
              {CY_STRINGS.lensesCta}
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {coloredLenses.map((lens) => (
              <button
                key={lens.id}
                type="button"
                onClick={() => openQuickView(lens)}
                className="cy-product-card rounded-2xl p-5 text-center transition-all hover:shadow-md group"
              >
                <div className="w-28 h-24 mx-auto">
                  <ProductSVG product={lens} swatchIndex={0} />
                </div>
                <p className="cy-font-brand text-xs font-bold cy-text-gold mt-2" dir="ltr">
                  {lens.brand}
                </p>
                <p className="text-xs font-bold cy-text-ink mt-0.5 line-clamp-1" dir="ltr">
                  {lens.swatches[0].name}
                </p>
                <p className="text-xs font-bold cy-text-sale mt-1 cy-font-num" dir="ltr">
                  {cyFormatPrice(cyGetPrice(lens, currency), currency)}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="cy-trust-card rounded-2xl p-6 flex items-center gap-4">
            <div className="cy-trust-icon w-12 h-12 rounded-full flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold cy-text-ink">{CY_STRINGS.trust1Title}</h4>
              <p className="text-xs cy-text-subtle mt-0.5">
                {CY_STRINGS.trust1Pre}{" "}
                <span className="cy-font-num" dir="ltr">
                  {cyFormatPrice(freeShippingThreshold, currency)}
                </span>
              </p>
            </div>
          </div>

          <div className="cy-trust-card rounded-2xl p-6 flex items-center gap-4">
            <div className="cy-trust-icon w-12 h-12 rounded-full flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold cy-text-ink">{CY_STRINGS.trust2Title}</h4>
              <p className="text-xs cy-text-subtle mt-0.5">{CY_STRINGS.trust2Sub}</p>
            </div>
          </div>

          <div className="cy-trust-card rounded-2xl p-6 flex items-center gap-4">
            <div className="cy-trust-icon w-12 h-12 rounded-full flex items-center justify-center shrink-0">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold cy-text-ink">{CY_STRINGS.trust3Title}</h4>
              <p className="text-xs cy-text-subtle mt-0.5">{CY_STRINGS.trust3Sub}</p>
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-center mb-6">{CY_STRINGS.reviewsTitle}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {CY_REVIEWS.map((r, i) => (
              <div key={i} className="cy-bg-white border cy-border rounded-2xl p-6 space-y-3">
                <div className="flex gap-0.5 cy-text-gold">
                  {Array.from({ length: r.rating }).map((_, k) => (
                    <Star key={k} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs cy-text-mid leading-relaxed">{cyQuote(r.text)}</p>
                <div className="pt-2 border-t cy-border text-xs">
                  <span className="font-bold cy-text-ink">{r.name}</span>
                  <span className="cy-text-gray-888 mx-1.5">•</span>
                  <span className="cy-text-subtle">{r.city}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="cy-footer mt-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 text-xs">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="cy-font-brand text-2xl font-bold tracking-[0.14em]" dir="ltr">
                {CY_STRINGS.brandEn}
              </span>
              <span className="cy-text-gold font-bold">{CY_STRINGS.brandAr}</span>
            </div>
            <p className="leading-relaxed cy-text-gray-400">{CY_STRINGS.footerDesc}</p>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-bold text-sm">{CY_STRINGS.footerContactTitle}</h4>
            <p className="flex items-center gap-2 cy-text-gray-400">
              <Phone className="w-4 h-4 cy-text-gold shrink-0" />
              <span className="cy-font-num" dir="ltr">{CY_STRINGS.footerPhone}</span>
            </p>
            <p className="flex items-center gap-2 cy-text-gray-400">
              <Mail className="w-4 h-4 cy-text-gold shrink-0" />
              <span className="cy-font-num" dir="ltr">{CY_STRINGS.footerEmail}</span>
            </p>
            <p className="flex items-center gap-2 cy-text-gray-400">
              <Clock className="w-4 h-4 cy-text-gold shrink-0" />
              <span>{CY_STRINGS.footerHours}</span>
            </p>
            <p className="flex items-center gap-2 cy-text-gray-400">
              <MapPin className="w-4 h-4 cy-text-gold shrink-0" />
              <span>{CY_STRINGS.footerLocation}</span>
            </p>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-bold text-sm">{CY_STRINGS.footerCatsTitle}</h4>
            <ul className="space-y-1.5 cy-text-gray-400">
              {CY_NAV_ITEMS.slice(1, 5).map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory(item.id);
                      scrollToCatalog();
                    }}
                    className="cy-footer-link min-h-[28px]"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-sm">{CY_STRINGS.footerNewsTitle}</h4>
            {newsletterDone ? (
              <p className="cy-text-gold font-semibold">
                {CY_STRINGS.footerNewsDonePre}{" "}
                <span className="cy-font-num underline">{CY_PROMO_CODE}</span>
              </p>
            ) : (
              <form
                onSubmit={(e: React.SyntheticEvent<HTMLFormElement>) => {
                  e.preventDefault();
                  if (newsletterEmail.trim()) setNewsletterDone(true);
                }}
                className="flex gap-2"
              >
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder={CY_STRINGS.footerNewsPlaceholder}
                  className="cy-footer-input flex-1 h-10 px-3 rounded-full"
                />
                <button type="submit" className="cy-bg-gold-ink h-10 px-5 rounded-full font-bold">
                  {CY_STRINGS.footerNewsBtn}
                </button>
              </form>
            )}
          </div>
        </div>
        <div className="cy-footer-bottom py-5 text-center text-[11px] px-4">
          {CY_STRINGS.footerCopy}
        </div>
      </footer>

      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setQuickViewProduct(null)}
            className="cy-overlay-60 absolute inset-0 backdrop-blur-sm"
          />
          <div className="relative cy-bg-white rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2 border cy-border max-h-[92vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              className="cy-card-action absolute top-3 left-3 z-10 w-9 h-9 rounded-full flex items-center justify-center"
              aria-label={CY_STRINGS.closeAria}
            >
              <X className="w-4 h-4" />
            </button>

            <div className="cy-bg-studio p-8 flex items-center justify-center min-h-[260px]">
              <ProductSVG
                product={quickViewProduct}
                swatchIndex={qvSwatch}
                className="w-full max-w-[260px]"
              />
            </div>

            <div className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <p className="cy-font-brand text-xs tracking-[0.18em] cy-text-gold font-bold" dir="ltr">
                  {quickViewProduct.brand}
                </p>
                <h3 className="text-xl font-bold cy-text-ink">{quickViewProduct.title}</h3>
                <div className="flex items-baseline gap-2.5 cy-font-num" dir="ltr">
                  <span className="text-2xl font-bold cy-text-ink">
                    {cyFormatPrice(cyGetPrice(quickViewProduct, currency), currency)}
                  </span>
                  {cyGetOldPrice(quickViewProduct, currency) && (
                    <span className="text-sm cy-text-gray-light line-through">
                      {cyFormatPrice(cyGetOldPrice(quickViewProduct, currency) ?? 0, currency)}
                    </span>
                  )}
                </div>
                <p className="text-xs cy-text-muted leading-relaxed">
                  {quickViewProduct.description}
                </p>
                <p className="text-[11px] cy-text-subtle flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 cy-text-gold shrink-0" />
                  <span>{quickViewProduct.typeLabel}</span>
                </p>

                <div className="space-y-1.5 pt-1">
                  <p className="text-xs font-bold">
                    {CY_STRINGS.qvColorLabel}{" "}
                    <span className="cy-text-gold">
                      {quickViewProduct.swatches[qvSwatch]?.name}
                    </span>
                  </p>
                  <div className="flex gap-2 flex-wrap">
                    {quickViewProduct.swatches.map((sw, idx) => (
                      <button
                        key={sw.name}
                        type="button"
                        onClick={() => setQvSwatch(idx)}
                        aria-label={sw.name}
                        className={`w-7 h-7 rounded-full border-2 p-0.5 ${cySwatchBtnClass(
                          qvSwatch === idx,
                        )}`}
                      >
                        <span
                          className="block w-full h-full rounded-full"
                          style={cySwatchStyle(sw.iris ?? sw.frame ?? CY_SVG_DEFAULT_DIAL)}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-bold">
                    {quickViewProduct.category === "lenses"
                      ? CY_STRINGS.qvPowerLabel
                      : CY_STRINGS.qvSizeLabel}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(quickViewProduct.category === "lenses"
                      ? CY_LENS_POWERS
                      : CY_FRAME_SIZES
                    ).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setQvOption(opt)}
                        className={`cy-font-num px-3 py-1.5 rounded-full text-[11px] font-semibold ${cyDarkPillClass(
                          qvOption === opt,
                        )}`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <ProductActionButtons
                locale="ar"
                addLabel={CY_STRINGS.addToCartFull}
                onAddToCart={(qty) => {
                  for (let i = 0; i < qty; i += 1) {
                    addToCart(quickViewProduct, qvSwatch, qvOption);
                  }
                  setQuickViewProduct(null);
                  setBagOpen(true);
                }}
                onOrderNow={(qty) => {
                  const item = {
                    productId: quickViewProduct.id,
                    title: quickViewProduct.title,
                    variant: qvOption,
                    unitPriceDzd: Math.round(cyGetPrice(quickViewProduct, "DZD")),
                    qty,
                  };
                  setQuickViewProduct(null);
                  triggerPartixQuickOrder([item]);
                }}
              />
            </div>
          </div>
        </div>
      )}

      {compareOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setCompareOpen(false)}
            className="cy-overlay-60 absolute inset-0 backdrop-blur-sm"
          />
          <div className="relative cy-bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl border cy-border">
            <div className="flex items-center justify-between border-b cy-border pb-3 mb-5">
              <h3 className="text-lg font-bold">
                {CY_STRINGS.cmpTitle}{" "}
                <span className="cy-font-num">{cyCompareCountTag(compareIds.length)}</span>
              </h3>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                aria-label={CY_STRINGS.closeAria}
                className="cy-icon-btn rounded-full flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {compareIds.length === 0 ? (
              <p className="text-xs cy-text-subtle text-center py-12">
                {CY_STRINGS.cmpEmpty}
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {compareIds.map((id) => {
                  const p = CY_PRODUCTS.find((x) => x.id === id);
                  if (!p) return null;
                  return (
                    <div key={p.id} className="border cy-border rounded-2xl p-4 space-y-2.5 text-xs">
                      <div className="cy-bg-studio rounded-xl p-3 h-32 flex items-center justify-center">
                        <ProductSVG product={p} />
                      </div>
                      <p className="cy-font-brand font-bold cy-text-gold" dir="ltr">{p.brand}</p>
                      <p className="font-bold cy-text-ink line-clamp-2">{p.title}</p>
                      <div className="space-y-1 pt-2 border-t cy-border text-[11px]">
                        <p>
                          {CY_STRINGS.cmpPrice}{" "}
                          <strong className="cy-font-num" dir="ltr">
                            {cyFormatPrice(cyGetPrice(p, currency), currency)}
                          </strong>
                        </p>
                        <p>
                          {CY_STRINGS.cmpType} <strong>{p.typeLabel}</strong>
                        </p>
                        <p>
                          {CY_STRINGS.cmpRating}{" "}
                          <strong className="cy-font-num" dir="ltr">{p.rating} / 5</strong>
                        </p>
                        <p>
                          {CY_STRINGS.cmpStatus}{" "}
                          <strong className="cy-text-emerald">{CY_STRINGS.cmpAvailable}</strong>
                        </p>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => addToCart(p, 0)}
                          className="cy-btn-primary flex-1 h-9 rounded-full font-semibold"
                        >
                          {CY_STRINGS.addToCart}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleCompare(p.id)}
                          aria-label={CY_STRINGS.closeAria}
                          className="cy-card-action w-9 h-9 rounded-full flex items-center justify-center"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {wishlistOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setWishlistOpen(false)} className="cy-overlay-50 absolute inset-0" />
          <aside className="relative w-full max-w-md cy-bg-white h-full flex flex-col shadow-2xl">
            <div className="p-5 border-b cy-border flex items-center justify-between">
              <h3 className="font-bold">
                {CY_STRINGS.wishlistTitle}{" "}
                <span className="cy-font-num">{cyCountTag(wishlist.length)}</span>
              </h3>
              <button
                type="button"
                onClick={() => setWishlistOpen(false)}
                aria-label={CY_STRINGS.closeAria}
                className="cy-icon-btn rounded-full flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {wishlist.length === 0 ? (
                <p className="text-xs cy-text-subtle text-center py-14">
                  {CY_STRINGS.wishlistEmpty}
                </p>
              ) : (
                wishlist.map((id) => {
                  const p = CY_PRODUCTS.find((x) => x.id === id);
                  if (!p) return null;
                  return (
                    <div key={p.id} className="flex gap-3 pb-4 border-b cy-border">
                      <div className="w-20 h-20 cy-bg-studio rounded-xl p-2 shrink-0">
                        <ProductSVG product={p} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="cy-font-brand text-[10px] font-bold cy-text-gold" dir="ltr">
                          {p.brand}
                        </p>
                        <p className="text-xs font-bold line-clamp-1">{p.title}</p>
                        <p className="text-xs font-bold mt-1 cy-font-num" dir="ltr">
                          {cyFormatPrice(cyGetPrice(p, currency), currency)}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() => addToCart(p, 0)}
                            className="cy-btn-primary h-8 px-3 rounded-full text-[10px] font-semibold"
                          >
                            {CY_STRINGS.addToCart}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleWishlist(p.id)}
                            className="cy-trash-btn w-8 h-8 flex items-center justify-center"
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
          <div onClick={() => setBagOpen(false)} className="cy-overlay-50 absolute inset-0" />
          <aside className="relative w-full max-w-md cy-bg-white h-full flex flex-col shadow-2xl">
            <div className="cy-bg-ink p-5 flex items-center justify-between">
              <h3 className="font-bold">
                {CY_STRINGS.bagTitle}{" "}
                <span className="cy-font-num">{cyCountTag(cartCount)}</span>
              </h3>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                aria-label={CY_STRINGS.closeAria}
                className="w-10 h-10 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="cy-bg-studio px-5 py-3 border-b cy-border text-[11px]">
              {remainingFree === 0 && subtotal > 0 ? (
                <p className="font-bold cy-text-gold">{CY_STRINGS.freeUnlocked}</p>
              ) : (
                <p className="cy-text-mid">
                  {CY_STRINGS.freeAwayPre}{" "}
                  <strong className="cy-font-num" dir="ltr">
                    {cyFormatPrice(remainingFree, currency)}
                  </strong>{" "}
                  {CY_STRINGS.freeAwayPost}
                </p>
              )}
              <div className="cy-progress-track w-full h-1.5 rounded-full mt-2 overflow-hidden">
                <div
                  className="cy-progress-bar h-full transition-all"
                  style={cyProgressStyle(freeProgressPct)}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cartDetailed.length === 0 ? (
                <p className="text-xs cy-text-subtle text-center py-14">
                  {CY_STRINGS.bagEmpty}
                </p>
              ) : (
                cartDetailed.map((item) => (
                  <div key={item.key} className="flex gap-3 pb-4 border-b cy-border">
                    <div className="w-20 h-20 cy-bg-studio rounded-xl p-2 shrink-0">
                      <ProductSVG product={item.product} swatchIndex={item.swatchIdx} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="cy-font-brand text-[10px] font-bold cy-text-gold" dir="ltr">
                        {item.product.brand}
                      </p>
                      <p className="text-xs font-bold line-clamp-1">{item.product.title}</p>
                      <p className="text-[10px] cy-text-subtle">
                        {cySwatchOptionMeta(item.swatchName, item.option)}
                      </p>
                      <div className="flex items-center justify-between mt-2.5 gap-2">
                        <div className="flex items-center border cy-border rounded-full overflow-hidden">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, -1)}
                            className="cy-qty-btn w-8 h-8 flex items-center justify-center"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold cy-font-num">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, 1)}
                            className="cy-qty-btn w-8 h-8 flex items-center justify-center"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold cy-font-num" dir="ltr">
                            {cyFormatPrice(cyGetPrice(item.product, currency) * item.qty, currency)}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, -item.qty)}
                            className="cy-trash-btn w-8 h-8 flex items-center justify-center"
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

            {cartDetailed.length > 0 && (
              <div className="p-5 border-t cy-border space-y-3 cy-bg-white">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder={CY_STRINGS.promoPlaceholder}
                    className="cy-input cy-font-num flex-1 h-10 px-3 rounded-full text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="cy-pill-studio h-10 px-4 rounded-full text-xs font-bold"
                  >
                    {CY_STRINGS.promoApply}
                  </button>
                </div>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="cy-text-subtle">{CY_STRINGS.subtotal}</span>
                    <span className="font-bold cy-font-num" dir="ltr">
                      {cyFormatPrice(subtotal, currency)}
                    </span>
                  </div>
                  {promoApplied && (
                    <div className="flex justify-between cy-text-gold font-semibold">
                      <span>{CY_STRINGS.promoDiscountLabel}</span>
                      <span className="cy-font-num" dir="ltr">
                        {cyFormatNegPrice(discount, currency)}
                      </span>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setBagOpen(false);
                    setOrderConfirmed(null);
                    setCheckoutOpen(true);
                  }}
                  className="cy-btn-primary w-full h-12 rounded-full text-xs font-bold transition-colors"
                >
                  {CY_STRINGS.checkoutBtn}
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
            className="cy-overlay-60 absolute inset-0 backdrop-blur-sm"
          />
          <div className="relative cy-bg-white rounded-3xl w-full max-w-lg max-h-[92vh] overflow-y-auto p-6 shadow-2xl border cy-border">
            {orderConfirmed ? (
              <div className="text-center py-6 space-y-4">
                <CheckCircle2 className="w-14 h-14 mx-auto cy-text-gold" />
                <h3 className="text-2xl font-bold">{CY_STRINGS.orderSuccessTitle}</h3>
                <p className="text-xs cy-text-subtle">
                  {CY_STRINGS.orderRefLabel}{" "}
                  <strong className="cy-text-gold cy-font-num">{orderConfirmed.ref}</strong>
                </p>
                <div className="cy-bg-studio rounded-2xl p-4 text-xs space-y-1.5 text-start border cy-border">
                  <p>
                    {CY_STRINGS.orderNameLabel} <strong>{orderConfirmed.name}</strong>
                  </p>
                  <p>
                    {CY_STRINGS.orderPhoneLabel}{" "}
                    <strong className="cy-font-num" dir="ltr">{orderConfirmed.phone}</strong>
                  </p>
                  <p>
                    {CY_STRINGS.orderLocLabel} <strong>{orderConfirmed.location}</strong>
                  </p>
                  <p className="pt-2 border-t cy-border text-sm">
                    {CY_STRINGS.total}{" "}
                    <strong className="cy-text-gold cy-font-num" dir="ltr">
                      {orderConfirmed.total}
                    </strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCart([]);
                    setPromoApplied(false);
                    setCheckoutOpen(false);
                  }}
                  className="cy-btn-primary h-11 px-8 rounded-full text-xs font-bold"
                >
                  {CY_STRINGS.backToStore}
                </button>
              </div>
            ) : (
              <form onSubmit={handleCheckoutSubmit} className="space-y-4 text-xs">
                <div className="flex items-center justify-between border-b cy-border pb-3">
                  <h3 className="text-lg font-bold">
                    {currency === "DZD"
                      ? CY_STRINGS.checkoutTitleDz
                      : CY_STRINGS.checkoutTitleEg}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(false)}
                    aria-label={CY_STRINGS.closeAria}
                    className="cy-icon-btn rounded-full flex items-center justify-center"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div>
                  <label className="font-bold block mb-1">{CY_STRINGS.fullName}</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="cy-input w-full h-11 px-3 rounded-xl"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">{CY_STRINGS.phone}</label>
                  <input
                    type="tel"
                    required
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={
                      currency === "DZD"
                        ? CY_STRINGS.phonePlaceholderDz
                        : CY_STRINGS.phonePlaceholderEg
                    }
                    className="cy-input cy-font-num w-full h-11 px-3 rounded-xl"
                  />
                </div>

                {currency === "DZD" ? (
                  <>
                    <div>
                      <label className="font-bold block mb-1">{CY_STRINGS.wilaya}</label>
                      <select
                        value={wilaya}
                        onChange={(e) => setWilaya(e.target.value)}
                        className="cy-input w-full h-11 px-3 rounded-xl"
                      >
                        {CY_ALGERIA_WILAYAS.map((w) => (
                          <option key={w} value={w}>
                            {w}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setDeliveryType("domicile")}
                        className={`p-3 rounded-xl border text-start min-h-[56px] ${cyDeliveryBtnClass(
                          deliveryType === "domicile",
                        )}`}
                      >
                        <p className="font-bold">{CY_STRINGS.domicile}</p>
                        <p className="text-[11px] cy-text-subtle cy-font-num" dir="ltr">
                          {remainingFree === 0
                            ? CY_STRINGS.free
                            : cyFormatPrice(CY_DOMICILE_FEE_DZD, "DZD")}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeliveryType("stopdesk")}
                        className={`p-3 rounded-xl border text-start min-h-[56px] ${cyDeliveryBtnClass(
                          deliveryType === "stopdesk",
                        )}`}
                      >
                        <p className="font-bold">{CY_STRINGS.stopDesk}</p>
                        <p className="text-[11px] cy-text-subtle cy-font-num" dir="ltr">
                          {remainingFree === 0
                            ? CY_STRINGS.free
                            : cyFormatPrice(CY_STOPDESK_FEE_DZD, "DZD")}
                        </p>
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("cod")}
                      className={`p-3 rounded-xl border text-start min-h-[48px] ${cyDeliveryBtnClass(
                        paymentMethod === "cod",
                      )}`}
                    >
                      <p className="font-bold">{CY_STRINGS.payCod}</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("card")}
                      className={`p-3 rounded-xl border text-start min-h-[48px] ${cyDeliveryBtnClass(
                        paymentMethod === "card",
                      )}`}
                    >
                      <p className="font-bold">{CY_STRINGS.payCard}</p>
                    </button>
                  </div>
                )}

                <div>
                  <label className="font-bold block mb-1">{CY_STRINGS.address}</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="cy-input w-full h-11 px-3 rounded-xl"
                  />
                </div>

                <div className="cy-bg-studio rounded-2xl p-4 space-y-1.5 border cy-border">
                  <div className="flex justify-between">
                    <span>{CY_STRINGS.subtotal}</span>
                    <span className="cy-font-num font-semibold" dir="ltr">
                      {cyFormatPrice(subtotal, currency)}
                    </span>
                  </div>
                  {promoApplied && (
                    <div className="flex justify-between cy-text-gold">
                      <span>{CY_STRINGS.promoDiscountLabel}</span>
                      <span className="cy-font-num" dir="ltr">
                        {cyFormatNegPrice(discount, currency)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>{CY_STRINGS.deliveryFee}</span>
                    <span className="cy-font-num font-semibold" dir="ltr">
                      {deliveryFee === 0
                        ? CY_STRINGS.free
                        : cyFormatPrice(deliveryFee, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-sm pt-2 border-t cy-border">
                    <span>{CY_STRINGS.total}</span>
                    <span className="cy-text-gold cy-font-num" dir="ltr">
                      {cyFormatPrice(grandTotal, currency)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="cy-btn-primary w-full h-12 rounded-full font-bold transition-colors"
                >
                  {CY_STRINGS.confirmOrder}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <div className="fixed bottom-5 left-5 z-40">
        {chatOpen ? (
          <div className="w-80 sm:w-96 cy-bg-white border cy-border rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[460px]">
            <div className="cy-bg-ink p-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="cy-bg-gold-ink w-8 h-8 rounded-full flex items-center justify-center">
                  <Headphones className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold">{CY_STRINGS.chatTitle}</p>
                  <p className="text-[10px] cy-text-gold">{CY_STRINGS.chatStatus}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label={CY_STRINGS.closeAria}
                className="w-8 h-8 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="cy-bg-studio flex-1 overflow-y-auto p-4 space-y-3 text-xs">
              {chatMessages.map((m, i) => (
                <div key={i} className={`flex ${cyChatRowClass(m.from)}`}>
                  <div
                    className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl leading-relaxed ${cyChatBubbleClass(
                      m.from,
                    )}`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            <form
              onSubmit={handleChatSend}
              className="cy-bg-white p-3 border-t cy-border flex gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={CY_STRINGS.chatPlaceholder}
                className="cy-search-input flex-1 h-10 px-3 rounded-full text-xs"
              />
              <button
                type="submit"
                className="cy-bg-gold-ink w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                aria-label={CY_STRINGS.sendAria}
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setChatOpen(true)}
            className="cy-chat-fab h-12 px-5 rounded-full text-xs font-bold shadow-xl flex items-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4 cy-text-gold" />
            <span>{CY_STRINGS.chatFabLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
}
