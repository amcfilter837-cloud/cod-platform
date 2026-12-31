import React, { useEffect, useMemo, useState } from "react";
import ProductActionButtons from "@/theme/components/checkout/ProductActionButtons";
import { triggerPartixQuickOrder } from "@/theme/components/checkout/PartixCheckoutProvider";
import {
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Cpu,
  Eye,
  Flame,
  Headphones,
  Minus,
  Phone,
  Plus,
  Search,
  ShieldAlert,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  Truck,
  Wrench,
  X,
} from "lucide-react";
import {
  CLK_ALGERIA_WILAYAS,
  CLK_CATEGORIES,
  CLK_DEFAULT_WILAYA_INDEX,
  CLK_DOMICILE_FEE_DA,
  CLK_PC_BUILDER_PARTS,
  CLK_PRODUCTS,
  CLK_SERVICE_NUMBERS,
  CLK_STARS,
  CLK_STOPDESK_FEE_DA,
  CLK_SVG_BLUE_ACCENT,
  CLK_SVG_BLUE_SOFT,
  CLK_SVG_NAVY_CASE,
  CLK_SVG_RED_ACCENT,
  CLK_SVG_SHADOW_HEX,
  CLK_SVG_SLATE_200,
  CLK_SVG_SLATE_300,
  CLK_SVG_SLATE_400,
  CLK_SVG_SLATE_600,
  CLK_SVG_SLATE_700,
  CLK_SVG_SLATE_800,
  CLK_SVG_SLATE_900,
  CLK_SVG_SLATE_950,
  CLK_SVG_WHITE_HEX,
  clkAlignClass,
  clkBannerPadClass,
  clkBrandMeta,
  clkCategoryBtnClass,
  clkCustomBuildTitle,
  clkDeliveryBtnClass,
  clkDrawerSideClass,
  clkFormatDA,
  clkGenerateOrderRef,
  clkInputPadDesktopClass,
  clkInputPadMobileClass,
  clkJoinToast,
  clkLoadCart,
  clkOptionLabel,
  clkPosEndClass,
  clkPosSearchIconClass,
  clkPosStartClass,
  clkPromoBtnClass,
  clkSaveCart,
  type ClkBuilderPart,
  type ClkCartItem,
  type ClkCategoryKey,
  type ClkDeliveryType,
  type ClkOrderConfirmation,
  type ClkProduct,
  type ClkServiceIconKey,
  type ClkSilhouette,
  type ClkSortBy,
} from "@/theme/showcases/click-dz-data";

export interface ClickDzLabels {
  bannerFr: string;
  bannerAr: string;
  bannerCloseAria: string;
  brandMark: string;
  brandPrimary: string;
  brandAccent: string;
  brandSub: string;
  searchPlaceholderDesktop: string;
  searchPlaceholderMobile: string;
  buildPcBtn: string;
  cartAria: string;
  closeAria: string;
  categories: Record<ClkCategoryKey, string>;
  heroBadge: string;
  heroTitle: string;
  heroSub: string;
  heroCtaPromos: string;
  heroCtaBuild: string;
  heroCard1: string;
  heroCard2: string;
  trustExcellent: string;
  trustReviewsPre: string;
  trustReviewsCount: string;
  trustReviewsPost: string;
  trustDelivery: string;
  trustWarranty: string;
  trustSav: string;
  catalogTitle: string;
  stockCountSuffix: string;
  promoOnlyBtn: string;
  sortPopular: string;
  sortPriceAsc: string;
  sortPriceDesc: string;
  noMatches: string;
  resetFilters: string;
  badgeHot: string;
  badgeNew: string;
  detailsBtn: string;
  addToCartBtn: string;
  addedToastPrefix: string;
  customBuildPrefix: string;
  builderTitle: string;
  builderSub: string;
  builderCpu: string;
  builderGpu: string;
  builderRam: string;
  builderSsd: string;
  builderCase: string;
  builderTotalLabel: string;
  builderAddBtn: string;
  cartTitle: string;
  cartEmpty: string;
  subtotalLabel: string;
  checkoutCta: string;
  checkoutTitle: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  wilayaLabel: string;
  domicileTitle: string;
  domicileFeeNote: string;
  stopDeskTitle: string;
  stopDeskFeeNote: string;
  addressLabel: string;
  addressPlaceholder: string;
  itemsPrefix: string;
  deliveryLabel: string;
  deliveryDomicileTag: string;
  deliveryStopDeskTag: string;
  totalToPayLabel: string;
  confirmOrderBtn: string;
  orderSuccessTitle: string;
  orderRefLabel: string;
  orderClientLabel: string;
  orderPhoneLabel: string;
  orderWilayaLabel: string;
  orderDeliveryLabel: string;
  orderTotalLabel: string;
  orderCallbackPre: string;
  orderCallbackNum: string;
  orderCallbackPost: string;
  backToShopBtn: string;
  footerDesc: string;
  footerHoursTitle: string;
  footerHours1: string;
  footerHours2: string;
  footerServicesTitle: string;
  footerCatsTitle: string;
  serviceLabels: Record<string, string>;
  footerCopy: string;
}

interface HardwareSVGProps {
  silhouette: ClkSilhouette;
  accentHex?: string;
  caseColorHex?: string;
  className?: string;
}

