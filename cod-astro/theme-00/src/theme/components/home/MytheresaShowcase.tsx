import React, { useEffect, useMemo, useState } from "react";
import ProductActionButtons from "@/theme/components/checkout/ProductActionButtons";
import { triggerPartixQuickOrder } from "@/theme/components/checkout/PartixCheckoutProvider";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Globe,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Truck,
  User,
  X,
} from "lucide-react";
import {
  MT_ALGERIA_WILAYAS,
  MT_CURRENCIES,
  MT_DEPARTMENTS,
  MT_EDITORIAL_EDITS,
  MT_HERO_PALETTES,
  MT_PRODUCTS,
  MT_SECONDARY_LINKS,
  MT_SVG_TOKENS,
  loadMtBag,
  loadMtWishlist,
  mtConvertPrice,
  mtFormatMoney,
  mtFormatRaw,
  mtProgressStyle,
  saveMtBag,
  saveMtWishlist,
  type MtArtType,
  type MtBagItem,
  type MtCurrencyCode,
  type MtDeliveryMode,
  type MtDepartment,
  type MtProductSpec,
  type MtSortKey,
} from "@/theme/showcases/mytheresa-data";

export interface MtHeroCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  cta: string;
  accentTag: string;
}

export interface MtEditCopy {
  tag: string;
  title: string;
  subtitle: string;
}

export interface MtProductCopy {
  description: string;
  composition: string;
}

export interface MytheresaLabels {
  brand: string;
  expressOverPre: string;
  expressMobile: string;
  regionAria: string;
  signIn: string;
  toggleSearchAria: string;
  openBagAria: string;
  closeBagAria: string;
  closeWishlistAria: string;
  closeQuickViewAria: string;
  clearSearchAria: string;
  searchPlaceholder: string;
  heroes: Record<MtDepartment, MtHeroCopy>;
  designersCta: string;
  curatedKicker: string;
  storiesTitle: string;
  seeAll: string;
  exploreEdit: string;
  edits: Record<string, MtEditCopy>;
  allCurated: string;
  newArrivals: string;
  sortAria: string;
  sortCurated: string;
  sortPriceAsc: string;
  sortPriceDesc: string;
  noMatches: string;
  resetFilters: string;
  badges: Record<"newSeason" | "new", string>;
  saveWishlistAria: string;
  quickView: string;
  less: string;
  more: string;
  addToBag: string;
  addToShoppingBag: string;
  addShort: string;
  footerKicker: string;
  footerTitle: string;
  emailPlaceholder: string;
  signUp: string;
  newsletterErr: string;
  newsletterOk: string;
  clientService: string;
  concierge: string;
  expressWorldwide: string;
  returns30: string;
  aboutHouse: string;
  careers: string;
  investorRelations: string;
  assurance: string;
  authenticLuxury: string;
  easyPickup: string;
  footerCopy: string;
  bagTitle: string;
  freeUnlocked: string;
  freeAddPre: string;
  freeAddPost: string;
  bagEmpty: string;
  sizePrefix: string;
  expressDelivery: string;
  complimentary: string;
  total: string;
  proceedCheckout: string;
  wishlistTitle: string;
  wishlistEmpty: string;
  selectSize: string;
  authSignInTitle: string;
  authRegisterTitle: string;
  authEmailPlaceholder: string;
  authPasswordPlaceholder: string;
  authSubmitSignIn: string;
  authSubmitRegister: string;
  authSwitchToReg: string;
  authSwitchToSignIn: string;
  authToast: string;
  toastAddedPre: string;
  toastAddedPost: string;
  toastRemovedPre: string;
  toastRemovedPost: string;
  checkoutTitle: string;
  algeriaCodLabel: string;
  totalPayable: string;
  confirmCodOrder: string;
  completeOrder: string;
  orderConfirmedTitle: string;
  orderConfirmedGlobal: string;
  orderConfirmedDzPre: string;
  orderConfirmedDzMid: string;
  returnBoutique: string;
  products: Record<string, MtProductCopy>;
}

interface Props {
  isRTL: boolean;
  labels: MytheresaLabels;
}

interface StudioArtProps {
  type: MtArtType;
  primaryHex: string;
  secondaryHex: string;
  className?: string;
}

