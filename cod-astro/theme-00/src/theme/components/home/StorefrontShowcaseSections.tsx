import React, { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Sparkles } from "lucide-react";
import type { StoreFrontContent } from "@/theme/content/types";

export interface ShowcaseProductItem {
  id: string;
  name: string;
  price: number;
  comparePrice?: number | null;
  image: string;
  href: string;
  categoryName?: string | null;
  categorySlug?: string | null;
}

export interface StorefrontShowcaseSectionsProps {
  products: ShowcaseProductItem[];
  content: StoreFrontContent;
  isRTL: boolean;
  currency: string;
  catalogHref: string;
  scarcityEnabled?: boolean;
}

function formatAmount(amount: number, currency: string): string {
  const formatted = new Intl.NumberFormat("fr-DZ").format(Math.max(0, Math.round(amount)));
  return currency ? `${formatted} ${currency}` : formatted;
}

export const StorefrontShowcaseSections: React.FC<StorefrontShowcaseSectionsProps> = ({
  products,
  content,
  isRTL,
  currency,
  catalogHref,
  scarcityEnabled = false,
}) => {
  const reduceMotion = useReducedMotion() ?? false;
  const [selectedCategory, setSelectedCategory] = useState<string>("__all__");

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of products) {
      const slug = (p.categorySlug ?? p.categoryName ?? "").trim();
      const label = (p.categoryName ?? p.categorySlug ?? "").trim();
      if (slug && label && !map.has(slug)) {
        map.set(slug, label);
      }
    }
    return Array.from(map.entries()).map(([slug, label]) => ({ slug, label }));
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === "__all__") return products;
    return products.filter(
      (p) => (p.categorySlug ?? p.categoryName ?? "").trim() === selectedCategory,
    );
  }, [products, selectedCategory]);

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      data-storefront-showcase-sections="true"
      className="w-full max-w-full overflow-x-clip py-8 sm:py-12"
      style={{
        background: "var(--niche-bg, var(--clr-bg))",
        color: "var(--niche-ink, var(--clr-ink))",
      }}
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 space-y-10">
        {products.length === 0 ? (
          <div
            className="rounded-2xl border p-6 sm:p-8 text-center space-y-2"
            style={{
              background: "var(--niche-surface, var(--clr-surface))",
              borderColor: "var(--niche-border, var(--clr-border))",
              borderRadius: "var(--niche-radius, var(--radius-panel))",
            }}
          >
            <h2 className="text-lg font-bold">{content.emptyStoreTitle}</h2>
            <p className="text-sm" style={{ color: "var(--niche-muted, var(--clr-muted))" }}>
              {content.emptyStoreSub}
            </p>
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
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                  {content.categoriesSection}
                </h2>
                <a
                  href={catalogHref}
                  className="inline-flex items-center gap-1 text-xs font-bold"
                  style={{ color: "var(--niche-muted, var(--clr-muted))" }}
                >
                  <span>{content.notFoundCtaProducts}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => setSelectedCategory("__all__")}
                  aria-pressed={selectedCategory === "__all__"}
                  className="rounded-full border px-4 py-1.5 text-xs font-bold transition-colors"
                  style={{
                    background: "var(--niche-surface, var(--clr-surface))",
                    color: "var(--niche-ink, var(--clr-ink))",
                    borderColor: "var(--niche-border, var(--clr-border))",
                  }}
                >
                  {content.maisonBentoFilterAll}
                </button>
                {categories.map((cat) => {
                  const active = selectedCategory === cat.slug;
                  return (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => setSelectedCategory(cat.slug)}
                      aria-pressed={active}
                      className="rounded-full border px-4 py-1.5 text-xs font-bold transition-colors"
                      style={{
                        background: "var(--niche-surface, var(--clr-surface))",
                        color: "var(--niche-ink, var(--clr-ink))",
                        borderColor: "var(--niche-border, var(--clr-border))",
                      }}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </motion.div>

            {/* Best Sellers Grid */}
            <div className="space-y-4">
              <div className="space-y-1">
                <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                  {content.bestSellersSection}
                </h2>
                <p className="text-xs sm:text-sm" style={{ color: "var(--niche-muted, var(--clr-muted))" }}>
                  {content.bestSellersSub}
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
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {filteredProducts.slice(0, 8).map((item) => (
                    <a
                      key={item.id}
                      href={item.href}
                      className="group flex flex-col overflow-hidden border p-2.5 transition-transform hover:-translate-y-0.5 min-w-0"
                      style={{
                        background: "var(--niche-surface, var(--clr-surface))",
                        borderColor: "var(--niche-border, var(--clr-border))",
                        borderRadius: "var(--niche-radius, var(--radius-panel))",
                        color: "var(--niche-ink, var(--clr-ink))",
                      }}
                    >
                      <div
                        className="aspect-[4/5] w-full overflow-hidden rounded-xl border p-2"
                        style={{
                          background: "var(--niche-bg, var(--clr-plate))",
                          borderColor: "var(--niche-border, var(--clr-border))",
                        }}
                      >
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-contain object-center"
                            loading="lazy"
                          />
                        )}
                      </div>
                      <div className="flex flex-1 flex-col justify-between gap-1.5 pt-2.5 px-1">
                        <span className="line-clamp-2 text-xs font-bold">{item.name}</span>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-extrabold" dir="ltr">
                            {formatAmount(item.price, currency)}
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