function HardwareSVG({
  silhouette,
  accentHex = CLK_SVG_BLUE_ACCENT,
  caseColorHex = CLK_SVG_SLATE_900,
  className = "w-full h-full",
}: HardwareSVGProps) {
  return (
    <svg
      viewBox="0 0 240 200"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <ellipse
        cx="120"
        cy="182"
        rx="70"
        ry="7"
        fill={CLK_SVG_SHADOW_HEX}
        fillOpacity="0.1"
      />

      {(silhouette === "pc-rgb" ||
        silhouette === "pc-glass" ||
        silhouette === "case-white") && (
        <g>
          <rect
            x="68"
            y="24"
            width="104"
            height="152"
            rx="6"
            fill={caseColorHex}
            stroke={silhouette === "case-white" ? CLK_SVG_SLATE_300 : CLK_SVG_SLATE_700}
            strokeWidth="2"
          />
          <rect
            x="78"
            y="36"
            width="60"
            height="118"
            rx="3"
            fill={silhouette === "case-white" ? CLK_SVG_SLATE_800 : CLK_SVG_SLATE_950}
            stroke={CLK_SVG_SLATE_600}
            strokeWidth="1.2"
          />
          <rect
            x="146"
            y="34"
            width="18"
            height="132"
            rx="2"
            fill={silhouette === "case-white" ? CLK_SVG_SLATE_300 : CLK_SVG_SLATE_800}
          />
          <circle cx="155" cy="60" r="6" fill={accentHex} fillOpacity="0.85" />
          <circle cx="155" cy="100" r="6" fill={accentHex} fillOpacity="0.85" />
          <circle cx="155" cy="140" r="6" fill={accentHex} fillOpacity="0.85" />
          <rect x="84" y="106" width="48" height="14" rx="2" fill={CLK_SVG_SLATE_700} />
          <line x1="88" y1="113" x2="128" y2="113" stroke={accentHex} strokeWidth="2.5" />
          <circle cx="106" cy="70" r="14" stroke={accentHex} strokeWidth="3" fill={CLK_SVG_SLATE_900} />
          <circle cx="106" cy="70" r="6" fill={accentHex} fillOpacity="0.45" />
          <circle cx="88" cy="54" r="7" stroke={accentHex} strokeWidth="1.5" strokeDasharray="3 2" />
          <rect x="78" y="138" width="60" height="16" fill={CLK_SVG_SLATE_900} />
          <rect x="86" y="144" width="22" height="3" rx="1.5" fill={accentHex} />
          <rect x="76" y="176" width="16" height="5" rx="1" fill={CLK_SVG_SLATE_700} />
          <rect x="148" y="176" width="16" height="5" rx="1" fill={CLK_SVG_SLATE_700} />
        </g>
      )}

      {silhouette === "pc-alien" && (
        <g>
          <path
            d="M72 50C72 30 92 22 120 22C148 22 168 30 168 50V164C168 172 160 176 150 176H90C80 176 72 172 72 164V50Z"
            fill={CLK_SVG_SLATE_200}
            stroke={CLK_SVG_SLATE_400}
            strokeWidth="2"
          />
          <ellipse cx="120" cy="98" rx="34" ry="52" fill={CLK_SVG_SLATE_900} />
          <ellipse cx="120" cy="98" rx="28" ry="44" stroke={accentHex} strokeWidth="3" fill="none" />
          <circle cx="120" cy="74" r="4" fill={accentHex} />
          <rect x="96" y="114" width="48" height="3" rx="1.5" fill={accentHex} fillOpacity="0.6" />
          <rect x="102" y="124" width="36" height="3" rx="1.5" fill={accentHex} fillOpacity="0.4" />
        </g>
      )}

      {(silhouette === "monitor-gaming" ||
        silhouette === "monitor-rog" ||
        silhouette === "monitor-oled") && (
        <g>
          <path
            d="M84 176L120 162L156 176H142L120 168L98 176H84Z"
            fill={CLK_SVG_SLATE_800}
          />
          <rect x="114" y="138" width="12" height="30" fill={CLK_SVG_SLATE_700} />
          <rect
            x="30"
            y="34"
            width="180"
            height="108"
            rx="5"
            fill={caseColorHex}
            stroke={CLK_SVG_SLATE_700}
            strokeWidth="2"
          />
          <rect x="37" y="41" width="166" height="92" rx="2" fill={CLK_SVG_SLATE_950} />
          <polygon points="37,133 115,62 152,102 203,41 203,133" fill={accentHex} fillOpacity="0.22" />
          <polygon points="37,133 96,92 140,133" fill={accentHex} fillOpacity="0.4" />
          <circle cx="160" cy="72" r="14" stroke={accentHex} strokeWidth="2.5" strokeOpacity="0.8" />
          <rect x="106" y="135" width="28" height="3" rx="1.5" fill={accentHex} />
        </g>
      )}

      {silhouette === "cpu-box" && (
        <g>
          <rect
            x="58"
            y="30"
            width="124"
            height="140"
            rx="6"
            fill={caseColorHex}
            stroke={CLK_SVG_SLATE_600}
            strokeWidth="2"
          />
          <rect x="58" y="30" width="124" height="32" rx="6" fill={accentHex} />
          <rect x="86" y="42" width="68" height="8" rx="4" fill={CLK_SVG_WHITE_HEX} fillOpacity="0.9" />
          <rect
            x="86"
            y="78"
            width="68"
            height="68"
            rx="4"
            fill={CLK_SVG_SLATE_900}
            stroke={CLK_SVG_SLATE_400}
            strokeWidth="2"
          />
          <rect x="98" y="90" width="44" height="44" rx="2" fill={CLK_SVG_SLATE_300} />
          <rect x="108" y="100" width="24" height="24" rx="1" fill={accentHex} fillOpacity="0.85" />
          <rect x="82" y="154" width="76" height="5" rx="2.5" fill={CLK_SVG_SLATE_200} fillOpacity="0.7" />
        </g>
      )}
    </svg>
  );
}

