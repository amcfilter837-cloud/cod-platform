import { useMemo, useState } from "react";
import { Eye, Monitor, Smartphone, Sparkles } from "lucide-react";
import { Badge, Button, Dialog, SearchInput } from "@/components/ui";
import { useLocale, useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import { apiFetch } from "@/lib/api";
import {
  ECOMMERCE_TEMPLATES_50,
  toBuilderDocumentFromTemplate50,
  type EcommerceTemplate50,
  type TemplateCategoryId,
} from "../../../../../cod-shared/templates/catalog-50";
import {
  NICHE_LANDING_THEMES_6,
  toBuilderDocumentFromNicheTheme,
} from "../../../../../cod-shared/templates/niche-landing-themes-6";
import type { LandingBuilderDocument } from "../../../../../cod-shared/landing-pages/builder";

type FilterPillId =
  | "all"
  | "apparel_footwear"
  | "cosmetics-skincare"
  | "perfumes-watches-luxury"
  | "electronics-gadgets"
  | "home-kitchen"
  | "auto-parts-accessories"
  | "kids-baby-care"
  | "fitness-wellness"
  | "direct-cod-flash-deals";

const CATEGORY_PILLS: Array<{ id: FilterPillId; labelKey: string; count: number; match: (cat: TemplateCategoryId) => boolean }> = [
  { id: "all", labelKey: "catalog_50.cat_all", count: 50, match: () => true },
  {
    id: "apparel_footwear",
    labelKey: "catalog_50.cat_apparel_footwear",
    count: 10,
    match: (c) => c === "sneakers-streetwear" || c === "fashion-apparel",
  },
  { id: "cosmetics-skincare", labelKey: "catalog_50.cat_cosmetics", count: 5, match: (c) => c === "cosmetics-skincare" },
  { id: "perfumes-watches-luxury", labelKey: "catalog_50.cat_luxury", count: 5, match: (c) => c === "perfumes-watches-luxury" },
  { id: "electronics-gadgets", labelKey: "catalog_50.cat_electronics", count: 5, match: (c) => c === "electronics-gadgets" },
  { id: "home-kitchen", labelKey: "catalog_50.cat_home", count: 5, match: (c) => c === "home-kitchen" },
  { id: "auto-parts-accessories", labelKey: "catalog_50.cat_auto", count: 5, match: (c) => c === "auto-parts-accessories" },
  { id: "kids-baby-care", labelKey: "catalog_50.cat_kids", count: 5, match: (c) => c === "kids-baby-care" },
  { id: "fitness-wellness", labelKey: "catalog_50.cat_fitness", count: 5, match: (c) => c === "fitness-wellness" },
  { id: "direct-cod-flash-deals", labelKey: "catalog_50.cat_flash", count: 5, match: (c) => c === "direct-cod-flash-deals" },
];

export function Catalog50GalleryModal({
  open,
  onClose,
  productId,
  onApplyToCurrent,
}: {
  open: boolean;
  onClose: () => void;
  productId?: string;
  onApplyToCurrent: (doc: LandingBuilderDocument) => void;
}) {
  const t = useT("landing-pages");
  const locale = useLocale();
  const [activePill, setActivePill] = useState<FilterPillId>("all");
  const [query, setQuery] = useState("");
  const [previewTemplate, setPreviewTemplate] = useState<EcommerceTemplate50 | null>(null);
  const [previewDevice, setPreviewDevice] = useState<"mobile" | "desktop">("mobile");
  const [cloning, setCloning] = useState(false);

  const visibleTemplates = useMemo(() => {
    const pill = CATEGORY_PILLS.find((p) => p.id === activePill) ?? CATEGORY_PILLS[0];
    const q = query.trim().toLowerCase();
    return ECOMMERCE_TEMPLATES_50.filter((tpl) => {
      if (!pill.match(tpl.category)) return false;
      if (!q) return true;
      return (
        tpl.nameAr.toLowerCase().includes(q) ||
        tpl.nameFr.toLowerCase().includes(q) ||
        tpl.badgeAr.toLowerCase().includes(q) ||
        tpl.id.toLowerCase().includes(q)
      );
    });
  }, [activePill, query]);

  function useInEditor(tpl: EcommerceTemplate50) {
    const doc = toBuilderDocumentFromTemplate50(tpl) as unknown as LandingBuilderDocument;
    onApplyToCurrent(doc);
    setPreviewTemplate(null);
    onClose();
    notify.success(t("catalog_50.applied"));
  }

  async function cloneAsNewPage(tpl: EcommerceTemplate50) {
    setCloning(true);
    try {
      const res = await apiFetch<{ success: boolean; data: { id: string } }>(
        "/api/landing-pages/from-template",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            templateId: tpl.id,
            productId,
            title: locale === "fr" ? tpl.nameFr : tpl.nameAr,
          }),
        }
      );
      if (res?.data?.id) {
        notify.success(t("catalog_50.cloned"));
        window.location.assign(`/landing-pages/${encodeURIComponent(res.data.id)}`);
      }
    } catch {
      notify.error(t("error_generic"));
    } finally {
      setCloning(false);
    }
  }

  return (
    <>
      <Dialog open={open} onClose={onClose} title={t("catalog_50.modal_title")}>
        <div className="space-y-4">
          <div className="space-y-2 rounded-xl border border-primary/25 bg-primary/5 p-3">
            <p className="text-xs font-bold text-primary">{t("niche_themes_6.section_title")}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {NICHE_LANDING_THEMES_6.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => {
                    const doc = toBuilderDocumentFromNicheTheme(theme) as unknown as LandingBuilderDocument;
                    onApplyToCurrent(doc);
                    onClose();
                    notify.success(t("catalog_50.applied"));
                  }}
                  className="flex flex-col items-start gap-1 rounded-lg border border-border bg-card p-2 text-start transition-colors hover:border-primary"
                >
                  <span
                    className="h-2 w-full rounded-full"
                    style={{ backgroundColor: theme.themeTokens.primaryColor }}
                  />
                  <span className="text-xs font-bold line-clamp-1">
                    {locale === "fr" ? theme.nameFr : locale === "en" ? theme.nameEn : theme.nameAr}
                  </span>
                  <span className="text-[10px] text-muted-foreground line-clamp-1">{theme.badgeAr}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_PILLS.map((pill) => {
                const active = pill.id === activePill;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setActivePill(pill.id)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    {`${t(pill.labelKey)} (${pill.count})`}
                  </button>
                );
              })}
            </div>
            <div className="w-full sm:w-64">
              <SearchInput
                value={query}
                onChange={setQuery}
                placeholder={t("catalog_50.search_placeholder")}
              />
            </div>
          </div>

          <div className="grid max-h-[60vh] grid-cols-1 gap-4 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
            {visibleTemplates.map((tpl) => {
              const title = locale === "fr" ? tpl.nameFr : tpl.nameAr;
              return (
                <div
                  key={tpl.id}
                  className="flex flex-col justify-between rounded-xl border border-border bg-card p-3 shadow-xs"
                >
                  <div>
                    {/* Styled Mini-Preview Thumbnail */}
                    <div
                      className="mb-3 rounded-lg border border-border/60 p-3 space-y-2"
                      style={{
                        backgroundColor: tpl.themeTokens.surfaceBg,
                        color: tpl.themeTokens.textColor,
                        borderRadius: tpl.themeTokens.borderRadius,
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                          style={{ backgroundColor: tpl.themeTokens.accentColor }}
                        >
                          {tpl.badgeAr}
                        </span>
                        <span className="text-[10px] opacity-75">{tpl.themeTokens.fontFamily}</span>
                      </div>
                      <p className="text-xs font-bold line-clamp-1">{tpl.nameAr}</p>
                      <div
                        className="h-6 w-full rounded-md text-center text-[10px] font-bold leading-6 text-white"
                        style={{ backgroundColor: tpl.themeTokens.primaryColor }}
                      >
                        {t("catalog_50.mini_cta")}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold truncate">{title}</h3>
                      <div className="flex items-center gap-1">
                        <Badge tone="info" size="sm">
                          {t("registry_gallery.framer_motion_badge")}
                        </Badge>
                        <Badge tone="neutral">{tpl.orderFormPlacement}</Badge>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="flex-1"
                      onClick={() => setPreviewTemplate(tpl)}
                    >
                      <Eye size={14} />
                      <span>{t("catalog_50.preview_btn")}</span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      className="flex-1"
                      onClick={() => useInEditor(tpl)}
                    >
                      <Sparkles size={14} />
                      <span>{t("catalog_50.use_btn")}</span>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Dialog>

      <Dialog
        open={Boolean(previewTemplate)}
        onClose={() => setPreviewTemplate(null)}
        title={previewTemplate ? (locale === "fr" ? previewTemplate.nameFr : previewTemplate.nameAr) : ""}
      >
        {previewTemplate && (
          <div className="space-y-4">
            <div className="space-y-2 rounded-xl border border-primary/25 bg-primary/5 p-3">
            <p className="text-xs font-bold text-primary">{t("niche_themes_6.section_title")}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {NICHE_LANDING_THEMES_6.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => {
                    const doc = toBuilderDocumentFromNicheTheme(theme) as unknown as LandingBuilderDocument;
                    onApplyToCurrent(doc);
                    onClose();
                    notify.success(t("catalog_50.applied"));
                  }}
                  className="flex flex-col items-start gap-1 rounded-lg border border-border bg-card p-2 text-start transition-colors hover:border-primary"
                >
                  <span
                    className="h-2 w-full rounded-full"
                    style={{ backgroundColor: theme.themeTokens.primaryColor }}
                  />
                  <span className="text-xs font-bold line-clamp-1">
                    {locale === "fr" ? theme.nameFr : locale === "en" ? theme.nameEn : theme.nameAr}
                  </span>
                  <span className="text-[10px] text-muted-foreground line-clamp-1">{theme.badgeAr}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={previewDevice === "mobile" ? "primary" : "secondary"}
                  onClick={() => setPreviewDevice("mobile")}
                >
                  <Smartphone size={14} />
                  <span>{t("catalog_50.mobile_375")}</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={previewDevice === "desktop" ? "primary" : "secondary"}
                  onClick={() => setPreviewDevice("desktop")}
                >
                  <Monitor size={14} />
                  <span>{t("catalog_50.desktop_1200")}</span>
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={cloning}
                  onClick={() => void cloneAsNewPage(previewTemplate)}
                >
                  <span>{t("catalog_50.create_page_btn")}</span>
                </Button>
                <Button type="button" onClick={() => useInEditor(previewTemplate)}>
                  <Sparkles size={14} />
                  <span>{t("catalog_50.use_btn")}</span>
                </Button>
              </div>
            </div>

            <div className="flex justify-center rounded-xl bg-muted/40 p-4">
              <div
                className="overflow-y-auto rounded-xl border border-border shadow-md transition-all"
                style={{
                  width: previewDevice === "mobile" ? "375px" : "100%",
                  maxWidth: "1200px",
                  maxHeight: "55vh",
                  backgroundColor: previewTemplate.themeTokens.surfaceBg,
                  color: previewTemplate.themeTokens.textColor,
                }}
              >
                <div className="space-y-3 p-4">
                  {previewTemplate.blocks.map((block) => (
                    <div
                      key={block.id}
                      className="rounded-lg border border-border/50 p-3"
                      style={{ borderRadius: previewTemplate.themeTokens.borderRadius }}
                    >
                      <p className="text-[11px] font-bold opacity-70">{block.type}</p>
                      <p className="mt-1 text-sm font-semibold">
                        {String(
                          block.content.headline ??
                            block.content.title ??
                            block.content.banner ??
                            block.content.text ??
                            block.type
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
}
