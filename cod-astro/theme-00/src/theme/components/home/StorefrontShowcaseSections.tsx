import React, { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Package, Sparkles } from "lucide-react";
import type { StoreFrontContent } from "@/theme/content/types";
import type { StorefrontHomeSectionsLocale } from "@/theme/content/types/storefront-home-sections";
import { storefrontHomeSectionsAr } from "@/theme/content/ar/storefront-home-sections";
import { storefrontHomeSectionsEn } from "@/theme/content/en/storefront-home-sections";
import { storefrontHomeSectionsFr } from "@/theme/content/fr/storefront-home-sections";

export interface ShowcaseProductItem {
  id: string;
  name: string;
  price: number;
  comparePrice?: number | null;
  image: string;
  href: string;
  categoryName?: string | null;
  categorySlug?: string | null;
  niche?: string | null;
  bundleMode?: "inherit" | "custom" | "disabled";
}

function normalizeNicheSlug(raw: string | null | undefined): string {
  const val = (raw ?? "").trim().toLowerCase();
  if (!val || val === "auto-parts" || val === "auto_parts") return "general";
  return val;
}

export interface StorefrontShowcaseSectionsProps {
  products: ShowcaseProductItem[];
  content: StoreFrontContent;
  isRTL: boolean;
  locale?: string;
  currency: string;
  catalogHref: string;
  scarcityEnabled?: boolean;
}

function resolveHomeSectionsLocale(
  locale: string | undefined,
  isRTL: boolean,
): StorefrontHomeSectionsLocale {
  const normalized = (locale ?? "").toLowerCase();
  if (normalized.startsWith("fr")) return storefrontHomeSectionsFr;
  if (normalized.startsWith("en")) return storefrontHomeSectionsEn;
  if (normalized.startsWith("ar") || isRTL) return storefrontHomeSectionsAr;
  return storefrontHomeSectionsEn;
}

function formatAmount(amount: number, currency: string): string {
  const formatted = new Intl.NumberFormat("fr-DZ").format(Math.max(0, Math.round(amount)));
  return currency ? `${formatted} ${currency}` : formatted;
}