function ServiceIcon({ iconKey }: { iconKey: ClkServiceIconKey }) {
  if (iconKey === "building") return <Building2 className="w-4 h-4 clk-text-blue-soft shrink-0" />;
  if (iconKey === "wrench") return <Wrench className="w-4 h-4 clk-text-blue-soft shrink-0" />;
  if (iconKey === "headphones") return <Headphones className="w-4 h-4 clk-text-blue-soft shrink-0" />;
  if (iconKey === "shield") return <ShieldAlert className="w-4 h-4 clk-text-blue-soft shrink-0" />;
  return <Phone className="w-4 h-4 clk-text-blue-soft shrink-0" />;
}

interface ClickDzShowcaseProps {
  isRTL: boolean;
  labels: ClickDzLabels;
}

export default function ClickDzShowcase({ isRTL, labels }: ClickDzShowcaseProps) {
  const [bannerVisible, setBannerVisible] = useState(true);
  const [activeCategory, setActiveCategory] = useState<ClkCategoryKey>("all");
  const [promoOnly, setPromoOnly] = useState(false);
  const [sortBy, setSortBy] = useState<ClkSortBy>("popular");
  const [searchQuery, setSearchQuery] = useState("");

  const [quickViewProduct, setQuickViewProduct] = useState<ClkProduct | null>(null);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toast, setToast] = useState("");

  const [buildCpu, setBuildCpu] = useState<ClkBuilderPart>(CLK_PC_BUILDER_PARTS.cpu[1]);
  const [buildGpu, setBuildGpu] = useState<ClkBuilderPart>(CLK_PC_BUILDER_PARTS.gpu[2]);
  const [buildRam, setBuildRam] = useState<ClkBuilderPart>(CLK_PC_BUILDER_PARTS.ram[1]);
  const [buildSsd, setBuildSsd] = useState<ClkBuilderPart>(CLK_PC_BUILDER_PARTS.ssd[1]);
  const [buildCase, setBuildCase] = useState<ClkBuilderPart>(CLK_PC_BUILDER_PARTS.pcCase[1]);

  const [cart, setCart] = useState<ClkCartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [wilaya, setWilaya] = useState(CLK_ALGERIA_WILAYAS[CLK_DEFAULT_WILAYA_INDEX]);
  const [address, setAddress] = useState("");
  const [deliveryType, setDeliveryType] = useState<ClkDeliveryType>("domicile");
  const [orderConfirmed, setOrderConfirmed] = useState<ClkOrderConfirmation | null>(null);

  useEffect(() => {
    setCart(clkLoadCart());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    clkSaveCart(cart);
  }, [cart, hydrated]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = CLK_PRODUCTS.filter((p) => {
      const matchCategory =
        activeCategory === "all" ||
        (activeCategory === "promotions"
          ? Boolean(p.discount) || p.isHot
          : p.category === activeCategory);
      const matchPromo = !promoOnly || Boolean(p.discount) || p.isHot;
      const matchSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        labels.categories[p.category].toLowerCase().includes(q);
      return matchCategory && matchPromo && matchSearch;
    });

    if (sortBy === "price-asc") {
      list = [...list].sort((a, b) => a.priceDA - b.priceDA);
    } else if (sortBy === "price-desc") {
      list = [...list].sort((a, b) => b.priceDA - a.priceDA);
    } else {
      list = [...list].sort((a, b) => b.reviews - a.reviews);
    }
    return list;
  }, [activeCategory, promoOnly, sortBy, searchQuery, labels.categories]);

  const addToCart = (item: Omit<ClkCartItem, "qty">) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...item, qty: 1 }];
    });
    setToast(clkJoinToast(labels.addedToastPrefix, item.title));
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0),
    );
  };

  const buildTotalDA =
    buildCpu.price + buildGpu.price + buildRam.price + buildSsd.price + buildCase.price;

  const handleAddCustomBuild = () => {
    const customId = `custom-${buildCpu.id}-${buildGpu.id}-${buildRam.id}-${buildSsd.id}-${buildCase.id}`;
    addToCart({
      id: customId,
      title: clkCustomBuildTitle(labels.customBuildPrefix, buildCpu.name, buildGpu.name),
      brand: labels.brandPrimary,
      priceDA: buildTotalDA,
      silhouette: "pc-glass",
      accentHex: CLK_SVG_BLUE_ACCENT,
      caseColorHex: CLK_SVG_NAVY_CASE,
    });
    setBuilderOpen(false);
    setCartOpen(true);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotalDA = cart.reduce((sum, item) => sum + item.priceDA * item.qty, 0);
  const deliveryFeeDA =
    cart.length === 0
      ? 0
      : deliveryType === "domicile"
        ? CLK_DOMICILE_FEE_DA
        : CLK_STOPDESK_FEE_DA;
  const totalDA = subtotalDA + deliveryFeeDA;

  const handleCheckoutSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) return;
    setOrderConfirmed({
      ref: clkGenerateOrderRef(),
      name: fullName.trim(),
      phone: phone.trim(),
      wilaya,
      deliveryType,
      total: clkFormatDA(totalDA),
    });
  };

  const scrollToCatalog = () => {
    const el = document.getElementById("clk-catalog");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const dir = isRTL ? "rtl" : "ltr";
  const alignClass = clkAlignClass(isRTL);
  const drawerSide = clkDrawerSideClass(isRTL);
  const posEnd = clkPosEndClass(isRTL);
  const posStart = clkPosStartClass(isRTL);
  const searchIconPos = clkPosSearchIconClass(isRTL);
  const inputPadDesktop = clkInputPadDesktopClass(isRTL);
  const inputPadMobile = clkInputPadMobileClass(isRTL);
  const bannerPad = clkBannerPadClass(isRTL);

  const builderGroups = [
    {
      id: "cpu",
      label: labels.builderCpu,
      items: CLK_PC_BUILDER_PARTS.cpu,
      val: buildCpu,
      set: setBuildCpu,
    },
    {
      id: "gpu",
      label: labels.builderGpu,
      items: CLK_PC_BUILDER_PARTS.gpu,
      val: buildGpu,
      set: setBuildGpu,
    },
    {
      id: "ram",
      label: labels.builderRam,
      items: CLK_PC_BUILDER_PARTS.ram,
      val: buildRam,
      set: setBuildRam,
    },
    {
      id: "ssd",
      label: labels.builderSsd,
      items: CLK_PC_BUILDER_PARTS.ssd,
      val: buildSsd,
      set: setBuildSsd,
    },
    {
      id: "case",
      label: labels.builderCase,
      items: CLK_PC_BUILDER_PARTS.pcCase,
      val: buildCase,
      set: setBuildCase,
    },
  ];

  return (
    <div dir={dir} className="click-dz-shell">
      {toast && (
        <div className="clk-toast fixed bottom-6 left-1/2 -translate-x-1/2 z-[90] text-xs font-medium px-5 py-3 rounded-lg shadow-xl flex items-center gap-2 max-w-[92vw]">
          <Sparkles className="w-4 h-4 clk-text-blue-soft shrink-0" />
          <span className="truncate">{toast}</span>
        </div>
      )}

      {bannerVisible && (
        <div className="clk-banner text-[11px] sm:text-xs py-2.5 px-4 relative">
          <div
            className={`max-w-[1440px] mx-auto ${bannerPad} flex flex-col lg:flex-row items-center justify-center gap-1 lg:gap-4 text-center`}
          >
            <span className="flex items-center gap-1.5 font-semibold" dir="ltr">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{labels.bannerFr}</span>
            </span>
            <span dir="rtl" className="font-medium">
              {labels.bannerAr}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            aria-label={labels.bannerCloseAria}
            className={`clk-banner-close absolute ${posEnd} top-1/2 -translate-y-1/2 w-8 h-8 rounded flex items-center justify-center`}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header className="clk-header sticky top-0 z-40 shadow-lg">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-between gap-2 sm:gap-4">
            <button
              type="button"
              onClick={() => {
                setActiveCategory("all");
                setSearchQuery("");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="flex items-center gap-2.5 shrink-0 min-h-[44px]"
            >
              <div className="clk-logo-mark w-9 h-9 rounded-lg flex items-center justify-center font-black text-lg tracking-tighter">
                {labels.brandMark}
              </div>
              <div className={`${alignClass} leading-none`}>
                <span className="block font-black text-sm sm:text-lg tracking-tight" dir="ltr">
                  {labels.brandPrimary}{" "}
                  <span className="clk-text-blue-soft">{labels.brandAccent}</span>
                </span>
                <span className="text-[10px] clk-text-slate-400 tracking-wider uppercase">
                  {labels.brandSub}
                </span>
              </div>
            </button>

            <div className="hidden md:flex flex-1 max-w-xl relative">
              <Search
                className={`w-4 h-4 clk-text-slate-400 absolute ${searchIconPos} top-1/2 -translate-y-1/2`}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={labels.searchPlaceholderDesktop}
                className={`clk-search-input w-full h-10 ${inputPadDesktop} rounded-lg text-xs outline-none transition-colors`}
              />
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setBuilderOpen(true)}
                className="clk-bg-blue min-h-[44px] sm:min-h-[40px] px-3 sm:px-4 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <Cpu className="w-4 h-4" />
                <span className="hidden sm:inline">{labels.buildPcBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label={labels.cartAria}
                className="clk-header-cart relative min-h-[44px] sm:min-h-[40px] px-3 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors"
              >
                <ShoppingCart className="w-4 h-4" />
                <span className="hidden sm:inline tabular-nums" dir="ltr">
                  {clkFormatDA(subtotalDA)}
                </span>
                {cartCount > 0 && (
                  <span className="clk-badge-count absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          <div className="md:hidden pb-3 relative">
            <Search
              className={`w-4 h-4 clk-text-slate-400 absolute ${posStart} top-2.5`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={labels.searchPlaceholderMobile}
              className={`clk-search-input w-full h-9 ${inputPadMobile} rounded-lg text-xs outline-none`}
            />
          </div>

          <nav className="clk-cat-nav flex items-center gap-1 sm:gap-2 overflow-x-auto clk-no-scrollbar pb-2.5 pt-2">
            {CLK_CATEGORIES.map((catKey) => {
              const isPromo = catKey === "promotions";
              return (
                <button
                  key={catKey}
                  type="button"
                  onClick={() => setActiveCategory(catKey)}
                  className={`px-3.5 min-h-[36px] rounded-md text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${clkCategoryBtnClass(
                    activeCategory === catKey,
                    isPromo,
                  )}`}
                >
                  {isPromo && <Flame className="w-3.5 h-3.5" />}
                  <span>{labels.categories[catKey]}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <section className="clk-hero overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <span className="clk-hero-pill inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold">
              <Flame className="w-3.5 h-3.5 clk-text-promo-soft shrink-0" />
              <span>{labels.heroBadge}</span>
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.08]">
              {labels.heroTitle}
            </h1>
            <p className="text-sm sm:text-base clk-text-slate-300 max-w-xl leading-relaxed">
              {labels.heroSub}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={scrollToCatalog}
                className="clk-bg-promo h-12 px-7 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors"
              >
                <span>{labels.heroCtaPromos}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setBuilderOpen(true)}
                className="clk-hero-btn-sec h-12 px-7 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors"
              >
                <Cpu className="w-4 h-4 clk-text-blue" />
                <span>{labels.heroCtaBuild}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto w-full">
            <div className="clk-bg-white-05 rounded-xl p-4 backdrop-blur">
              <HardwareSVG
                silhouette="pc-glass"
                accentHex={CLK_SVG_RED_ACCENT}
                caseColorHex={CLK_SVG_NAVY_CASE}
                className="w-full h-36 sm:h-40"
              />
              <p className="text-[11px] font-bold text-center mt-2 clk-text-slate-200" dir="ltr">
                {labels.heroCard1}
              </p>
            </div>
            <div className="clk-bg-white-05 rounded-xl p-4 backdrop-blur">
              <HardwareSVG
                silhouette="monitor-rog"
                accentHex={CLK_SVG_BLUE_SOFT}
                caseColorHex={CLK_SVG_NAVY_CASE}
                className="w-full h-36 sm:h-40"
              />
              <p className="text-[11px] font-bold text-center mt-2 clk-text-slate-200" dir="ltr">
                {labels.heroCard2}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="clk-trust-bar">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-extrabold text-sm clk-text-navy">
              {labels.trustExcellent}
            </span>
            <div className="flex items-center gap-0.5 clk-text-amber">
              {CLK_STARS.map((s) => (
                <Star key={s} className="w-4 h-4 fill-current" />
              ))}
            </div>
            <span className="clk-text-slate-600 font-medium">
              {labels.trustReviewsPre}{" "}
              <strong className="clk-text-navy">{labels.trustReviewsCount}</strong>{" "}
              {labels.trustReviewsPost}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5 clk-text-slate-700 font-medium">
            <span className="flex items-center gap-1.5">
              <Truck className="w-4 h-4 clk-text-blue" />
              {labels.trustDelivery}
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 clk-text-blue" />
              {labels.trustWarranty}
            </span>
            <span className="flex items-center gap-1.5">
              <Wrench className="w-4 h-4 clk-text-blue" />
              {labels.trustSav}
            </span>
          </div>
        </div>
      </section>

      <main id="clk-catalog" className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-black clk-text-navy tracking-tight">
              {activeCategory === "all"
                ? labels.catalogTitle
                : labels.categories[activeCategory]}
            </h2>
            <p className="text-xs clk-text-slate-500 mt-0.5">
              <span className="tabular-nums">{filteredProducts.length}</span>{" "}
              {labels.stockCountSuffix}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setPromoOnly((p) => !p)}
              className={`min-h-[40px] px-3.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${clkPromoBtnClass(
                promoOnly,
              )}`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>{labels.promoOnlyBtn}</span>
            </button>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 clk-text-slate-500" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as ClkSortBy)}
                className="clk-control h-10 px-3 rounded-lg text-xs font-medium"
              >
                <option value="popular">{labels.sortPopular}</option>
                <option value="price-asc">{labels.sortPriceAsc}</option>
                <option value="price-desc">{labels.sortPriceDesc}</option>
              </select>
            </div>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="clk-bg-frame border clk-border-slate rounded-xl py-16 text-center space-y-3">
            <p className="text-sm font-medium clk-text-slate-600">{labels.noMatches}</p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory("all");
                setPromoOnly(false);
                setSearchQuery("");
              }}
              className="clk-bg-blue h-11 px-6 rounded-lg text-xs font-bold"
            >
              {labels.resetFilters}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                className="clk-card group rounded-xl overflow-hidden flex flex-col hover:shadow-lg transition-all"
              >
                <div className="clk-bg-frame relative p-5 aspect-[4/3] flex items-center justify-center overflow-hidden">
                  <div className={`absolute top-3 ${posStart} flex flex-col gap-1.5 z-10`}>
                    {product.discount && (
                      <span
                        className="clk-badge-promo px-2 py-0.5 rounded text-[10px] font-extrabold tabular-nums"
                        dir="ltr"
                      >
                        {product.discount}
                      </span>
                    )}
                    {product.isHot && (
                      <span className="clk-badge-hot px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1">
                        <Flame className="w-3 h-3 clk-text-promo-soft" />
                        <span>{labels.badgeHot}</span>
                      </span>
                    )}
                    {product.isNew && (
                      <span className="clk-badge-new px-2 py-0.5 rounded text-[10px] font-bold">
                        {labels.badgeNew}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setQuickViewProduct(product)}
                    className="w-full h-full flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
                  >
                    <HardwareSVG
                      silhouette={product.silhouette}
                      accentHex={product.accentHex}
                      caseColorHex={product.caseColorHex}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => setQuickViewProduct(product)}
                    className={`clk-card-detail-btn absolute bottom-2.5 ${posEnd} min-h-[36px] px-3 rounded-md text-[11px] font-semibold flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{labels.detailsBtn}</span>
                  </button>
                </div>

                <div className="p-4 flex flex-col flex-1 gap-2">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider clk-text-blue">
                    <span>{product.brand}</span>
                    <span className="flex items-center gap-1 clk-text-slate-600 tabular-nums" dir="ltr">
                      <Star className="w-3 h-3 clk-text-amber fill-current" />
                      <span>{product.rating}</span>
                      <span>({product.reviews})</span>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setQuickViewProduct(product)}
                    className={`clk-card-title text-xs sm:text-sm font-bold clk-text-navy leading-snug line-clamp-2 ${alignClass}`}
                    dir="ltr"
                  >
                    {product.title}
                  </button>

                  <div className="mt-auto pt-3 space-y-2.5">
                    <div className="flex items-baseline gap-2" dir="ltr">
                      <span className="text-lg font-black clk-text-navy tabular-nums">
                        {clkFormatDA(product.priceDA)}
                      </span>
                      {product.originalPriceDA && (
                        <span className="text-xs clk-text-slate-400 line-through tabular-nums">
                          {clkFormatDA(product.originalPriceDA)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        addToCart({
                          id: product.id,
                          title: product.title,
                          brand: product.brand,
                          priceDA: product.priceDA,
                          silhouette: product.silhouette,
                          accentHex: product.accentHex,
                          caseColorHex: product.caseColorHex,
                        })
                      }
                      className="clk-card-add-btn w-full h-11 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>{labels.addToCartBtn}</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <footer className="clk-footer mt-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="font-black text-xl clk-text-slate-200 tracking-tight" dir="ltr">
              {labels.brandPrimary}{" "}
              <span className="clk-text-blue-soft">{labels.brandAccent}</span>
            </div>
            <p className="text-xs clk-text-slate-400 leading-relaxed">
              {labels.footerDesc}
            </p>
            <div className="pt-2 flex items-start gap-2 text-xs clk-text-slate-300">
              <Clock className="w-4 h-4 clk-text-blue-soft shrink-0 mt-0.5" />
              <div>
                <p className="font-bold clk-text-slate-200">{labels.footerHoursTitle}</p>
                <p>{labels.footerHours1}</p>
                <p>{labels.footerHours2}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-wider clk-text-slate-200 mb-4">
              {labels.footerServicesTitle}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CLK_SERVICE_NUMBERS.map((svc) => (
                <div
                  key={svc.id}
                  className="clk-bg-white-05 p-3 rounded-lg flex items-center gap-3"
                >
                  <ServiceIcon iconKey={svc.iconKey} />
                  <div className="text-xs">
                    <p className="clk-text-slate-400">
                      {labels.serviceLabels[svc.id] ?? svc.id}
                    </p>
                    <p className="font-bold clk-text-slate-200 tabular-nums" dir="ltr">
                      {svc.phone}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <h4 className="font-bold uppercase tracking-wider clk-text-slate-200">
              {labels.footerCatsTitle}
            </h4>
            <ul className="space-y-2">
              {CLK_CATEGORIES.map((catKey) => (
                <li key={catKey}>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory(catKey);
                      scrollToCatalog();
                    }}
                    className="clk-footer-link transition-colors min-h-[32px]"
                  >
                    {labels.categories[catKey]}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="clk-footer-bottom py-5 text-center text-[11px] px-4">
          {labels.footerCopy}
        </div>
      </footer>

      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setQuickViewProduct(null)}
            className="clk-overlay-60 absolute inset-0"
          />
          <div className="relative clk-bg-white rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2 max-h-[92vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              aria-label={labels.closeAria}
              className={`clk-bg-white border clk-border-slate absolute top-3 ${posEnd} z-10 w-10 h-10 rounded-full flex items-center justify-center`}
            >
              <X className="w-4 h-4" />
            </button>

            <div className="clk-bg-frame p-8 flex items-center justify-center min-h-[260px]">
              <HardwareSVG
                silhouette={quickViewProduct.silhouette}
                accentHex={quickViewProduct.accentHex}
                caseColorHex={quickViewProduct.caseColorHex}
                className="w-64 h-56"
              />
            </div>

            <div className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <span className="text-[11px] font-bold uppercase tracking-wider clk-text-blue">
                  {clkBrandMeta(
                    quickViewProduct.brand,
                    labels.categories[quickViewProduct.category],
                  )}
                </span>
                <h3 className="text-lg font-black clk-text-navy leading-snug" dir="ltr">
                  {quickViewProduct.title}
                </h3>
                <div className="flex items-baseline gap-2.5" dir="ltr">
                  <span className="text-2xl font-black clk-text-navy tabular-nums">
                    {clkFormatDA(quickViewProduct.priceDA)}
                  </span>
                  {quickViewProduct.originalPriceDA && (
                    <span className="text-sm clk-text-slate-400 line-through tabular-nums">
                      {clkFormatDA(quickViewProduct.originalPriceDA)}
                    </span>
                  )}
                </div>

                <div className="border-t clk-border-slate pt-3 space-y-1.5">
                  {quickViewProduct.specs.map((row) => (
                    <div key={row.key} className="flex justify-between gap-3 text-xs" dir="ltr">
                      <span className="clk-text-slate-500">{row.key}</span>
                      <span className="font-semibold clk-text-navy text-right">{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <ProductActionButtons
                locale={isRTL ? "ar" : "fr"}
                addLabel={labels.addToCartBtn}
                onAddToCart={(qty) => {
                  for (let i = 0; i < qty; i += 1) {
                    addToCart({
                      id: quickViewProduct.id,
                      title: quickViewProduct.title,
                      brand: quickViewProduct.brand,
                      priceDA: quickViewProduct.priceDA,
                      silhouette: quickViewProduct.silhouette,
                      accentHex: quickViewProduct.accentHex,
                      caseColorHex: quickViewProduct.caseColorHex,
                    });
                  }
                  setQuickViewProduct(null);
                }}
                onOrderNow={(qty) => {
                  const item = {
                    productId: quickViewProduct.id,
                    title: quickViewProduct.title,
                    unitPriceDzd: Math.round(quickViewProduct.priceDA),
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

      {builderOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setBuilderOpen(false)}
            className="clk-overlay-65 absolute inset-0"
          />
          <div className="relative clk-bg-white rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b clk-border-slate pb-3">
              <div className="flex items-center gap-2.5">
                <div className="clk-logo-mark w-9 h-9 rounded-lg flex items-center justify-center">
                  <Cpu className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black clk-text-navy">{labels.builderTitle}</h3>
                  <p className="text-[11px] clk-text-slate-500">{labels.builderSub}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBuilderOpen(false)}
                aria-label={labels.closeAria}
                className="w-10 h-10 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {builderGroups.map((group) => (
                <div key={group.id} className="space-y-1.5">
                  <label className="font-bold clk-text-navy block">{group.label}</label>
                  <select
                    value={group.val.id}
                    onChange={(e) => {
                      const found = group.items.find((x) => x.id === e.target.value);
                      if (found) group.set(found);
                    }}
                    className="clk-control w-full h-11 px-3 rounded-lg font-medium"
                  >
                    {group.items.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {clkOptionLabel(opt.name, opt.price)}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <div className="clk-bg-frame rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 border clk-border-slate">
              <div>
                <p className="text-xs clk-text-slate-500">{labels.builderTotalLabel}</p>
                <p className="text-2xl font-black clk-text-blue tabular-nums" dir="ltr">
                  {clkFormatDA(buildTotalDA)}
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddCustomBuild}
                className="clk-card-add-btn w-full sm:w-auto h-12 px-6 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>{labels.builderAddBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {cartOpen && (
        <div className={`fixed inset-0 z-50 flex ${drawerSide}`}>
          <div
            onClick={() => setCartOpen(false)}
            className="clk-overlay-50 absolute inset-0"
          />
          <aside className="relative w-full max-w-md clk-bg-white h-full flex flex-col shadow-2xl">
            <div className="clk-bg-navy p-5 flex items-center justify-between">
              <h3 className="font-bold text-base">
                {labels.cartTitle}{" "}
                <span className="tabular-nums">({cartCount})</span>
              </h3>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label={labels.closeAria}
                className="w-10 h-10 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <p className="text-xs clk-text-slate-500 text-center py-14">
                  {labels.cartEmpty}
                </p>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="flex gap-3 pb-4 border-b clk-border-slate">
                    <div className="clk-bg-frame w-20 h-20 rounded-lg p-2 shrink-0">
                      <HardwareSVG
                        silhouette={item.silhouette}
                        accentHex={item.accentHex}
                        caseColorHex={item.caseColorHex}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold clk-text-blue uppercase">
                        {item.brand}
                      </p>
                      <p className="text-xs font-bold clk-text-navy line-clamp-2" dir="ltr">
                        {item.title}
                      </p>
                      <div className="flex items-center justify-between mt-2.5 gap-2">
                        <div className="flex items-center border clk-border-slate-300 rounded-md overflow-hidden">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, -1)}
                            className="clk-qty-btn w-8 h-8 flex items-center justify-center"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, 1)}
                            className="clk-qty-btn w-8 h-8 flex items-center justify-center"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black tabular-nums" dir="ltr">
                            {clkFormatDA(item.priceDA * item.qty)}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, -item.qty)}
                            className="clk-trash-btn w-8 h-8 flex items-center justify-center"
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
              <div className="clk-bg-frame p-5 border-t clk-border-slate space-y-3">
                <div className="flex justify-between text-sm font-black">
                  <span>{labels.subtotalLabel}</span>
                  <span className="tabular-nums" dir="ltr">
                    {clkFormatDA(subtotalDA)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    setOrderConfirmed(null);
                    setCheckoutOpen(true);
                  }}
                  className="clk-bg-blue w-full h-12 rounded-lg text-xs font-bold uppercase tracking-wider"
                >
                  {labels.checkoutCta}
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
            className="clk-overlay-60 absolute inset-0"
          />
          <div className="relative clk-bg-white rounded-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto p-6 shadow-2xl">
            {orderConfirmed ? (
              <div className="text-center py-6 space-y-4">
                <CheckCircle2 className="w-14 h-14 mx-auto clk-text-emerald" />
                <h3 className="text-2xl font-black clk-text-navy">
                  {labels.orderSuccessTitle}
                </h3>
                <p className="text-xs clk-text-slate-600">
                  {labels.orderRefLabel}{" "}
                  <strong className="clk-text-blue tabular-nums">{orderConfirmed.ref}</strong>
                </p>
                <div className={`clk-bg-frame rounded-xl p-4 text-xs ${alignClass} space-y-1.5 border clk-border-slate`}>
                  <p>
                    {labels.orderClientLabel} <strong>{orderConfirmed.name}</strong>
                  </p>
                  <p>
                    {labels.orderPhoneLabel}{" "}
                    <strong className="tabular-nums" dir="ltr">{orderConfirmed.phone}</strong>
                  </p>
                  <p>
                    {labels.orderWilayaLabel} <strong>{orderConfirmed.wilaya}</strong>
                  </p>
                  <p>
                    {labels.orderDeliveryLabel}{" "}
                    <strong>
                      {orderConfirmed.deliveryType === "domicile"
                        ? labels.domicileFeeNote
                        : labels.stopDeskFeeNote}
                    </strong>
                  </p>
                  <p>
                    {labels.orderTotalLabel}{" "}
                    <strong className="tabular-nums" dir="ltr">
                      {orderConfirmed.total}
                    </strong>
                  </p>
                </div>
                <p className="text-[11px] clk-text-slate-500">
                  {labels.orderCallbackPre}{" "}
                  <strong className="tabular-nums" dir="ltr">{labels.orderCallbackNum}</strong>{" "}
                  {labels.orderCallbackPost}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCart([]);
                    setCheckoutOpen(false);
                  }}
                  className="clk-bg-navy h-11 px-8 rounded-lg text-xs font-bold"
                >
                  {labels.backToShopBtn}
                </button>
              </div>
            ) : (
              <form onSubmit={handleCheckoutSubmit} className="space-y-4 text-xs">
                <div className="flex items-center justify-between border-b clk-border-slate pb-3">
                  <h3 className="text-lg font-black clk-text-navy">{labels.checkoutTitle}</h3>
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(false)}
                    aria-label={labels.closeAria}
                    className="w-10 h-10 flex items-center justify-center"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold">{labels.fullNameLabel}</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={labels.fullNamePlaceholder}
                      className="clk-control w-full h-11 px-3 rounded-lg"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold">{labels.phoneLabel}</label>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={labels.phonePlaceholder}
                      className="clk-control w-full h-11 px-3 rounded-lg"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-bold">{labels.wilayaLabel}</label>
                  <select
                    value={wilaya}
                    onChange={(e) => setWilaya(e.target.value)}
                    className="clk-control w-full h-11 px-3 rounded-lg"
                  >
                    {CLK_ALGERIA_WILAYAS.map((w) => (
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
                    className={`p-3 rounded-lg border ${alignClass} min-h-[56px] ${clkDeliveryBtnClass(
                      deliveryType === "domicile",
                    )}`}
                  >
                    <p className="font-bold clk-text-navy">{labels.domicileTitle}</p>
                    <p className="text-[11px] clk-text-slate-600 mt-0.5 tabular-nums">
                      {labels.domicileFeeNote}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryType("stopdesk")}
                    className={`p-3 rounded-lg border ${alignClass} min-h-[56px] ${clkDeliveryBtnClass(
                      deliveryType === "stopdesk",
                    )}`}
                  >
                    <p className="font-bold clk-text-navy">{labels.stopDeskTitle}</p>
                    <p className="text-[11px] clk-text-slate-600 mt-0.5 tabular-nums">
                      {labels.stopDeskFeeNote}
                    </p>
                  </button>
                </div>

                <div className="space-y-1">
                  <label className="font-bold">{labels.addressLabel}</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={labels.addressPlaceholder}
                    className="clk-control w-full h-11 px-3 rounded-lg"
                  />
                </div>

                <div className="clk-bg-frame rounded-xl p-4 space-y-2 border clk-border-slate">
                  <div className="flex justify-between">
                    <span>
                      {labels.itemsPrefix}{" "}
                      <span className="tabular-nums">({cartCount})</span>
                    </span>
                    <span className="tabular-nums" dir="ltr">
                      {clkFormatDA(subtotalDA)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>
                      {labels.deliveryLabel} (
                      {deliveryType === "domicile"
                        ? labels.deliveryDomicileTag
                        : labels.deliveryStopDeskTag}
                      )
                    </span>
                    <span className="tabular-nums" dir="ltr">
                      {clkFormatDA(deliveryFeeDA)}
                    </span>
                  </div>
                  <div className="flex justify-between font-black text-sm pt-2 border-t clk-border-slate-300">
                    <span>{labels.totalToPayLabel}</span>
                    <span className="clk-text-blue tabular-nums" dir="ltr">
                      {clkFormatDA(totalDA)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="clk-bg-promo w-full h-12 rounded-lg font-bold flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>{labels.confirmOrderBtn}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
