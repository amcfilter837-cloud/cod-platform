import React, { useEffect, useMemo, useState } from "react";
import ProductActionButtons from "@/theme/components/checkout/ProductActionButtons";
import { triggerPartixQuickOrder } from "@/theme/components/checkout/PartixCheckoutProvider";
import {
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Heart,
  Leaf,
  Mail,
  Minus,
  Phone,
  Play,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  Truck,
  User,
  Wand2,
  X,
} from "lucide-react";
import {
  DM_ANNOUNCEMENTS,
  DM_BRAND,
  DM_BUNDLE_TIERS,
  DM_DOMICILE_FEE_DZD,
  DM_EMAIL,
  DM_FAQS,
  DM_HOTSPOTS,
  DM_LABELS,
  DM_PHONE,
  DM_PRODUCTS,
  DM_STOPDESK_FEE_DZD,
  DM_SVG_BLUSH,
  DM_SVG_BLUSH_DARK,
  DM_SVG_BRISTLE,
  DM_SVG_BRISTLE_STROKE,
  DM_SVG_FERRULE,
  DM_SVG_FONT,
  DM_SVG_GLOSS,
  DM_SVG_ROTATE_BOTTLE,
  DM_SVG_ROTATE_BRUSH,
  DM_SVG_SHADOW,
  DM_SVG_WHITE,
  DM_TESTIMONIALS,
  DM_TOPICS,
  DM_TRUST_ITEMS,
  DM_USD_TO_DZD,
  dmBundleTierLabel,
  dmCartHeading,
  dmCheckClass,
  dmDeliveryRow,
  dmDestination,
  dmFaqChevronClass,
  dmFormatDzd,
  dmFormatMoney,
  dmGetWilayas,
  dmHotspotClass,
  dmHotspotStyle,
  dmIsValidDzPhone,
  dmKitCtaText,
  dmKitHeading,
  dmKitRowClass,
  dmKitSub,
  dmLoadCart,
  dmModeClass,
  dmNavClass,
  dmOrderRef,
  dmPillClass,
  dmProgressStyle,
  dmRatingText,
  dmReviewCountText,
  dmSaveCart,
  dmTierPriceUsd,
  dmWilayaLabel,
  type DmBundleTier,
  type DmCartItem,
  type DmConfirmedOrder,
  type DmCurrency,
  type DmDeliveryType,
  type DmPaymentMode,
  type DmProduct,
  type DmProductType,
  type DmView,
} from "@/theme/showcases/domiye-data";
import "@/theme/styles/domiye.css";

interface ProductIllustrationProps {
  type: DmProductType;
  className?: string;
}