export const StorefrontShowcaseSections: React.FC<StorefrontShowcaseSectionsProps> = ({
  products,
  content,
  isRTL,
  locale,
  currency,
  catalogHref,
  scarcityEnabled = false,
}) => {
  const reduceMotion = useReducedMotion() ?? false;
  const [selectedNiche, setSelectedNiche] = useState<string>("__all__");
  const [selectedCategory, setSelectedCategory] = useState<string>("__all__");
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const sectionsCopy = useMemo(
    () => resolveHomeSectionsLocale(locale, isRTL),
    [locale, isRTL],
  );
  const displayCurrency = currency || sectionsCopy.bestSellersSection.currencyCode;

  const niches = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) {
      const slug = normalizeNicheSlug(p.niche);
      if (!p.niche) continue;
      counts.set(slug, (counts.get(slug) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([slug, count]) => ({
      slug,
      label: sectionsCopy.nicheFilter.labels[slug] ?? slug,
      count,
    }));
  }, [products, sectionsCopy.nicheFilter.labels]);

  const nicheScopedProducts = useMemo(() => {
    if (selectedNiche === "__all__") return products;
    return products.filter((p) => normalizeNicheSlug(p.niche) === selectedNiche);
  }, [products, selectedNiche]);

  const categories = useMemo(() => {
    const map = new Map<string, { label: string; count: number }>();
    for (const p of nicheScopedProducts) {
      const slug = (p.categorySlug ?? p.categoryName ?? "").trim();
      const label = (p.categoryName ?? p.categorySlug ?? "").trim();
      if (slug && label) {
        const existing = map.get(slug);
        map.set(slug, { label, count: (existing?.count ?? 0) + 1 });
      }
    }
    return Array.from(map.entries()).map(([slug, info]) => ({
      slug,
      label: info.label,
      count: info.count,
    }));
  }, [nicheScopedProducts]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === "__all__") return nicheScopedProducts;
    return nicheScopedProducts.filter(
      (p) => (p.categorySlug ?? p.categoryName ?? "").trim() === selectedCategory,
    );
  }, [nicheScopedProducts, selectedCategory]);

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      data-storefront-showcase-sections="true"
      className="w-full max-w-full overflow-x-clip py-8 sm:py-12"
      style={{
        background: "var(--theme-stage-bg, var(--niche-bg, var(--clr-bg)))",
        color: "var(--theme-stage-ink, var(--niche-ink, var(--clr-ink)))",
      }}
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 space-y-10">
        {products.length === 0 ? (
          <div
            className="rounded-2xl border p-6 sm:p-8 text-center space-y-3"
            style={{
              background: "var(--niche-surface, var(--clr-surface))",
              borderColor: "var(--niche-border, var(--clr-border))",
              borderRadius: "var(--niche-radius, var(--radius-panel))",
            }}
          >
            <h2 className="text-lg font-bold">{sectionsCopy.emptyStoreBanner.title}</h2>
            <p className="text-sm" style={{ color: "var(--niche-muted, var(--clr-muted))" }}>
              {sectionsCopy.emptyStoreBanner.description}
            </p>
            <div className="pt-1">
              <a
                href={catalogHref}
                className="inline-flex items-center gap-1.5 rounded-full border px-5 py-2 text-xs font-bold"
                style={{
                  background: "var(--niche-accent, var(--clr-primary))",
                  color: "var(--niche-accent-fg, var(--clr-on-primary))",
                  borderColor: "var(--niche-border, var(--clr-border))",
                }}
              >
                <span>{sectionsCopy.emptyStoreBanner.ctaLabel}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        ) : (
          <>
            {/* Shop by Category */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.28 }}
              className="space-y-4"
            >
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="space-y-1">
                  <span
                    className="block text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: "var(--niche-muted, var(--clr-muted))" }}
                  >
                    {sectionsCopy.categoriesSection.eyebrow}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                    {sectionsCopy.categoriesSection.title}
                  </h2>
                  <p className="text-xs sm:text-sm" style={{ color: "var(--niche-muted, var(--clr-muted))" }}>
                    {sectionsCopy.categoriesSection.subtitle}
                  </p>
                </div>
                <a
                  href={catalogHref}
                  className="inline-flex items-center gap-1 text-xs font-bold"
                  style={{ color: "var(--niche-muted, var(--clr-muted))" }}
                >
                  <span>
                    {filteredProducts.length} {sectionsCopy.categoriesSection.countSuffix}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              {niches.length > 1 && (
                <div className="space-y-2">
                  <span
                    className="block text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: "var(--niche-muted, var(--clr-muted))" }}
                  >
                    {sectionsCopy.nicheFilter.eyebrow}
                  </span>
                  <div className="flex flex-nowrap overflow-x-auto sm:flex-wrap items-center gap-2 min-w-0 pb-1" data-testid="storefront-niche-filter">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedNiche("__all__");
                        setSelectedCategory("__all__");
                      }}
                      aria-pressed={selectedNiche === "__all__"}
                      className="min-h-10 shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition-colors"
                      style={{
                        background: "var(--niche-surface, var(--clr-surface))",
                        color: "var(--niche-ink, var(--clr-ink))",
                        borderColor: "var(--niche-border, var(--clr-border))",
                      }}
                    >
                      {sectionsCopy.nicheFilter.allLabel} ({products.length})
                    </button>
                    {niches.map((n) => (
                      <button
                        key={n.slug}
                        type="button"
                        onClick={() => {
                          setSelectedNiche(n.slug);
                          setSelectedCategory("__all__");
                        }}
                        aria-pressed={selectedNiche === n.slug}
                        className="min-h-10 shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition-colors"
                        style={{
                          background: "var(--niche-surface, var(--clr-surface))",
                          color: "var(--niche-ink, var(--clr-ink))",
                          borderColor: "var(--niche-border, var(--clr-border))",
                        }}
                      >
                        {n.label} ({n.count})
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-nowrap overflow-x-auto sm:flex-wrap items-center gap-2 min-w-0 pb-1" data-testid="storefront-category-filter">
                <button
                  type="button"
                  onClick={() => setSelectedCategory("__all__")}
                  aria-pressed={selectedCategory === "__all__"}
                  className="min-h-10 shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition-colors"
                  style={{
                    background: "var(--niche-surface, var(--clr-surface))",
                    color: "var(--niche-ink, var(--clr-ink))",
                    borderColor: "var(--niche-border, var(--clr-border))",
                  }}
                >
                  {sectionsCopy.categoriesSection.allLabel} ({nicheScopedProducts.length})
                </button>
                {categories.map((cat) => {
                  const active = selectedCategory === cat.slug;
                  return (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => setSelectedCategory(cat.slug)}
                      aria-pressed={active}
                      className="min-h-10 shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition-colors"
                      style={{
                        background: "var(--niche-surface, var(--clr-surface))",
                        color: "var(--niche-ink, var(--clr-ink))",
                        borderColor: "var(--niche-border, var(--clr-border))",
                      }}
                    >
                      {cat.label} ({cat.count})
                    </button>
                  );
                })}
              </div>
            </motion.div>

            {/* Best Sellers Grid */}
            <div className="space-y-4" id="best-sellers">
              <div className="space-y-1">
                <span
                  className="block text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: "var(--niche-muted, var(--clr-muted))" }}
                >
                  {sectionsCopy.bestSellersSection.eyebrow}
                </span>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                  {sectionsCopy.bestSellersSection.title}
                </h2>
                <p className="text-xs sm:text-sm" style={{ color: "var(--niche-muted, var(--clr-muted))" }}>
                  {sectionsCopy.bestSellersSection.subtitle}
                </p>
              </div>

              {filteredProducts.length === 0 ? (
                <div
                  className="rounded-2xl border p-6 text-center text-sm"
                  style={{
                    background: "var(--niche-surface, var(--clr-surface))",
                    borderColor: "var(--niche-border, var(--clr-border))",
                    color: "var(--niche-muted, var(--clr-muted))",
                  }}
                >
                  {content.noProductsTitle}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                  {filteredProducts.slice(0, 8).map((item) => (
                    <a
                      key={item.id}
                      href={item.href}
                      className="group flex flex-col overflow-hidden border p-3 transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.985] min-w-0"
                      style={{
                        background: "var(--theme-stage-surface, var(--niche-surface, var(--clr-surface)))",
                        borderColor: "var(--theme-stage-border, var(--niche-border, var(--clr-border)))",
                        borderRadius: "var(--theme-stage-radius, var(--niche-radius, var(--radius-panel)))",
                        color: "var(--theme-stage-ink, var(--niche-ink, var(--clr-ink)))",
                      }}
                    >
                      <div
                        className="flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-xl border p-2.5"
                        style={{
                          background: "var(--niche-bg, var(--clr-plate))",
                          borderColor: "var(--niche-border, var(--clr-border))",
                        }}
                      >
                        {item.image && !brokenImages[item.id] ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-contain object-center"
                            loading="lazy"
                            onError={() =>
                              setBrokenImages((prev) =>
                                prev[item.id] ? prev : { ...prev, [item.id]: true },
                              )
                            }
                          />
                        ) : (
                          <Package
                            className="h-8 w-8 opacity-35"
                            style={{ color: "var(--niche-muted, var(--clr-muted))" }}
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="flex flex-1 flex-col justify-between gap-2 pt-3 px-1">
                        <span className="line-clamp-2 min-h-[2.25rem] text-xs font-bold leading-relaxed">
                          {item.name}
                        </span>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-extrabold" dir="ltr">
                            {formatAmount(item.price, displayCurrency)}
                          </span>
                          {scarcityEnabled && (
                            <span
                              className="inline-flex items-center gap-1 text-[10px] font-semibold"
                              style={{ color: "var(--niche-muted, var(--clr-muted))" }}
                            >
                              <Sparkles className="h-3 w-3" aria-hidden="true" />
                              <span>{content.brumeScarcityBadge}</span>
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1">
                          {item.bundleMode === "custom" && (
                            <span
                              className="text-[10px] font-semibold"
                              style={{ color: "var(--niche-muted, var(--clr-muted))" }}
                            >
                              {sectionsCopy.bestSellersSection.bundleBadgeLabel}
                            </span>
                          )}
                          <span
                            className="inline-flex items-center gap-1 text-[11px] font-bold"
                            style={{ color: "var(--niche-ink, var(--clr-ink))" }}
                          >
                            <span>{sectionsCopy.bestSellersSection.quickOrderLabel}</span>
                            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                          </span>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default StorefrontShowcaseSections;
