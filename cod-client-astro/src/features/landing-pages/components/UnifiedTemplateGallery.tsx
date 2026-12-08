import { useEffect, useMemo, useState } from "react";
import { Check, ExternalLink, LayoutTemplate, Loader2, Sparkles } from "lucide-react";
import { Badge, Button, Card, LinkButton, SearchInput, Select } from "@/components/ui";
import { useLocale, useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import { resolveStorefrontBaseUrl } from "@/lib/storefront-url";
import { getMyStore } from "@/features/settings/api";
import { listProducts } from "@/features/products/api";
import type { Product } from "@/features/products/types";
import { createLandingPage, publishLandingPage } from "@/features/landing-pages/api";
import { landingPageErrorMessage } from "@/features/landing-pages/model";
import {
  UNIFIED_TEMPLATE_CATEGORIES,
  getAllUnifiedTemplates,
  type UnifiedTemplateCategory,
  type UnifiedTemplateEntry,
} from "@/features/landing-pages/template-registry";
import type { LandingBuilderDocument } from "../../../../../cod-shared/landing-pages/builder";

export function UnifiedTemplateGallery({
  onSelectDocument,
  selectedProductId,
  selectedTemplateId,
}: {
  /** When provided (e.g. inside Studio), clicking Activate applies the document directly instead of creating a new page. */
  onSelectDocument?: (doc: LandingBuilderDocument) => void;
  selectedProductId?: string;
  selectedTemplateId?: string;
}) {
  const t = useT("landing-pages");
  const locale = useLocale();
  const [activeCategory, setActiveCategory] = useState<UnifiedTemplateCategory>("all");
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoaded, setProductsLoaded] = useState(false);
  const [pickedProductId, setPickedProductId] = useState<string>(selectedProductId ?? "");
  const [activatingId, setActivatingId] = useState<string | null>(null);
  const [storefrontBaseUrl, setStorefrontBaseUrl] = useState<string>(() => resolveStorefrontBaseUrl());

  const allTemplates = useMemo(() => getAllUnifiedTemplates(), []);

  useEffect(() => {
    let active = true;
    void getMyStore()
      .then((store) => {
        if (active && store.domain) {
          setStorefrontBaseUrl(resolveStorefrontBaseUrl(store.domain));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (onSelectDocument) {
      setProductsLoaded(true);
      return;
    }
    let active = true;
    void listProducts({ limit: 50 })
      .then((res) => {
        if (!active) return;
        setProducts(res.data);
        if (!pickedProductId && res.data.length > 0) {
          setPickedProductId(res.data[0].id);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setProductsLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [onSelectDocument]);

  const filteredTemplates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allTemplates.filter((tpl) => {
      if (activeCategory !== "all" && !tpl.categories.includes(activeCategory)) {
        return false;
      }
      if (!q) return true;
      return (
        tpl.nameAr.toLowerCase().includes(q) ||
        tpl.nameFr.toLowerCase().includes(q) ||
        tpl.nameEn.toLowerCase().includes(q) ||
        tpl.descAr.toLowerCase().includes(q) ||
        tpl.id.toLowerCase().includes(q)
      );
    });
  }, [allTemplates, activeCategory, query]);

  async function handleActivate(entry: UnifiedTemplateEntry) {
    if (activatingId) return;
    const chosenProduct = products.find((p) => p.id === pickedProductId) ?? products[0];
    const primaryImageUrl = chosenProduct?.primaryImage?.url ?? chosenProduct?.images?.[0]?.url;
    const doc = entry.toDocument(primaryImageUrl);

    if (onSelectDocument) {
      onSelectDocument(doc);
      notify.success(t("registry_gallery.activated_success"));
      return;
    }

    if (!chosenProduct) {
      notify.error(t("registry_gallery.no_products_hint"));
      return;
    }

    setActivatingId(entry.id);
    try {
      const title =
        locale === "ar" ? entry.nameAr : locale === "fr" ? entry.nameFr : entry.nameEn;
      const created = await createLandingPage({
        name: `${chosenProduct.name} — ${title}`.slice(0, 80),
        productId: chosenProduct.id,
        builderConfig: doc,
      });
      try {
        await publishLandingPage(created.data.id);
      } catch {
        // Non-blocking: draft is still created and editable
      }
      notify.success(t("registry_gallery.activated_success"));
      window.location.assign(`/landing-pages/${encodeURIComponent(created.data.id)}/studio`);
    } catch (cause) {
      notify.error(landingPageErrorMessage(cause, t));
      setActivatingId(null);
    }
  }

  return (
    <Card className="space-y-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-primary" aria-hidden="true" />
            <h2 className="text-base font-bold text-foreground">
              {t("registry_gallery.title")}
            </h2>
            <Badge tone="info">{allTemplates.length}</Badge>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("registry_gallery.subtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!onSelectDocument && productsLoaded && products.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                {t("registry_gallery.select_product_label")}
              </span>
              <Select
                value={pickedProductId}
                onChange={(e) => setPickedProductId(e.currentTarget.value)}
                className="max-w-56"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </Select>
            </div>
          )}
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder={t("registry_gallery.search_placeholder")}
            className="w-56"
          />
        </div>
      </div>

      {!onSelectDocument && productsLoaded && products.length === 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
          <span>{t("registry_gallery.no_products_hint")}</span>
          <LinkButton href="/products/new" size="sm" variant="primary">
            {t("registry_gallery.add_product_cta")}
          </LinkButton>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {UNIFIED_TEMPLATE_CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                isActive
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
              }`}
            >
              {t(`registry_gallery.cats.${cat}`)}
            </button>
          );
        })}
      </div>

      {filteredTemplates.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
          {t("registry_gallery.empty_filter")}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredTemplates.map((entry) => {
            const title =
              locale === "ar" ? entry.nameAr : locale === "fr" ? entry.nameFr : entry.nameEn;
            const desc =
              locale === "ar" ? entry.descAr : locale === "fr" ? entry.descFr : entry.descEn;
            const isActivating = activatingId === entry.id;
            const isSelected = Boolean(selectedTemplateId && entry.id === selectedTemplateId);

            return (
              <div
                key={entry.id}
                className={`flex flex-col justify-between rounded-xl border p-3 transition-all ${
                  isSelected
                    ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                    : "border-border bg-card hover:border-primary/40 hover:shadow-sm"
                }`}
              >
                <div>
                  <div
                    className="mb-3 flex h-28 flex-col justify-between overflow-hidden border p-2.5"
                    style={{
                      backgroundColor: entry.backgroundColor,
                      borderColor: entry.accentColor,
                      borderRadius: entry.borderRadius || "12px",
                    }}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="inline-block rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                        style={{ backgroundColor: entry.primaryColor }}
                      >
                        {entry.badge || entry.source.toUpperCase()}
                      </span>
                      <div className="flex gap-1">
                        <span
                          className="size-2.5 rounded-full border border-black/10"
                          style={{ backgroundColor: entry.backgroundColor }}
                        />
                        <span
                          className="size-2.5 rounded-full border border-black/10"
                          style={{ backgroundColor: entry.primaryColor }}
                        />
                        <span
                          className="size-2.5 rounded-full border border-black/10"
                          style={{ backgroundColor: entry.accentColor }}
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div
                        className="h-2.5 w-3/4 rounded"
                        style={{ backgroundColor: entry.textColor, opacity: 0.85 }}
                      />
                      <div
                        className="h-2 w-1/2 rounded"
                        style={{ backgroundColor: entry.textColor, opacity: 0.45 }}
                      />
                    </div>

                    <div
                      className="flex h-6 w-full items-center justify-center gap-1 rounded-md text-[10px] font-semibold text-white"
                      style={{ backgroundColor: entry.primaryColor }}
                    >
                      <LayoutTemplate size={11} aria-hidden="true" />
                      <span>{entry.blockCount}</span>
                    </div>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <h3 className="line-clamp-1 text-sm font-bold text-foreground">{title}</h3>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{desc}</p>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                      <Check size={10} aria-hidden="true" />
                      {t("registry_gallery.demo_visual_badge")}
                    </span>
                    <Badge tone="info" size="sm">
                      {t("registry_gallery.framer_motion_badge")}
                    </Badge>
                    {entry.previewParam && (
                      <a
                        href={`${storefrontBaseUrl}/?${entry.previewParam.includes("=") ? entry.previewParam : `template=${entry.previewParam}`}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                      >
                        <span>{t("solene.preview_link")}</span>
                        <ExternalLink size={10} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant="primary"
                  className="mt-3 w-full"
                  disabled={Boolean(activatingId) || (!onSelectDocument && products.length === 0)}
                  onClick={() => void handleActivate(entry)}
                >
                  {isActivating ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Sparkles size={13} />
                  )}
                  <span>
                    {isActivating
                      ? t("registry_gallery.activating")
                      : t("registry_gallery.activate_btn")}
                  </span>
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