function StudioProductArt({ type, primaryHex, secondaryHex, className = "w-full h-full" }: StudioArtProps) {
  return (
    <svg
      viewBox="0 0 220 240"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <ellipse cx="110" cy="214" rx="56" ry="7" fill={MT_SVG_TOKENS.ink} fillOpacity="0.08" />

      {type === "dress" && (
        <g>
          <path d="M92 34C92 48 128 48 128 34" stroke={secondaryHex} strokeWidth="1.5" />
          <path
            d="M84 42L66 86L84 94L92 68L86 122L58 206H162L134 122L128 68L136 94L154 86L136 42C122 50 98 50 84 42Z"
            fill={primaryHex}
            stroke={MT_SVG_TOKENS.ink}
            strokeOpacity="0.15"
          />
          <path d="M86 122C102 128 118 128 134 122" stroke={secondaryHex} strokeWidth="1.5" />
        </g>
      )}

      {type === "bag" && (
        <g>
          <path d="M74 92C74 52 146 52 146 92" stroke={primaryHex} strokeWidth="6" strokeLinecap="round" />
          <rect
            x="46"
            y="88"
            width="128"
            height="102"
            rx="10"
            fill={primaryHex}
            stroke={MT_SVG_TOKENS.ink}
            strokeOpacity="0.2"
          />
          <path
            d="M58 102H162M58 124H162M58 146H162M58 168H162M78 88V190M100 88V190M120 88V190M142 88V190"
            stroke={MT_SVG_TOKENS.white}
            strokeOpacity="0.16"
            strokeWidth="1.2"
          />
          <circle cx="110" cy="136" r="9" fill={secondaryHex} />
          <path d="M110 145V166" stroke={secondaryHex} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {type === "pump" && (
        <g>
          <path
            d="M44 176L164 176C174 176 184 166 182 154C180 142 154 134 134 126C116 118 102 104 82 118C68 128 56 154 44 176Z"
            fill={primaryHex}
          />
          <path d="M160 176L172 212H162L150 176Z" fill={secondaryHex} />
          <path d="M44 176L174 176" stroke={MT_SVG_TOKENS.ink} strokeWidth="3" strokeLinecap="round" />
          <path d="M104 128C116 138 124 146 136 146" stroke={secondaryHex} strokeWidth="3" />
        </g>
      )}

      {type === "jacket" && (
        <g>
          <path
            d="M62 56L34 148L58 156L76 98V202H144V98L162 156L186 148L158 56L130 46L110 74L90 46L62 56Z"
            fill={primaryHex}
          />
          <line x1="110" y1="74" x2="110" y2="202" stroke={secondaryHex} strokeWidth="2" />
          <rect x="80" y="122" width="22" height="24" rx="2" stroke={secondaryHex} strokeWidth="1.2" />
          <rect x="118" y="122" width="22" height="24" rx="2" stroke={secondaryHex} strokeWidth="1.2" />
        </g>
      )}

      {type === "loafer" && (
        <g>
          <path
            d="M36 184C36 164 56 144 82 134L138 126C166 126 188 144 188 168C188 182 178 190 164 190H48C40 190 36 188 36 184Z"
            fill={primaryHex}
          />
          <path d="M88 134L136 128L146 154L98 160Z" fill={secondaryHex} fillOpacity="0.85" />
          <path d="M36 188H188" stroke={MT_SVG_TOKENS.ink} strokeWidth="5" strokeLinecap="round" />
        </g>
      )}

      {type === "object" && (
        <g>
          <path
            d="M52 96C52 156 76 196 110 196C144 196 168 156 168 96H52Z"
            fill={primaryHex}
            stroke={secondaryHex}
            strokeWidth="3"
          />
          <ellipse cx="110" cy="96" rx="58" ry="14" fill={MT_SVG_TOKENS.white} stroke={secondaryHex} strokeWidth="3" />
          <ellipse cx="110" cy="204" rx="34" ry="6" fill={secondaryHex} fillOpacity="0.7" />
        </g>
      )}
    </svg>
  );
}

const DELIVERY_MODES: MtDeliveryMode[] = ["Domicile", "Stop-Desk"];

export default function MytheresaShowcase({ isRTL, labels }: Props) {
  const [department, setDepartment] = useState<MtDepartment>("Women");
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [currencyCode, setCurrencyCode] = useState<MtCurrencyCode>("GBP");
  const [sortBy, setSortBy] = useState<MtSortKey>("curated");
  const [expandedSizes, setExpandedSizes] = useState<Record<string, boolean>>({});
  const [selectedProductSizes, setSelectedProductSizes] = useState<Record<string, string>>(() =>
    Object.fromEntries(MT_PRODUCTS.map((p) => [p.id, p.sizes[0]])),
  );

  const [wishlist, setWishlist] = useState<string[]>(["w-bag-01"]);
  const [bag, setBag] = useState<MtBagItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [bagOpen, setBagOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "register">("signin");
  const [signedInUser, setSignedInUser] = useState<string | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<MtProductSpec | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState<MtDeliveryMode>("Domicile");
  const [wilaya, setWilaya] = useState<string>(MT_ALGERIA_WILAYAS[0]);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    setWishlist(loadMtWishlist());
    setBag(loadMtBag());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveMtWishlist(wishlist);
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveMtBag(bag);
  }, [bag, hydrated]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(""), 2400);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const currency = MT_CURRENCIES[currencyCode] ?? MT_CURRENCIES.GBP;
  const hero = labels.heroes[department];
  const heroPalette = MT_HERO_PALETTES[department];

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = MT_PRODUCTS.filter((p) => {
      const matchDept =
        activeCategory === "Designers" || activeCategory === "Sale"
          ? true
          : p.department === department;
      const matchCat =
        activeCategory === "All" ||
        activeCategory === "New Arrivals" ||
        activeCategory === "Designers" ||
        (activeCategory === "Sale" && p.onSale) ||
        p.category.toLowerCase() === activeCategory.toLowerCase();
      const matchQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.designer.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchDept && matchCat && matchQuery;
    });

    if (sortBy === "price-asc") list = [...list].sort((a, b) => a.baseGbp - b.baseGbp);
    if (sortBy === "price-desc") list = [...list].sort((a, b) => b.baseGbp - a.baseGbp);
    return list;
  }, [department, activeCategory, searchQuery, sortBy]);

  const bagCount = useMemo(() => bag.reduce((sum, item) => sum + item.qty, 0), [bag]);
  const bagSubtotalRaw = useMemo(
    () => bag.reduce((sum, item) => sum + mtConvertPrice(item.baseGbp, currencyCode) * item.qty, 0),
    [bag, currencyCode],
  );
  const freeShippingProgress = Math.min(100, (bagSubtotalRaw / currency.freeThreshold) * 100);
  const shippingFee =
    bag.length === 0 || bagSubtotalRaw >= currency.freeThreshold ? 0 : currency.shippingFee;
  const bagTotalRaw = bagSubtotalRaw + shippingFee;

  const toggleWishlist = (product: MtProductSpec) => {
    setWishlist((prev) => {
      const exists = prev.includes(product.id);
      setToastMessage(
        exists
          ? [labels.toastRemovedPre, product.designer, labels.toastRemovedPost].join(" ")
          : [labels.toastAddedPre, product.designer, labels.toastAddedPost].join(" "),
      );
      return exists ? prev.filter((id) => id !== product.id) : [...prev, product.id];
    });
  };

  const addToBag = (product: MtProductSpec, chosenSize?: string) => {
    const size = chosenSize ?? selectedProductSizes[product.id] ?? product.sizes[0];
    const key = [product.id, size].join("__");
    setBag((prev) => {
      const found = prev.find((item) => item.key === key);
      if (found) {
        return prev.map((item) => (item.key === key ? { ...item, qty: item.qty + 1 } : item));
      }
      return [
        ...prev,
        {
          key,
          id: product.id,
          designer: product.designer,
          title: product.title,
          baseGbp: product.baseGbp,
          artType: product.artType,
          primaryHex: product.primaryHex,
          secondaryHex: product.secondaryHex,
          size,
          qty: 1,
        },
      ];
    });
    setQuickViewProduct(null);
    setBagOpen(true);
  };

  const updateBagQty = (key: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0),
    );
  };

  const handleNewsletterSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newsletterEmail.includes("@")) {
      setNewsletterStatus(labels.newsletterErr);
      return;
    }
    setNewsletterStatus(labels.newsletterOk);
    setNewsletterEmail("");
  };

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="mytheresa-shell min-h-screen overflow-x-hidden antialiased">
      {toastMessage && (
        <div className="fixed bottom-5 start-1/2 -translate-x-1/2 z-[70] mt-bg-ink text-[11px] uppercase tracking-[0.18em] px-5 py-3 shadow-lg flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 mt-text-spark shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="border-b mt-border bg-white text-[11px] mt-text-muted">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-9 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="hidden sm:inline uppercase tracking-[0.16em] text-neutral-950 font-medium truncate">
              {labels.expressOverPre}{" "}
              <span dir="ltr" className="tabular-nums">
                {mtFormatRaw(currency.freeThreshold, currencyCode)}
              </span>
            </span>
            <span className="sm:hidden uppercase tracking-[0.14em] text-neutral-950 truncate">
              {labels.expressMobile}
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
            <label className="flex items-center gap-1.5 cursor-pointer text-neutral-950">
              <Globe className="w-3.5 h-3.5 mt-text-accent" />
              <select
                aria-label={labels.regionAria}
                value={currencyCode}
                onChange={(e) => setCurrencyCode(e.target.value as MtCurrencyCode)}
                dir="ltr"
                className="bg-transparent text-[11px] font-medium uppercase tracking-[0.1em] outline-none cursor-pointer"
              >
                {Object.entries(MT_CURRENCIES).map(([code, cfg]) => (
                  <option key={code} value={code}>
                    {cfg.label}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              className="flex items-center gap-1 hover:text-neutral-950 transition-colors min-h-[32px]"
            >
              <Heart className="w-3.5 h-3.5" />
              <span className="tabular-nums">({wishlist.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="flex items-center gap-1 hover:text-neutral-950 transition-colors min-h-[32px]"
            >
              <User className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {signedInUser ? signedInUser.split("@")[0] : labels.signIn}
              </span>
            </button>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b mt-border">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="h-16 flex items-center justify-between gap-4">
            <nav className="flex items-center gap-4 sm:gap-7 overflow-x-auto mt-no-scrollbar" aria-label={labels.brand}>
              {MT_DEPARTMENTS.map((dept) => {
                const active = department === dept;
                return (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => {
                      setDepartment(dept);
                      setActiveCategory("All");
                    }}
                    className={
                      active
                        ? "text-[12px] sm:text-[13px] uppercase tracking-[0.18em] pb-1 border-b-2 transition-colors whitespace-nowrap mt-dept-active min-h-[36px]"
                        : "text-[12px] sm:text-[13px] uppercase tracking-[0.18em] pb-1 border-b-2 transition-colors whitespace-nowrap mt-dept-idle min-h-[36px]"
                    }
                  >
                    {dept}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => {
                setDepartment("Women");
                setActiveCategory("All");
                setSearchQuery("");
              }}
              className="mt-font-serif text-xl sm:text-2xl tracking-[0.34em] font-normal uppercase shrink-0 min-h-[44px]"
            >
              {labels.brand}
            </button>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                aria-label={labels.toggleSearchAria}
                className="w-10 h-10 mt-hover-studio flex items-center justify-center transition-colors"
              >
                <Search className="w-4 h-4 stroke-[1.6]" />
              </button>

              <button
                type="button"
                onClick={() => setBagOpen(true)}
                aria-label={labels.openBagAria}
                className="flex items-center gap-2 px-3 min-h-[36px] border mt-btn-outline text-[11px] uppercase tracking-[0.16em]"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span className="tabular-nums font-medium">{bagCount}</span>
              </button>
            </div>
          </div>

          <div className="hidden md:flex items-center justify-center gap-7 py-2.5 border-t mt-border-soft text-[11px] uppercase tracking-[0.16em]">
            {MT_SECONDARY_LINKS.map((link) => {
              const active = activeCategory === link;
              const cls =
                link === "Sale"
                  ? "mt-text-accent font-semibold"
                  : active
                    ? "mt-sec-active"
                    : "mt-sec-idle";
              return (
                <button
                  key={link}
                  type="button"
                  onClick={() => setActiveCategory(active ? "All" : link)}
                  className={cls}
                >
                  {link}
                </button>
              );
            })}
          </div>
        </div>

        {searchOpen && (
          <div className="border-t mt-border mt-bg-studio px-4 sm:px-8 py-3">
            <div className="max-w-2xl mx-auto flex items-center gap-3 bg-white border mt-border-ink px-4 h-11">
              <Search className="w-4 h-4 mt-text-muted shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={labels.searchPlaceholder}
                className="w-full text-xs bg-transparent outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label={labels.clearSearchAria}
                  className="p-1"
                >
                  <X className="w-3.5 h-3.5 mt-text-muted" />
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-6 sm:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 border mt-border mt-bg-studio">
          <div className="lg:col-span-6 p-7 sm:p-12 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] mt-text-accent font-semibold flex-wrap">
                <span>{hero.accentTag}</span>
                <span>·</span>
                <span>{hero.eyebrow}</span>
              </div>
              <h1 className="mt-font-serif text-4xl sm:text-5xl lg:text-6xl font-normal tracking-tight leading-[1.04]">
                {hero.title}
              </h1>
              <p className="text-sm mt-text-muted max-w-md leading-relaxed">{hero.subtitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("New Arrivals");
                  document.getElementById("mt-catalog-grid")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="px-7 h-11 mt-btn-ink text-[11px] uppercase tracking-[0.2em] inline-flex items-center gap-2"
              >
                <span>{hero.cta}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveCategory("Designers")}
                className="px-6 h-11 border mt-btn-outline text-[11px] uppercase tracking-[0.2em]"
              >
                {labels.designersCta}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border-t lg:border-t-0 lg:border-s mt-border p-8 sm:p-12 flex items-center justify-center relative min-h-[280px] sm:min-h-[380px]">
            <div className="grid grid-cols-2 gap-6 w-full max-w-md items-center">
              <div className="mt-bg-studio aspect-[3/4] p-4 flex items-center justify-center">
                <StudioProductArt
                  type={department === "Men" ? "jacket" : department === "Life" ? "object" : "dress"}
                  primaryHex={heroPalette[0]}
                  secondaryHex={heroPalette[1]}
                />
              </div>
              <div className="mt-bg-studio aspect-[3/4] p-4 flex items-center justify-center translate-y-4">
                <StudioProductArt
                  type={department === "Men" ? "loafer" : department === "Life" ? "object" : "bag"}
                  primaryHex={heroPalette[1]}
                  secondaryHex={heroPalette[0]}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-10">
        <div className="flex items-end justify-between mb-5">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] mt-text-accent font-semibold">
              {labels.curatedKicker}
            </p>
            <h2 className="mt-font-serif text-2xl sm:text-3xl font-normal mt-1">
              {labels.storiesTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActiveCategory("All")}
            className="text-[11px] uppercase tracking-[0.18em] underline underline-offset-4 mt-hover-accent min-h-[36px]"
          >
            {labels.seeAll}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MT_EDITORIAL_EDITS.map((edit) => {
            const copy = labels.edits[edit.id];
            return (
              <button
                key={edit.id}
                type="button"
                onClick={() => {
                  setDepartment(edit.department);
                  setActiveCategory("All");
                  document.getElementById("mt-catalog-grid")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="text-start border mt-border mt-bg-studio p-5 mt-hover-border-ink transition-colors group flex flex-col justify-between gap-4"
              >
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] mt-text-accent font-semibold">
                    {edit.department} · {copy?.tag ?? ""}
                  </p>
                  <h3 className="mt-font-serif text-xl mt-1 group-hover:underline">
                    {copy?.title ?? ""}
                  </h3>
                  <p className="text-xs mt-text-muted mt-1.5 leading-relaxed">
                    {copy?.subtitle ?? ""}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.18em] font-medium">
                  <span>{labels.exploreEdit}</span>
                  <ChevronRight className={isRTL ? "w-3.5 h-3.5 rotate-180" : "w-3.5 h-3.5"} />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section id="mt-catalog-grid" className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-12 pb-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b mt-border">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] mt-text-muted">
              {department} · {activeCategory === "All" ? labels.allCurated : activeCategory}
            </p>
            <h2 className="mt-font-serif text-2xl sm:text-3xl font-normal tabular-nums">
              {labels.newArrivals} ({filteredProducts.length})
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] mt-text-muted">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as MtSortKey)}
                aria-label={labels.sortAria}
                className="border mt-border bg-white px-3 min-h-[40px] sm:min-h-[36px] text-neutral-950 outline-none mt-focus-ink"
              >
                <option value="curated">{labels.sortCurated}</option>
                <option value="price-asc">{labels.sortPriceAsc}</option>
                <option value="price-desc">{labels.sortPriceDesc}</option>
              </select>
            </div>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center border mt-border mt-bg-studio mt-6 space-y-3">
            <p className="text-sm">{labels.noMatches}</p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory("All");
                setSearchQuery("");
              }}
              className="px-6 h-11 mt-btn-ink text-[11px] uppercase tracking-[0.18em]"
            >
              {labels.resetFilters}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10 mt-7">
            {filteredProducts.map((product) => {
              const isWished = wishlist.includes(product.id);
              const isExpanded = Boolean(expandedSizes[product.id]);
              const visibleSizes = isExpanded ? product.sizes : product.sizes.slice(0, 4);
              const chosenSize = selectedProductSizes[product.id] ?? product.sizes[0];

              return (
                <article key={product.id} className="group flex flex-col justify-between">
                  <div>
                    <div className="relative mt-bg-studio border mt-border aspect-[3/4] p-5 flex items-center justify-center overflow-hidden">
                      <span className="absolute top-3 start-3 bg-white border mt-border px-2 py-0.5 text-[9px] uppercase tracking-[0.18em] font-medium">
                        {labels.badges[product.badgeKey]}
                      </span>

                      <button
                        type="button"
                        onClick={() => toggleWishlist(product)}
                        aria-label={labels.saveWishlistAria}
                        className="absolute top-3 end-3 w-9 h-9 bg-white border mt-border flex items-center justify-center mt-hover-border-ink transition-colors"
                      >
                        <Heart className={isWished ? "w-3.5 h-3.5 mt-heart-active" : "w-3.5 h-3.5"} />
                      </button>

                      <button
                        type="button"
                        onClick={() => setQuickViewProduct(product)}
                        className="w-full h-full flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
                      >
                        <StudioProductArt
                          type={product.artType}
                          primaryHex={product.primaryHex}
                          secondaryHex={product.secondaryHex}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => setQuickViewProduct(product)}
                        className="absolute bottom-3 inset-x-3 h-9 bg-white/95 border mt-btn-outline text-[10px] uppercase tracking-[0.2em] opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        {labels.quickView}
                      </button>
                    </div>

                    <div className="pt-3.5 space-y-1">
                      <p className="text-[11px] uppercase tracking-[0.18em] font-semibold">
                        {product.designer}
                      </p>
                      <h3 className="text-xs mt-text-muted line-clamp-1">{product.title}</h3>
                      <div className="flex items-center gap-2 pt-0.5" dir="ltr">
                        <span className="text-xs font-medium tabular-nums">
                          {mtFormatMoney(product.baseGbp, currencyCode)}
                        </span>
                        {product.compareGbp && (
                          <span className="text-[11px] mt-text-muted line-through tabular-nums">
                            {mtFormatMoney(product.compareGbp, currencyCode)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      {visibleSizes.map((sz) => {
                        const selected = chosenSize === sz;
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() =>
                              setSelectedProductSizes((prev) => ({ ...prev, [product.id]: sz }))
                            }
                            className={
                              selected
                                ? "px-2.5 min-h-[32px] text-[10px] border mt-size-active"
                                : "px-2.5 min-h-[32px] text-[10px] border mt-size-idle"
                            }
                          >
                            {sz}
                          </button>
                        );
                      })}
                      {product.sizes.length > 4 && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedSizes((prev) => ({ ...prev, [product.id]: !prev[product.id] }))
                          }
                          className="text-[10px] underline mt-text-muted hover:text-neutral-950 ms-1"
                        >
                          {isExpanded ? labels.less : labels.more}
                        </button>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => addToBag(product, chosenSize)}
                    className="mt-4 w-full h-11 border mt-btn-outline text-[10px] uppercase tracking-[0.2em]"
                  >
                    {labels.addToBag}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <footer className="border-t mt-border mt-bg-studio">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-[10px] uppercase tracking-[0.22em] mt-text-accent font-semibold">
              {labels.footerKicker}
            </p>
            <h3 className="mt-font-serif text-2xl">{labels.footerTitle}</h3>
            <form onSubmit={handleNewsletterSubmit} className="flex max-w-md pt-1">
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder={labels.emailPlaceholder}
                className="flex-1 h-11 px-3.5 bg-white border mt-border-ink text-xs outline-none"
              />
              <button
                type="submit"
                className="px-5 h-11 mt-btn-ink text-[10px] uppercase tracking-[0.2em] shrink-0"
              >
                {labels.signUp}
              </button>
            </form>
            {newsletterStatus && <p className="text-xs font-medium">{newsletterStatus}</p>}
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs">
            <div className="space-y-2">
              <p className="text-[10px] uppercase tracking-[0.2em] font-semibold">
                {labels.clientService}
              </p>
              <p className="mt-text-muted">{labels.concierge}</p>
              <p className="mt-text-muted">{labels.expressWorldwide}</p>
              <p className="mt-text-muted">{labels.returns30}</p>
            </div>
            <div className="space-y-2">
              <p className="text-[10px] uppercase tracking-[0.2em] font-semibold">
                {labels.brand}
              </p>
              <p className="mt-text-muted">{labels.aboutHouse}</p>
              <p className="mt-text-muted">{labels.careers}</p>
              <p className="mt-text-muted">{labels.investorRelations}</p>
            </div>
            <div className="space-y-2">
              <p className="text-[10px] uppercase tracking-[0.2em] font-semibold">
                {labels.assurance}
              </p>
              <p className="mt-text-muted flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 mt-text-accent" />
                <span>{labels.authenticLuxury}</span>
              </p>
              <p className="mt-text-muted flex items-center gap-1.5">
                <RotateCcw className="w-3.5 h-3.5 mt-text-accent" />
                <span>{labels.easyPickup}</span>
              </p>
            </div>
          </div>
        </div>
        <div className="border-t mt-border py-4 px-4 sm:px-8 text-center text-[10px] uppercase tracking-[0.2em] mt-text-muted">
          {labels.footerCopy}
        </div>
      </footer>

      {bagOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setBagOpen(false)} className="absolute inset-0 bg-black/45" />
          <aside className="relative w-full max-w-md bg-white h-full flex flex-col border-s mt-border">
            <div className="p-5 border-b mt-border flex items-center justify-between">
              <h3 className="text-xs uppercase tracking-[0.22em] font-semibold tabular-nums">
                {labels.bagTitle} ({bagCount})
              </h3>
              <button type="button" onClick={() => setBagOpen(false)} aria-label={labels.closeBagAria} className="p-2">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-3 mt-bg-studio border-b mt-border space-y-2">
              <div className="flex items-center gap-2 text-[11px]">
                <Truck className="w-3.5 h-3.5 mt-text-accent shrink-0" />
                {bagSubtotalRaw >= currency.freeThreshold ? (
                  <span className="font-medium">{labels.freeUnlocked}</span>
                ) : (
                  <span>
                    {labels.freeAddPre}{" "}
                    <strong dir="ltr" className="tabular-nums">
                      {mtFormatRaw(currency.freeThreshold - bagSubtotalRaw, currencyCode)}
                    </strong>{" "}
                    {labels.freeAddPost}
                  </span>
                )}
              </div>
              <div className="w-full h-1 mt-bg-hairline">
                <div
                  className="h-full mt-bg-ink transition-all duration-300"
                  style={mtProgressStyle(freeShippingProgress)}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {bag.length === 0 ? (
                <p className="text-xs mt-text-muted text-center py-12">{labels.bagEmpty}</p>
              ) : (
                bag.map((item) => (
                  <div key={item.key} className="flex gap-3.5 pb-4 border-b mt-border-soft">
                    <div className="w-16 h-20 mt-bg-studio border mt-border p-1.5 shrink-0">
                      <StudioProductArt
                        type={item.artType}
                        primaryHex={item.primaryHex}
                        secondaryHex={item.secondaryHex}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em]">
                        {item.designer}
                      </p>
                      <p className="text-xs mt-text-muted truncate">{item.title}</p>
                      <p className="text-[10px] mt-text-muted mt-0.5">
                        {labels.sizePrefix} {item.size}
                      </p>
                      <div className="flex items-center justify-between mt-2.5">
                        <div className="flex items-center border mt-border">
                          <button
                            type="button"
                            aria-label="-"
                            onClick={() => updateBagQty(item.key, -1)}
                            className="w-7 h-7 flex items-center justify-center"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-6 text-center text-[11px] tabular-nums">{item.qty}</span>
                          <button
                            type="button"
                            aria-label="+"
                            onClick={() => updateBagQty(item.key, 1)}
                            className="w-7 h-7 flex items-center justify-center"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="text-xs font-medium tabular-nums" dir="ltr">
                            {mtFormatMoney(item.baseGbp * item.qty, currencyCode)}
                          </span>
                          <button
                            type="button"
                            aria-label={labels.closeBagAria}
                            onClick={() => updateBagQty(item.key, -item.qty)}
                            className="mt-text-muted hover:text-neutral-950 p-1"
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

            {bag.length > 0 && (
              <div className="p-5 border-t mt-border space-y-3 bg-white">
                <div className="flex justify-between text-xs mt-text-muted">
                  <span>{labels.expressDelivery}</span>
                  <span dir="ltr" className="tabular-nums">
                    {shippingFee === 0 ? labels.complimentary : mtFormatRaw(shippingFee, currencyCode)}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-semibold">
                  <span>{labels.total}</span>
                  <span className="tabular-nums" dir="ltr">
                    {mtFormatRaw(bagTotalRaw, currencyCode)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setBagOpen(false);
                    setOrderPlaced(false);
                    setCheckoutOpen(true);
                  }}
                  className="w-full h-11 mt-btn-ink text-[11px] uppercase tracking-[0.2em]"
                >
                  {labels.proceedCheckout}
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {wishlistOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setWishlistOpen(false)} className="absolute inset-0 bg-black/45" />
          <aside className="relative w-full max-w-sm bg-white h-full flex flex-col border-s mt-border">
            <div className="p-5 border-b mt-border flex items-center justify-between">
              <h3 className="text-xs uppercase tracking-[0.22em] font-semibold tabular-nums">
                {labels.wishlistTitle} ({wishlist.length})
              </h3>
              <button type="button" onClick={() => setWishlistOpen(false)} aria-label={labels.closeWishlistAria} className="p-2">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {wishlist.length === 0 ? (
                <p className="text-xs mt-text-muted text-center py-10">{labels.wishlistEmpty}</p>
              ) : (
                wishlist.map((id) => {
                  const p = MT_PRODUCTS.find((item) => item.id === id);
                  if (!p) return null;
                  return (
                    <div key={p.id} className="flex items-center gap-3 pb-3 border-b mt-border-soft">
                      <div className="w-14 h-16 mt-bg-studio border mt-border p-1 shrink-0">
                        <StudioProductArt
                          type={p.artType}
                          primaryHex={p.primaryHex}
                          secondaryHex={p.secondaryHex}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em]">
                          {p.designer}
                        </p>
                        <p className="text-xs mt-text-muted truncate">{p.title}</p>
                        <p className="text-xs font-medium mt-0.5 tabular-nums" dir="ltr">
                          {mtFormatMoney(p.baseGbp, currencyCode)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          addToBag(p, p.sizes[0]);
                          setWishlistOpen(false);
                        }}
                        className="px-3 h-9 border mt-btn-outline text-[10px] uppercase tracking-[0.14em] shrink-0"
                      >
                        {labels.addShort}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </aside>
        </div>
      )}

      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setQuickViewProduct(null)} className="absolute inset-0 bg-black/50" />
          <div className="relative bg-white border mt-border w-full max-w-3xl grid grid-cols-1 md:grid-cols-2 overflow-hidden max-h-[92vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              aria-label={labels.closeQuickViewAria}
              className="absolute top-3 end-3 z-10 w-9 h-9 bg-white border mt-border flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="mt-bg-studio p-8 flex items-center justify-center min-h-[260px]">
              <StudioProductArt
                type={quickViewProduct.artType}
                primaryHex={quickViewProduct.primaryHex}
                secondaryHex={quickViewProduct.secondaryHex}
                className="w-56 h-60"
              />
            </div>

            <div className="p-6 sm:p-8 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <p className="text-[11px] uppercase tracking-[0.2em] font-semibold mt-text-accent">
                  {quickViewProduct.designer}
                </p>
                <h2 className="mt-font-serif text-2xl">{quickViewProduct.title}</h2>
                <p className="text-sm font-medium tabular-nums" dir="ltr">
                  {mtFormatMoney(quickViewProduct.baseGbp, currencyCode)}
                </p>
                <p className="text-xs mt-text-muted leading-relaxed">
                  {labels.products[quickViewProduct.id]?.description ?? ""}
                </p>
                <p className="text-[11px] mt-bg-studio p-2.5 border mt-border">
                  {labels.products[quickViewProduct.id]?.composition ?? ""}
                </p>

                <div className="pt-2">
                  <p className="text-[10px] uppercase tracking-[0.18em] mt-text-muted mb-2">
                    {labels.selectSize}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {quickViewProduct.sizes.map((sz) => {
                      const active =
                        (selectedProductSizes[quickViewProduct.id] ?? quickViewProduct.sizes[0]) ===
                        sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() =>
                            setSelectedProductSizes((prev) => ({
                              ...prev,
                              [quickViewProduct.id]: sz,
                            }))
                          }
                          className={
                            active
                              ? "px-3 min-h-[36px] text-[11px] border mt-size-active"
                              : "px-3 min-h-[36px] text-[11px] border mt-size-idle"
                          }
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <ProductActionButtons
                locale={isRTL ? "ar" : "en"}
                addLabel={labels.addToShoppingBag}
                onAddToCart={(qty) => {
                  const chosen =
                    selectedProductSizes[quickViewProduct.id] ?? quickViewProduct.sizes[0];
                  for (let i = 0; i < qty; i += 1) {
                    addToBag(quickViewProduct, chosen);
                  }
                }}
                onOrderNow={(qty) => {
                  const chosen =
                    selectedProductSizes[quickViewProduct.id] ?? quickViewProduct.sizes[0];
                  const item = {
                    productId: quickViewProduct.id,
                    title: quickViewProduct.title,
                    variant: chosen,
                    unitPriceDzd: Math.round(
                      mtConvertPrice(quickViewProduct.baseGbp, "DZD"),
                    ),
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

      {authOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setAuthOpen(false)} className="absolute inset-0 bg-black/50" />
          <div className="relative bg-white border mt-border w-full max-w-md p-7 space-y-5">
            <div className="flex items-center justify-between border-b mt-border pb-3">
              <h3 className="text-xs uppercase tracking-[0.22em] font-semibold">
                {authMode === "signin" ? labels.authSignInTitle : labels.authRegisterTitle}
              </h3>
              <button type="button" onClick={() => setAuthOpen(false)} aria-label={labels.closeQuickViewAria} className="p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e: React.SyntheticEvent<HTMLFormElement>) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                const email = String(data.get("email") ?? "").trim();
                if (email) setSignedInUser(email);
                setAuthOpen(false);
                setToastMessage(labels.authToast);
              }}
              className="space-y-3.5"
            >
              <input
                name="email"
                type="email"
                required
                placeholder={labels.authEmailPlaceholder}
                className="w-full h-11 px-3 border mt-border text-xs outline-none mt-focus-ink"
              />
              <input
                name="password"
                type="password"
                required
                placeholder={labels.authPasswordPlaceholder}
                className="w-full h-11 px-3 border mt-border text-xs outline-none mt-focus-ink"
              />
              <button
                type="submit"
                className="w-full h-11 mt-btn-ink text-[11px] uppercase tracking-[0.2em]"
              >
                {authMode === "signin" ? labels.authSubmitSignIn : labels.authSubmitRegister}
              </button>
            </form>
            <button
              type="button"
              onClick={() => setAuthMode(authMode === "signin" ? "register" : "signin")}
              className="text-[11px] underline mt-text-muted hover:text-neutral-950"
            >
              {authMode === "signin" ? labels.authSwitchToReg : labels.authSwitchToSignIn}
            </button>
          </div>
        </div>
      )}

      {checkoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setCheckoutOpen(false)} className="absolute inset-0 bg-black/55" />
          <div className="relative bg-white border mt-border w-full max-w-md p-7 space-y-5">
            {orderPlaced ? (
              <div className="text-center space-y-4 py-4">
                <CheckCircle2 className="w-11 h-11 mt-text-accent mx-auto" />
                <h3 className="mt-font-serif text-2xl">{labels.orderConfirmedTitle}</h3>
                <p className="text-xs mt-text-muted leading-relaxed">
                  {currencyCode === "DZD"
                    ? [
                        labels.orderConfirmedDzPre,
                        `(${deliveryMethod})`,
                        labels.orderConfirmedDzMid,
                        wilaya,
                      ].join(" ")
                    : labels.orderConfirmedGlobal}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setBag([]);
                    setCheckoutOpen(false);
                  }}
                  className="px-7 h-11 mt-btn-ink text-[11px] uppercase tracking-[0.2em]"
                >
                  {labels.returnBoutique}
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between border-b mt-border pb-3">
                  <h3 className="text-xs uppercase tracking-[0.22em] font-semibold">
                    {labels.checkoutTitle}
                  </h3>
                  <button type="button" onClick={() => setCheckoutOpen(false)} aria-label={labels.closeBagAria} className="p-1">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {currencyCode === "DZD" && (
                  <div className="space-y-3 mt-bg-studio p-4 border mt-border">
                    <p className="text-[10px] uppercase tracking-[0.18em] font-semibold mt-text-accent">
                      {labels.algeriaCodLabel}
                    </p>
                    <select
                      value={wilaya}
                      onChange={(e) => setWilaya(e.target.value)}
                      className="w-full h-11 px-3 bg-white border mt-border text-xs"
                    >
                      {MT_ALGERIA_WILAYAS.map((w) => (
                        <option key={w} value={w}>
                          {w}
                        </option>
                      ))}
                    </select>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {DELIVERY_MODES.map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setDeliveryMethod(mode)}
                          className={
                            deliveryMethod === mode
                              ? "h-10 border mt-size-active"
                              : "h-10 border bg-white mt-border"
                          }
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-between text-sm font-semibold border-t mt-border pt-3">
                  <span>{labels.totalPayable}</span>
                  <span className="tabular-nums" dir="ltr">
                    {mtFormatRaw(bagTotalRaw, currencyCode)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setOrderPlaced(true)}
                  className="w-full h-11 mt-btn-ink text-[11px] uppercase tracking-[0.2em] flex items-center justify-center gap-2"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>
                    {currencyCode === "DZD" ? labels.confirmCodOrder : labels.completeOrder}
                  </span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