function ProductIllustration({
  type,
  className = "w-24 h-24",
}: ProductIllustrationProps) {
  if (type === "brush") {
    return (
      <svg viewBox="0 0 120 180" className={className} fill="none">
        <ellipse cx="60" cy="168" rx="22" ry="5" fill={DM_SVG_SHADOW} fillOpacity="0.1" />
        <path
          d="M42 42 Q60 12 78 42 L74 62 L46 62 Z"
          fill={DM_SVG_BRISTLE}
          stroke={DM_SVG_BRISTLE_STROKE}
          strokeWidth="1.5"
        />
        <rect x="46" y="60" width="28" height="22" rx="3" fill={DM_SVG_FERRULE} />
        <path d="M47 82 L73 82 L68 160 Q60 166 52 160 Z" fill={DM_SVG_BLUSH} />
        <text
          x="60"
          y="128"
          textAnchor="middle"
          fontSize="7"
          fontWeight="700"
          letterSpacing="1.8"
          fill={DM_SVG_WHITE}
          transform={DM_SVG_ROTATE_BRUSH}
          fontFamily={DM_SVG_FONT}
        >
          {DM_BRAND.toUpperCase()}
        </text>
      </svg>
    );
  }

  if (type === "gloss") {
    return (
      <svg viewBox="0 0 120 180" className={className} fill="none">
        <ellipse cx="60" cy="168" rx="20" ry="5" fill={DM_SVG_SHADOW} fillOpacity="0.1" />
        <rect x="47" y="28" width="26" height="44" rx="4" fill={DM_SVG_SHADOW} />
        <rect
          x="43"
          y="72"
          width="34"
          height="88"
          rx="10"
          fill={DM_SVG_GLOSS}
          stroke={DM_SVG_BLUSH}
          strokeWidth="1.5"
        />
        <rect x="49" y="84" width="6" height="62" rx="3" fill={DM_SVG_WHITE} fillOpacity="0.45" />
        <text
          x="60"
          y="124"
          textAnchor="middle"
          fontSize="8"
          fontWeight="700"
          letterSpacing="1"
          fill={DM_SVG_SHADOW}
          fontFamily={DM_SVG_FONT}
        >
          {DM_BRAND.toUpperCase()}
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 140 190" className={className} fill="none">
      <ellipse cx="70" cy="176" rx="30" ry="6" fill={DM_SVG_SHADOW} fillOpacity="0.12" />
      <path d="M52 38 L88 38 L84 62 L56 62 Z" fill={DM_SVG_BLUSH_DARK} />
      <path d="M50 38 Q70 20 92 32 L88 38 Z" fill={DM_SVG_BLUSH} />
      <rect x="44" y="60" width="52" height="112" rx="14" fill={DM_SVG_BLUSH} />
      <rect x="52" y="74" width="8" height="84" rx="4" fill={DM_SVG_WHITE} fillOpacity="0.35" />
      <text
        x="70"
        y="120"
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        letterSpacing="2"
        fill={DM_SVG_WHITE}
        transform={DM_SVG_ROTATE_BOTTLE}
        fontFamily={DM_SVG_FONT}
      >
        {DM_BRAND.toUpperCase()}
      </text>
    </svg>
  );
}

export default function DomiyeShowcase() {
  const wilayas = useMemo(() => dmGetWilayas("en"), []);

  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [currency, setCurrency] = useState<DmCurrency>("USD");
  const [activeView, setActiveView] = useState<DmView>("home");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [kitIds, setKitIds] = useState<string[]>(["foundation", "brush"]);
  const [activeHotspotId, setActiveHotspotId] = useState("hs-2");
  const [detailProduct, setDetailProduct] = useState<DmProduct | null>(null);
  const [bundleTier, setBundleTier] = useState<DmBundleTier>(2);
  const [contactTopic, setContactTopic] = useState("Order Help");
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const [cart, setCart] = useState<DmCartItem[]>(() => dmLoadCart());
  useEffect(() => {
    dmSaveCart(cart);
  }, [cart]);

  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentMode, setPaymentMode] = useState<DmPaymentMode>("cod");
  const [deliveryType, setDeliveryType] = useState<DmDeliveryType>("domicile");
  const [wilayaCode, setWilayaCode] = useState("16");
  const [commune, setCommune] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [address, setAddress] = useState("");
  const [orderConfirmed, setOrderConfirmed] = useState<DmConfirmedOrder | null>(
    null,
  );

  const selectedWilaya = useMemo(
    () => wilayas.find((w) => w.code === wilayaCode) ?? wilayas[0],
    [wilayas, wilayaCode],
  );

  useEffect(() => {
    setCommune(selectedWilaya?.communes?.[0] ?? "");
  }, [selectedWilaya]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setAnnouncementIdx((prev) => (prev + 1) % DM_ANNOUNCEMENTS.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, []);

  const kitItems = DM_PRODUCTS.filter((p) => kitIds.includes(p.id));
  const kitRawTotal = kitItems.reduce((sum, p) => sum + p.priceUSD, 0);
  const kitDiscountRate = kitItems.length >= 2 ? 0.15 : 0;
  const kitFinalUSD = kitRawTotal * (1 - kitDiscountRate);

  const toggleKitItem = (id: string) => {
    setKitIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const addItemToCart = (
    product: DmProduct,
    qty = 1,
    unitPriceUSD = product.priceUSD,
    tierLabel = DM_LABELS.singleLabel,
  ) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.id === product.id && i.tierLabel === tierLabel,
      );
      if (idx >= 0) {
        return prev.map((i, k) => (k === idx ? { ...i, qty: i.qty + qty } : i));
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          priceUSD: unitPriceUSD,
          type: product.type,
          qty,
          tierLabel,
        },
      ];
    });
    setCartOpen(true);
  };

  const addKitToCart = () => {
    if (kitItems.length === 0) return;
    const multiplier = 1 - kitDiscountRate;
    const label =
      kitDiscountRate > 0 ? DM_LABELS.kitTierLabel : DM_LABELS.singleLabel;
    setCart((prev) => {
      const next = [...prev];
      kitItems.forEach((product) => {
        const unit = Number((product.priceUSD * multiplier).toFixed(2));
        const idx = next.findIndex(
          (i) => i.id === product.id && i.tierLabel === label,
        );
        if (idx >= 0) {
          next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        } else {
          next.push({
            id: product.id,
            name: product.name,
            priceUSD: unit,
            type: product.type,
            qty: 1,
            tierLabel: label,
          });
        }
      });
      return next;
    });
    setCartOpen(true);
  };

  const updateCartQty = (id: string, tierLabel: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.id === id && i.tierLabel === tierLabel
            ? { ...i, qty: i.qty + delta }
            : i,
        )
        .filter((i) => i.qty > 0),
    );
  };

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const subtotalUSD = cart.reduce((s, i) => s + i.priceUSD * i.qty, 0);
  const subtotalDZD = Math.round(subtotalUSD * DM_USD_TO_DZD);
  const shippingDZD =
    cart.length === 0
      ? 0
      : deliveryType === "domicile"
        ? DM_DOMICILE_FEE_DZD
        : DM_STOPDESK_FEE_DZD;
  const totalDZD = subtotalDZD + shippingDZD;

  const activeHotspot =
    DM_HOTSPOTS.find((h) => h.id === activeHotspotId) ?? DM_HOTSPOTS[0];
  const hotspotProduct =
    DM_PRODUCTS.find((p) => p.id === activeHotspot.productId) ?? DM_PRODUCTS[0];

  const handleCheckoutSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPhoneError("");
    if (paymentMode === "cod" && !dmIsValidDzPhone(phone)) {
      setPhoneError(DM_LABELS.phoneErr);
      return;
    }
    const modeText =
      deliveryType === "domicile" ? DM_LABELS.domicile : DM_LABELS.stopDesk;
    setOrderConfirmed({
      ref: dmOrderRef(),
      name: fullName.trim(),
      phone: phone.trim(),
      destination:
        paymentMode === "cod"
          ? dmDestination(dmWilayaLabel(selectedWilaya), commune, modeText)
          : address.trim(),
      total:
        paymentMode === "cod"
          ? dmFormatDzd(totalDZD)
          : dmFormatMoney(subtotalUSD, currency),
    });
  };

  const openDetailModal = (product: DmProduct) => {
    setDetailProduct(product);
    setBundleTier(2);
  };

  const jumpHomeSection = (sectionId: string) => {
    setActiveView("home");
    window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
    }, 40);
  };

  return (
    <div
      data-theme-binding="theme-03"
      className="dm-shell min-h-screen antialiased overflow-x-hidden"
    >
      <div className="dm-bar-dark h-9 px-4 flex items-center justify-between text-[10px] sm:text-[11px] tracking-[0.12em] uppercase">
        <button
          type="button"
          onClick={() =>
            setAnnouncementIdx(
              (i) => (i - 1 + DM_ANNOUNCEMENTS.length) % DM_ANNOUNCEMENTS.length,
            )
          }
          aria-label={DM_LABELS.prevAnnouncement}
          className="hover:opacity-70"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
        <p className="truncate px-2 font-medium">
          {DM_ANNOUNCEMENTS[announcementIdx]}
        </p>
        <button
          type="button"
          onClick={() =>
            setAnnouncementIdx((i) => (i + 1) % DM_ANNOUNCEMENTS.length)
          }
          aria-label={DM_LABELS.nextAnnouncement}
          className="hover:opacity-70"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <header className="dm-header sticky top-0 z-40 backdrop-blur">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveView("home")}
            className="dm-serif text-2xl sm:text-[26px] font-bold italic tracking-tight shrink-0 min-h-[44px]"
          >
            {DM_BRAND}
          </button>

          <nav className="hidden lg:flex items-center gap-7">
            <button
              type="button"
              onClick={() => jumpHomeSection("dm-glow-kit")}
              className={dmNavClass(false)}
            >
              {DM_LABELS.shopAll}
            </button>
            <button
              type="button"
              onClick={() => jumpHomeSection("dm-get-the-glow")}
              className={dmNavClass(false)}
            >
              {DM_LABELS.bestSellers}
            </button>
            <button
              type="button"
              onClick={() => jumpHomeSection("dm-reviews")}
              className={dmNavClass(false)}
            >
              {DM_LABELS.newArrivals}
            </button>
            <button
              type="button"
              onClick={() => setActiveView("about")}
              className={dmNavClass(activeView === "about")}
            >
              {DM_LABELS.about}
            </button>
            <button
              type="button"
              onClick={() => setActiveView("contact")}
              className={dmNavClass(activeView === "contact")}
            >
              {DM_LABELS.contact}
            </button>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {searchOpen ? (
              <div className="dm-search-pill flex items-center h-9 px-3 rounded-full">
                <Search className="w-3.5 h-3.5 me-2" />
                <input
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={DM_LABELS.searchPlaceholder}
                  className="bg-transparent text-xs outline-none w-24 sm:w-32"
                />
                <button
                  type="button"
                  aria-label={DM_LABELS.closeAria}
                  onClick={() => setSearchOpen(false)}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="dm-search-pill hidden sm:flex items-center gap-2 h-9 px-4 rounded-full text-[11px]"
              >
                <Search className="w-3.5 h-3.5" />
                <span>{DM_LABELS.search}</span>
              </button>
            )}

            <button
              type="button"
              dir="ltr"
              onClick={() => setCurrency((c) => (c === "USD" ? "DZD" : "USD"))}
              className="dm-chip h-9 px-2.5 rounded-full text-[10px] font-bold tracking-wider tabular-nums"
            >
              {currency}
            </button>

            <button
              type="button"
              onClick={() => setActiveView("contact")}
              className="hidden md:flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.1em] uppercase hover:opacity-70 min-h-[44px]"
            >
              <User className="w-3.5 h-3.5" />
              <span>{DM_LABELS.myAccount}</span>
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.1em] uppercase min-h-[44px]"
            >
              <span>{DM_LABELS.cart}</span>
              <span className="dm-bar-dark w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {activeView === "home" && (
        <main>
          <section className="dm-hero relative overflow-hidden">
            <div className="max-w-[1440px] mx-auto px-6 sm:px-12 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 items-center gap-10">
              <div className="lg:col-span-5 space-y-5 z-10">
                <div className="dm-review-pill inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full text-[11px]">
                  <div className="flex -space-x-1.5">
                    <span className="dm-avatar-1 w-5 h-5 rounded-full inline-block" />
                    <span className="dm-avatar-2 w-5 h-5 rounded-full inline-block" />
                    <span className="dm-avatar-3 w-5 h-5 rounded-full inline-block" />
                  </div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-current" />
                    ))}
                  </div>
                  <span className="font-semibold tabular-nums">
                    {DM_LABELS.heroRating}
                  </span>
                  <span className="dm-muted">{DM_LABELS.heroReviews}</span>
                </div>

                <h1 className="dm-serif text-4xl sm:text-5xl lg:text-[56px] leading-[1.05] tracking-tight">
                  {DM_LABELS.heroTitle}
                </h1>

                <p className="dm-subtle text-sm max-w-md leading-relaxed">
                  {DM_LABELS.heroSubtitle}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => openDetailModal(DM_PRODUCTS[0])}
                    className="dm-btn-primary h-12 px-8 text-[11px] font-bold tracking-[0.14em] uppercase transition-colors"
                  >
                    {DM_LABELS.heroCta}
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpHomeSection("dm-glow-kit")}
                    className="dm-link-hover min-h-[44px] text-xs font-semibold tracking-wider uppercase underline underline-offset-4"
                  >
                    {DM_LABELS.heroSecondary}
                  </button>
                </div>
              </div>

              <div className="lg:col-span-4 flex items-center justify-center relative">
                <div className="dm-hero-halo w-64 h-64 sm:w-80 sm:h-80 rounded-full flex items-center justify-center shadow-inner">
                  <ProductIllustration
                    type="bottle"
                    className="w-44 h-56 drop-shadow-2xl"
                  />
                </div>
              </div>

              <div className="lg:col-span-3 flex lg:justify-end">
                <div className="dm-card-white rounded-xl p-5 shadow-sm max-w-xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-current" />
                      ))}
                    </div>
                    <span className="dm-subtle text-[10px] uppercase tracking-wider">
                      {DM_LABELS.verified}
                    </span>
                  </div>
                  <p className="dm-serif text-sm font-bold">
                    {DM_LABELS.heroQuote}
                  </p>
                  <p className="dm-subtle text-xs leading-relaxed">
                    {DM_LABELS.heroQuoteBody}
                  </p>
                  <p className="text-[11px] font-semibold pt-1">
                    {DM_LABELS.heroQuoteAuthor}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <div className="dm-bar-dark py-3.5 px-4 overflow-x-auto">
            <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-6 text-[11px] font-medium tracking-wider uppercase whitespace-nowrap">
              {DM_TRUST_ITEMS.map((item, idx) => (
                <span key={idx} className="flex items-center gap-2">
                  <Sparkles className="dm-blush-text w-3 h-3" />
                  <span>{item}</span>
                </span>
              ))}
            </div>
          </div>

          <section
            id="dm-glow-kit"
            className="max-w-[1440px] mx-auto px-6 sm:px-12 py-16 sm:py-20"
          >
            <div className="dm-card-white grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden">
              <div className="dm-surface-card lg:col-span-6 relative p-10 flex flex-col items-center justify-center min-h-[380px]">
                <span className="dm-bar-dark absolute top-5 start-5 text-[10px] font-bold tracking-[0.14em] uppercase px-3 py-1">
                  {DM_LABELS.save15}
                </span>
                <div className="flex items-end justify-center gap-2 sm:gap-4">
                  <ProductIllustration type="bottle" className="w-36 h-48 -rotate-6" />
                  <ProductIllustration type="brush" className="w-24 h-40 rotate-6" />
                  <ProductIllustration type="gloss" className="w-24 h-40 -rotate-3" />
                </div>
              </div>

              <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between space-y-6">
                <div>
                  <p className="dm-subtle text-[10px] font-bold tracking-[0.16em] uppercase">
                    {DM_LABELS.bundleEyebrow}
                  </p>
                  <h2 className="dm-serif text-3xl sm:text-4xl mt-1">
                    {DM_LABELS.kitTitle}
                  </h2>
                  <p className="dm-subtle text-xs sm:text-sm mt-2">
                    {DM_LABELS.kitSubtitle}
                  </p>
                </div>

                <div className="space-y-3">
                  {DM_PRODUCTS.slice(0, 3).map((product) => {
                    const checked = kitIds.includes(product.id);
                    return (
                      <button
                        type="button"
                        key={product.id}
                        onClick={() => toggleKitItem(product.id)}
                        className={dmKitRowClass(checked)}
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="dm-surface-card w-12 h-14 rounded-lg flex items-center justify-center shrink-0">
                            <ProductIllustration
                              type={product.type}
                              className="w-10 h-12"
                            />
                          </div>
                          <div>
                            <p className="text-xs font-bold uppercase tracking-wider">
                              {product.name}
                            </p>
                            <p className="dm-subtle text-[11px] mt-0.5 tabular-nums">
                              {dmKitSub(
                                dmFormatMoney(product.priceUSD, currency),
                                product.subtitle,
                              )}
                            </p>
                          </div>
                        </div>

                        <div className={dmCheckClass(checked)}>
                          {checked && <Check className="w-3.5 h-3.5" />}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="dm-border space-y-3 pt-2 border-t">
                  <div className="flex justify-between text-[11px] font-semibold">
                    <span>{dmKitHeading(kitItems.length)}</span>
                    <span className={kitDiscountRate > 0 ? "dm-blush-text" : "dm-subtle"}>
                      {kitDiscountRate > 0
                        ? DM_LABELS.kitApplied
                        : DM_LABELS.kitLocked}
                    </span>
                  </div>
                  <div className="dm-progress-track w-full h-1.5 rounded-full overflow-hidden">
                    <div
                      className="dm-progress-fill h-full transition-all duration-300"
                      style={dmProgressStyle(kitItems.length)}
                    />
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-bold uppercase tracking-wider">
                      {DM_LABELS.totalLabel}
                    </span>
                    <div className="flex items-center gap-2 tabular-nums">
                      {kitDiscountRate > 0 && (
                        <span
                          dir="ltr"
                          className="dm-subtle text-xs line-through"
                        >
                          {dmFormatMoney(kitRawTotal, currency)}
                        </span>
                      )}
                      <span dir="ltr" className="text-base font-bold">
                        {dmFormatMoney(kitFinalUSD, currency)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={addKitToCart}
                    disabled={kitItems.length === 0}
                    className="dm-btn-primary w-full h-12 text-xs font-bold tracking-[0.14em] uppercase disabled:opacity-40 transition-colors"
                  >
                    {dmKitCtaText(
                      DM_LABELS.addKitCta,
                      dmFormatMoney(kitFinalUSD, currency),
                    )}
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section id="dm-get-the-glow" className="dm-glow-band py-16 sm:py-20">
            <div className="max-w-[1440px] mx-auto px-6 sm:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-4 space-y-4">
                <p className="dm-subtle text-[10px] font-bold tracking-[0.16em] uppercase">
                  {DM_LABELS.shopLookEyebrow}
                </p>
                <h2 className="dm-serif text-3xl sm:text-4xl">
                  {DM_LABELS.glowTitle}
                </h2>
                <p className="dm-subtle text-xs sm:text-sm leading-relaxed">
                  {DM_LABELS.glowSubtitle}
                </p>
              </div>

              <div className="dm-card-white lg:col-span-8 relative rounded-2xl p-8 sm:p-12 min-h-[380px] flex items-center justify-center">
                <div className="flex items-center justify-center gap-6 sm:gap-12">
                  <ProductIllustration type="bottle" className="w-32 h-44" />
                  <ProductIllustration type="brush" className="w-24 h-44" />
                  <ProductIllustration type="gloss" className="w-24 h-40" />
                </div>

                {DM_HOTSPOTS.map((hs, idx) => (
                  <button
                    type="button"
                    key={hs.id}
                    onClick={() => setActiveHotspotId(hs.id)}
                    style={dmHotspotStyle(hs.x, hs.y)}
                    aria-label={hs.label}
                    className={dmHotspotClass(activeHotspotId === hs.id)}
                  >
                    {idx + 1}
                  </button>
                ))}

                <div className="dm-card-white absolute bottom-5 end-5 rounded-xl p-3.5 shadow-lg flex items-center gap-3.5 max-w-[260px]">
                  <div className="dm-surface-card w-12 h-14 rounded-lg flex items-center justify-center shrink-0">
                    <ProductIllustration
                      type={hotspotProduct.type}
                      className="w-9 h-12"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold truncate">
                      {hotspotProduct.name}
                    </p>
                    <p dir="ltr" className="dm-subtle text-[11px] tabular-nums">
                      {dmFormatMoney(hotspotProduct.priceUSD, currency)}
                    </p>
                    <div className="flex items-center gap-3 mt-1.5">
                      <button
                        type="button"
                        onClick={() => addItemToCart(hotspotProduct)}
                        className="text-[10px] font-bold uppercase tracking-wider underline underline-offset-2"
                      >
                        {DM_LABELS.addToCartArrow}
                      </button>
                      <button
                        type="button"
                        onClick={() => openDetailModal(hotspotProduct)}
                        className="dm-subtle text-[10px] hover:opacity-75"
                      >
                        {DM_LABELS.details}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section
            id="dm-reviews"
            className="max-w-[1440px] mx-auto px-6 sm:px-12 py-16 sm:py-20 space-y-10"
          >
            <div className="dm-border flex items-end justify-between border-b pb-4">
              <h2 className="dm-serif text-3xl sm:text-4xl">
                {DM_LABELS.resultsTitle}
              </h2>
              <span className="dm-subtle text-xs hidden sm:inline">
                {DM_LABELS.resultsAvg}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {DM_TESTIMONIALS.map((card, i) =>
                card.type === "video" ? (
                  <div
                    key={i}
                    className="dm-video-card rounded-xl relative h-80 p-5 flex flex-col justify-between overflow-hidden group cursor-pointer"
                  >
                    <span className="dm-glass-pill self-start text-[9px] font-bold tracking-[0.14em] px-2.5 py-1 rounded-full">
                      {card.tag}
                    </span>
                    <div className="dm-glass-pill w-12 h-12 rounded-full flex items-center justify-center self-center group-hover:scale-110 transition-transform">
                      <Play className="w-4 h-4 fill-current ms-0.5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">{card.title}</p>
                      <p className="dm-muted text-[11px]">{card.caption}</p>
                    </div>
                  </div>
                ) : (
                  <div
                    key={i}
                    className="dm-card-muted rounded-xl h-80 p-6 flex flex-col justify-center items-center text-center space-y-3"
                  >
                    <div className="flex gap-0.5">
                      {Array.from({ length: card.stars ?? 5 }).map((_, s) => (
                        <Star key={s} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <h3 className="dm-serif text-base font-bold">
                      {card.headline}
                    </h3>
                    <p className="dm-muted text-xs leading-relaxed">
                      {card.body}
                    </p>
                    <p className="text-[11px] font-bold pt-1">{card.author}</p>
                  </div>
                ),
              )}
            </div>
          </section>
        </main>
      )}

      {activeView === "about" && (
        <main className="max-w-[1440px] mx-auto px-6 sm:px-12 py-16 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="dm-subtle text-[10px] font-bold tracking-[0.16em] uppercase">
                {DM_LABELS.aboutEyebrow}
              </p>
              <h1 className="dm-serif text-4xl sm:text-5xl leading-tight">
                {DM_LABELS.aboutTitle}
              </h1>
              <p className="dm-subtle text-sm leading-relaxed max-w-lg">
                {DM_LABELS.aboutBody}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveView("home")}
                  className="dm-btn-primary h-11 px-7 text-[11px] font-bold tracking-[0.14em] uppercase"
                >
                  {DM_LABELS.shopBestsellers}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView("contact")}
                  className="dm-btn-outline h-11 px-7 text-[11px] font-bold tracking-[0.14em] uppercase"
                >
                  {DM_LABELS.contactUs}
                </button>
              </div>
            </div>
            <div className="dm-surface-card lg:col-span-6 rounded-2xl p-12 flex items-center justify-center min-h-[360px]">
              <ProductIllustration
                type="bottle"
                className="w-48 h-60 drop-shadow-xl"
              />
            </div>
          </div>
        </main>
      )}

      {activeView === "contact" && (
        <main className="max-w-[1440px] mx-auto px-6 sm:px-12 py-16 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="dm-subtle text-[10px] font-bold tracking-[0.16em] uppercase">
                  {DM_LABELS.contactEyebrow}
                </p>
                <h1 className="dm-serif text-4xl mt-1">
                  {DM_LABELS.contactTitle}
                </h1>
                <p className="dm-subtle text-sm mt-2">
                  {DM_LABELS.contactSubtitle}
                </p>
              </div>

              <div className="dm-border divide-y border-y text-xs">
                <div className="dm-border py-4 flex items-center gap-3">
                  <Mail className="dm-subtle w-4 h-4" />
                  <div>
                    <p className="dm-subtle font-bold uppercase tracking-wider text-[10px]">
                      {DM_LABELS.emailUs}
                    </p>
                    <p dir="ltr" className="font-medium mt-0.5">
                      {DM_EMAIL}
                    </p>
                  </div>
                </div>
                <div className="dm-border py-4 flex items-center gap-3">
                  <Phone className="dm-subtle w-4 h-4" />
                  <div>
                    <p className="dm-subtle font-bold uppercase tracking-wider text-[10px]">
                      {DM_LABELS.callUs}
                    </p>
                    <p dir="ltr" className="font-medium mt-0.5 tabular-nums">
                      {DM_PHONE}
                    </p>
                  </div>
                </div>
                <div className="dm-border py-4 flex items-center gap-3">
                  <Clock className="dm-subtle w-4 h-4" />
                  <div>
                    <p className="dm-subtle font-bold uppercase tracking-wider text-[10px]">
                      {DM_LABELS.hoursLabel}
                    </p>
                    <p className="font-medium mt-0.5">{DM_LABELS.hoursVal}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="dm-card-muted lg:col-span-7 rounded-2xl p-8">
              <h2 className="dm-serif text-2xl mb-5">
                {DM_LABELS.sendMessageTitle}
              </h2>
              {contactSubmitted ? (
                <div className="py-10 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 mx-auto" />
                  <p className="font-bold text-sm">{DM_LABELS.messageSent}</p>
                  <p className="dm-subtle text-xs">
                    {DM_LABELS.messageSentSub}
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setContactSubmitted(true);
                  }}
                  className="space-y-4 text-xs"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      required
                      placeholder={DM_LABELS.fullNamePlaceholder}
                      className="dm-input h-11 px-3 rounded-md outline-none"
                    />
                    <input
                      required
                      type="email"
                      placeholder={DM_LABELS.emailPlaceholder}
                      className="dm-input h-11 px-3 rounded-md outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {DM_TOPICS.map((topic) => (
                      <button
                        type="button"
                        key={topic}
                        onClick={() => setContactTopic(topic)}
                        className={`${dmPillClass(contactTopic === topic)} min-h-[38px] px-3.5 rounded-full text-[11px] font-semibold transition-colors`}
                      >
                        {topic}
                      </button>
                    ))}
                  </div>
                  <textarea
                    required
                    rows={4}
                    placeholder={DM_LABELS.messagePlaceholder}
                    className="dm-input w-full p-3 rounded-md outline-none"
                  />
                  <button
                    type="submit"
                    className="dm-btn-primary h-11 px-8 text-[11px] font-bold tracking-[0.14em] uppercase"
                  >
                    {DM_LABELS.sendBtn}
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="dm-border grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 border-t">
            <div className="lg:col-span-4">
              <p className="dm-subtle text-[10px] font-bold tracking-[0.16em] uppercase">
                {DM_LABELS.helpEyebrow}
              </p>
              <h2 className="dm-serif text-3xl mt-1">{DM_LABELS.faqTitle}</h2>
            </div>
            <div className="dm-border lg:col-span-8 divide-y border-y">
              {DM_FAQS.map((faq, idx) => (
                <div key={idx} className="dm-border py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                    className="w-full min-h-[44px] flex items-center justify-between text-start text-sm font-semibold"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={dmFaqChevronClass(openFaq === idx)} />
                  </button>
                  {openFaq === idx && (
                    <p className="dm-subtle text-xs leading-relaxed mt-2.5">
                      {faq.a}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </main>
      )}

      {detailProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setDetailProduct(null)}
            className="dm-overlay-55 absolute inset-0 backdrop-blur-sm"
          />
          <div className="dm-card-white relative rounded-2xl w-full max-w-4xl max-h-[92vh] overflow-y-auto grid grid-cols-1 md:grid-cols-12 shadow-2xl">
            <button
              type="button"
              aria-label={DM_LABELS.closeAria}
              onClick={() => setDetailProduct(null)}
              className="dm-surface-card absolute top-4 end-4 z-10 w-10 h-10 rounded-full flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="dm-surface-card md:col-span-6 p-10 flex items-center justify-center relative">
              <div className="dm-award-badge w-24 h-24 rounded-full flex flex-col items-center justify-center text-center p-2 absolute top-6 end-6 shadow-md">
                <Award className="w-4 h-4 mb-0.5" />
                <span className="text-[8px] font-bold leading-tight uppercase tracking-wider">
                  {detailProduct.award}
                </span>
              </div>
              <ProductIllustration
                type={detailProduct.type}
                className="w-48 h-64 drop-shadow-xl"
              />
            </div>

            <div className="md:col-span-6 p-7 sm:p-9 space-y-5">
              <div className="flex items-center gap-2 text-xs">
                <span className="dm-bar-dark text-[9px] font-bold uppercase tracking-wider px-2.5 py-1">
                  {detailProduct.badge}
                </span>
                <span className="font-semibold tabular-nums">
                  {dmRatingText(detailProduct.rating)}
                </span>
                <span className="dm-subtle tabular-nums">
                  {dmReviewCountText(
                    detailProduct.reviews,
                    DM_LABELS.reviewsSuffix,
                  )}
                </span>
              </div>

              <div>
                <h2 className="dm-serif text-3xl">{detailProduct.name}</h2>
                <p className="dm-subtle text-xs leading-relaxed mt-2">
                  {detailProduct.description}
                </p>
              </div>

              <div className="dm-border dm-body grid grid-cols-2 gap-2.5 text-[11px] font-medium py-2 border-y">
                <span className="flex items-center gap-1.5">
                  <Wand2 className="w-3.5 h-3.5" /> {DM_LABELS.featAdjust}
                </span>
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> {DM_LABELS.featBlend}
                </span>
                <span className="flex items-center gap-1.5">
                  <Leaf className="w-3.5 h-3.5" /> {DM_LABELS.featClean}
                </span>
                <span className="flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5" /> {DM_LABELS.featCruelty}
                </span>
              </div>

              <div className="space-y-2">
                {DM_BUNDLE_TIERS.map((opt) => {
                  const selected = bundleTier === opt.tier;
                  const total = dmTierPriceUsd(detailProduct, opt.tier);
                  return (
                    <button
                      type="button"
                      key={opt.tier}
                      onClick={() => setBundleTier(opt.tier)}
                      className={dmKitRowClass(selected)}
                    >
                      <div>
                        <span className="text-xs font-bold">{opt.title}</span>
                        {opt.badge && (
                          <span className="dm-bar-dark ms-2 text-[9px] font-bold uppercase px-2 py-0.5 rounded-full">
                            {opt.badge}
                          </span>
                        )}
                        <p className="dm-subtle text-[11px]">{opt.note}</p>
                      </div>
                      <span dir="ltr" className="text-xs font-bold tabular-nums">
                        {dmFormatMoney(total, currency)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <ProductActionButtons
                locale="en"
                addLabel={dmKitCtaText(
                  DM_LABELS.addToCart,
                  dmFormatMoney(
                    dmTierPriceUsd(detailProduct, bundleTier),
                    currency,
                  ),
                )}
                onAddToCart={(qty) => {
                  const total = dmTierPriceUsd(detailProduct, bundleTier);
                  for (let i = 0; i < qty; i += 1) {
                    addItemToCart(
                      detailProduct,
                      bundleTier,
                      Number((total / bundleTier).toFixed(2)),
                      dmBundleTierLabel(bundleTier),
                    );
                  }
                  setDetailProduct(null);
                }}
                onOrderNow={(qty) => {
                  const totalUsd = dmTierPriceUsd(detailProduct, bundleTier);
                  const item = {
                    productId: detailProduct.id,
                    title: detailProduct.name,
                    variant: dmBundleTierLabel(bundleTier),
                    unitPriceDzd: Math.round(totalUsd * DM_USD_TO_DZD),
                    qty,
                  };
                  setDetailProduct(null);
                  triggerPartixQuickOrder([item]);
                }}
              />

              <p className="dm-subtle text-[11px] flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5" />
                <span>{DM_LABELS.etaNote}</span>
              </p>
            </div>
          </div>
        </div>
      )}

      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            onClick={() => setCartOpen(false)}
            className="dm-overlay-45 absolute inset-0"
          />
          <aside className="dm-card-white relative w-full max-w-md h-full flex flex-col shadow-2xl">
            <div className="dm-border p-5 border-b flex items-center justify-between">
              <h3 className="font-bold text-sm uppercase tracking-wider">
                {dmCartHeading(DM_LABELS.cart, cartCount)}
              </h3>
              <button
                type="button"
                aria-label={DM_LABELS.closeAria}
                onClick={() => setCartOpen(false)}
                className="w-10 h-10 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <p className="dm-subtle text-xs text-center py-16">
                  {DM_LABELS.emptyBag}
                </p>
              ) : (
                cart.map((item) => (
                  <div
                    key={`${item.id}-${item.tierLabel}`}
                    className="dm-border flex gap-3.5 pb-4 border-b"
                  >
                    <div className="dm-surface-card w-16 h-20 rounded-lg flex items-center justify-center shrink-0">
                      <ProductIllustration
                        type={item.type}
                        className="w-12 h-16"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold truncate">{item.name}</p>
                      <p className="dm-subtle text-[11px]">{item.tierLabel}</p>
                      <div className="flex items-center justify-between mt-2.5">
                        <div className="dm-border flex items-center border rounded">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQty(item.id, item.tierLabel, -1)
                            }
                            className="w-8 h-8 flex items-center justify-center"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQty(item.id, item.tierLabel, 1)
                            }
                            className="w-8 h-8 flex items-center justify-center"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            dir="ltr"
                            className="text-xs font-bold tabular-nums"
                          >
                            {dmFormatMoney(item.priceUSD * item.qty, currency)}
                          </span>
                          <button
                            type="button"
                            aria-label={DM_LABELS.closeAria}
                            onClick={() =>
                              updateCartQty(item.id, item.tierLabel, -item.qty)
                            }
                            className="dm-subtle p-1"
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
              <div className="dm-border p-5 border-t space-y-3">
                <div className="flex justify-between text-xs font-bold">
                  <span>{DM_LABELS.subtotal}</span>
                  <span dir="ltr" className="tabular-nums">
                    {dmFormatMoney(subtotalUSD, currency)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    setOrderConfirmed(null);
                    setPhoneError("");
                    setCheckoutOpen(true);
                  }}
                  className="dm-btn-primary w-full h-12 text-xs font-bold tracking-[0.14em] uppercase"
                >
                  {DM_LABELS.proceedCheckout}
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
            className="dm-overlay-55 absolute inset-0 backdrop-blur-sm"
          />
          <div className="dm-card-white relative rounded-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto p-6 shadow-2xl">
            {orderConfirmed ? (
              <div className="text-center py-6 space-y-4">
                <CheckCircle2 className="w-12 h-12 mx-auto" />
                <h3 className="dm-serif text-2xl">
                  {DM_LABELS.orderConfirmed}
                </h3>
                <p dir="ltr" className="dm-subtle text-xs tabular-nums">
                  {DM_LABELS.referenceLabel}: {orderConfirmed.ref}
                </p>
                <div className="dm-surface-card rounded-xl p-4 text-xs text-start space-y-1.5">
                  <p>
                    {DM_LABELS.customerLabel}:{" "}
                    <strong>{orderConfirmed.name}</strong>
                  </p>
                  <p>
                    {DM_LABELS.phoneLabel}:{" "}
                    <strong dir="ltr" className="tabular-nums">
                      {orderConfirmed.phone}
                    </strong>
                  </p>
                  <p>
                    {DM_LABELS.destinationLabel}:{" "}
                    <strong>{orderConfirmed.destination}</strong>
                  </p>
                  <p className="dm-border pt-2 border-t font-bold flex justify-between text-sm">
                    <span>{DM_LABELS.totalLabel}</span>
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
                  className="dm-btn-primary h-11 px-8 text-xs font-bold uppercase tracking-wider"
                >
                  {DM_LABELS.doneLabel}
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleCheckoutSubmit}
                className="space-y-4 text-xs"
              >
                <div className="dm-border flex items-center justify-between border-b pb-3">
                  <h3 className="dm-serif text-lg font-bold">
                    {DM_LABELS.checkoutTitle}
                  </h3>
                  <button
                    type="button"
                    aria-label={DM_LABELS.closeAria}
                    onClick={() => setCheckoutOpen(false)}
                    className="w-10 h-10 flex items-center justify-center"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMode("cod")}
                    className={`${dmModeClass(paymentMode === "cod")} min-h-[44px] p-2.5 rounded-lg border font-semibold flex items-center justify-center gap-1.5`}
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>{DM_LABELS.codLabel}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMode("card")}
                    className={`${dmModeClass(paymentMode === "card")} min-h-[44px] p-2.5 rounded-lg border font-semibold flex items-center justify-center gap-1.5`}
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>{DM_LABELS.cardLabel}</span>
                  </button>
                </div>

                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={DM_LABELS.fullNamePlaceholder}
                  className="dm-input w-full min-h-[44px] px-3 rounded-lg outline-none"
                />

                <div>
                  <input
                    required
                    dir="ltr"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (phoneError) setPhoneError("");
                    }}
                    placeholder={
                      paymentMode === "cod"
                        ? DM_LABELS.phonePlaceholderCod
                        : DM_LABELS.phonePlaceholderCard
                    }
                    className="dm-input w-full min-h-[44px] px-3 rounded-lg outline-none tabular-nums"
                  />
                  {phoneError && (
                    <p className="dm-danger text-[11px] mt-1">{phoneError}</p>
                  )}
                </div>

                {paymentMode === "cod" ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <select
                        value={wilayaCode}
                        onChange={(e) => setWilayaCode(e.target.value)}
                        className="dm-input min-h-[44px] px-2.5 rounded-lg outline-none"
                      >
                        {wilayas.map((w) => (
                          <option key={w.code} value={w.code}>
                            {dmWilayaLabel(w)}
                          </option>
                        ))}
                      </select>
                      <select
                        value={commune}
                        onChange={(e) => setCommune(e.target.value)}
                        className="dm-input min-h-[44px] px-2.5 rounded-lg outline-none"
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
                        onClick={() => setDeliveryType("domicile")}
                        className={`${dmModeClass(deliveryType === "domicile")} min-h-[48px] p-3 rounded-lg border text-start`}
                      >
                        <p className="font-bold">{DM_LABELS.domicile}</p>
                        <p className="dm-subtle text-[11px]">
                          {DM_LABELS.feeDomicileNote}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeliveryType("stopdesk")}
                        className={`${dmModeClass(deliveryType === "stopdesk")} min-h-[48px] p-3 rounded-lg border text-start`}
                      >
                        <p className="font-bold">{DM_LABELS.stopDesk}</p>
                        <p className="dm-subtle text-[11px]">
                          {DM_LABELS.feeStopDeskNote}
                        </p>
                      </button>
                    </div>
                  </>
                ) : (
                  <input
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={DM_LABELS.shippingPlaceholder}
                    className="dm-input w-full min-h-[44px] px-3 rounded-lg outline-none"
                  />
                )}

                <div className="dm-surface-card rounded-xl p-4 space-y-1.5 tabular-nums">
                  <div className="flex justify-between">
                    <span>{DM_LABELS.subtotal}</span>
                    <span dir="ltr">
                      {paymentMode === "cod"
                        ? dmFormatDzd(subtotalDZD)
                        : dmFormatMoney(subtotalUSD, currency)}
                    </span>
                  </div>
                  {paymentMode === "cod" && (
                    <div className="flex justify-between">
                      <span>
                        {dmDeliveryRow(
                          DM_LABELS.deliveryLabel,
                          deliveryType === "domicile"
                            ? DM_LABELS.domicile
                            : DM_LABELS.stopDesk,
                        )}
                      </span>
                      <span dir="ltr">{dmFormatDzd(shippingDZD)}</span>
                    </div>
                  )}
                  <div className="dm-border flex justify-between font-bold text-sm pt-2 border-t">
                    <span>{DM_LABELS.totalLabel}</span>
                    <span dir="ltr">
                      {paymentMode === "cod"
                        ? dmFormatDzd(totalDZD)
                        : dmFormatMoney(subtotalUSD, currency)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="dm-btn-primary w-full h-12 font-bold tracking-[0.14em] uppercase"
                >
                  {paymentMode === "cod"
                    ? DM_LABELS.confirmCod
                    : DM_LABELS.payCard}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
