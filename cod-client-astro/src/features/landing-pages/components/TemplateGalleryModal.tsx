import { useEffect, useRef, useState } from "react";
import { Check, ExternalLink, LayoutTemplate, Loader2, Trash2, UploadCloud } from "lucide-react";
import { Badge, Button, Dialog } from "@/components/ui";
import { useLocale, useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import { resolveStorefrontBaseUrl } from "@/lib/storefront-url";
import {
  LANDING_TEMPLATES,
  cloneTemplateDocument,
  type CustomHtmlTemplatePayload,
  type LandingBuilderDocument,
  type LandingTemplateId,
  type LandingTemplateRecord,
} from "../../../../../cod-shared/landing-pages/builder";
import { SECTORS_16, type SectorThemeMeta, type StockSyncPolicy } from "../../../../../cod-shared/templates/sectors-16";
import {
  deleteLandingTemplate,
  listLandingTemplates,
  uploadLandingTemplate,
} from "../api";
import { UnifiedTemplateGallery } from "./UnifiedTemplateGallery";

export function TemplateGalleryModal({
  open,
  onClose,
  selectedId,
  onSelect,
  onSelectSector,
}: {
  open: boolean;
  onClose: () => void;
  selectedId?: LandingTemplateId;
  onSelect: (doc: LandingBuilderDocument) => void;
  onSelectSector?: (sector: SectorThemeMeta) => void;
}) {
  const t = useT("landing-pages");
  const locale = useLocale();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploaded, setUploaded] = useState<LandingTemplateRecord[]>([]);
  const [uploading, setUploading] = useState(false);
  const [subSectorFilter, setSubSectorFilter] = useState<"all" | "men" | "women" | "kids" | "footwear" | "kids_baby" | "robe_blanche" | "trousseau_lingerie" | "appliances_electronics" | "gifts_boxes" | "cosmetics_makeup" | "skincare" | "press_on_nails" | "jewelry_accessories">("all");
  const [policyFilter, setPolicyFilter] = useState<"all" | StockSyncPolicy>("all");
  const storefrontBaseUrl = resolveStorefrontBaseUrl();

  const visibleSectors = policyFilter === "all"
    ? SECTORS_16
    : SECTORS_16.filter((s) => s.defaultStockSyncPolicy === policyFilter);

  const visibleTemplates = subSectorFilter === "all"
    ? LANDING_TEMPLATES
    : LANDING_TEMPLATES.filter((tpl) => tpl.subSector === subSectorFilter || tpl.sector === subSectorFilter);

  useEffect(() => {
    if (!open) return;
    let active = true;
    void listLandingTemplates()
      .then((rows) => {
        if (active) setUploaded(rows);
      })
      .catch(() => {
        // Non-critical
      });
    return () => {
      active = false;
    };
  }, [open]);

  async function handleFileUpload(file: File | undefined) {
    if (!file || uploading) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.set("file", file);
      form.set("name", file.name.replace(/\.(json|html|htm|zip)$/i, ""));
      form.set("category", "custom");
      const created = await uploadLandingTemplate(form);
      setUploaded((prev) => [created, ...prev]);
      notify.success(t("builder.upload_template_success"));
      applyUploadedTemplate(created);
    } catch {
      notify.error(t("error_generic"));
    } finally {
      setUploading(false);
    }
  }

  function applyUploadedTemplate(record: LandingTemplateRecord) {
    try {
      const parsed = JSON.parse(record.templatePayloadJson) as Record<string, unknown>;
      if (record.mode === "custom_html") {
        const base = cloneTemplateDocument("blank");
        onSelect({
          ...base,
          mode: "custom_html",
          customHtml: parsed as unknown as CustomHtmlTemplatePayload,
        });
      } else {
        onSelect({
          ...(parsed as unknown as LandingBuilderDocument),
          mode: "builder",
        });
      }
      onClose();
    } catch {
      notify.error(t("error_generic"));
    }
  }

  async function handleDeleteUploaded(id: string) {
    try {
      await deleteLandingTemplate(id);
      setUploaded((prev) => prev.filter((r) => r.id !== id));
    } catch {
      notify.error(t("error_generic"));
    }
  }

  return (
    <Dialog open={open} onClose={onClose} title={t("builder.templates_title")}>
      <div className="space-y-4">
        {/* Upload Ready-Made Template (.json, .html, .zip) */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void handleFileUpload(e.dataTransfer.files?.[0]);
          }}
          className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-primary/40 bg-primary/5 p-4 text-center"
        >
          <input
            ref={fileRef}
            type="file"
            accept=".json,.html,.htm,.zip"
            className="hidden"
            onChange={(e) => void handleFileUpload(e.currentTarget.files?.[0])}
          />
          <div className="flex items-center gap-2 text-xs font-bold text-foreground">
            {uploading ? <Loader2 size={16} className="animate-spin text-primary" /> : <UploadCloud size={16} className="text-primary" />}
            <span>{t("builder.upload_template_title")}</span>
          </div>
          <p className="text-[11px] text-muted-foreground">{t("builder.upload_template_hint")}</p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
          >
            {t("builder.upload_template_btn")}
          </Button>
        </div>

        <div className="max-h-[55vh] space-y-4 overflow-y-auto pe-1">
          {uploaded.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-muted-foreground">
                {t("builder.uploaded_templates_title")}
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {uploaded.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="flex flex-col justify-between rounded-xl border border-border bg-card p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="truncate text-sm font-semibold text-foreground">{tpl.name}</h4>
                        <div className="mt-1">
                          <Badge tone={tpl.mode === "custom_html" ? "info" : "neutral"}>
                            {tpl.mode === "custom_html" ? t("builder.custom_html_badge") : t("builder.builder_badge")}
                          </Badge>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleDeleteUploaded(tpl.id)}
                        className="rounded p-1 text-muted-foreground hover:bg-rose-500/10 hover:text-rose-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      className="mt-3 w-full"
                      onClick={() => applyUploadedTemplate(tpl)}
                    >
                      {t("builder.use_template")}
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <UnifiedTemplateGallery
            selectedTemplateId={selectedId}
            onSelectDocument={(doc) => {
              onSelect(doc);
              onClose();
            }}
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">{t("builder.templates_subtitle")}</p>
            <a
              href={`${storefrontBaseUrl}/?template=vitrine`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
            >
              <span>{t("new.vitrine_preview")}</span>
              <ExternalLink size={11} aria-hidden="true" />
            </a>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(["all", "men", "women", "kids", "footwear", "kids_baby", "robe_blanche", "trousseau_lingerie", "appliances_electronics", "gifts_boxes", "cosmetics_makeup", "skincare", "press_on_nails", "jewelry_accessories"] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setSubSectorFilter(key)}
                className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  subSectorFilter === key
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-primary/40"
                }`}
              >
                {t(`sector1_filters.${key}`)}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {visibleTemplates.map((tpl) => {
              const name = locale === "ar" ? tpl.nameAr : locale === "fr" ? tpl.nameFr : tpl.nameEn;
              const desc = locale === "ar" ? tpl.descAr : locale === "fr" ? tpl.descFr : tpl.descEn;
              const isSelected = selectedId === tpl.id;
              const { colors, shape } = tpl.document.pageDesign;
              return (
                <div
                  key={tpl.id}
                  className={`flex flex-col justify-between rounded-xl border p-3 transition-all ${
                    isSelected ? "border-primary ring-2 ring-primary/20" : "border-border hover:border-foreground/30"
                  }`}
                >
                  <div>
                    <div
                      className="mb-3 flex h-28 flex-col justify-between overflow-hidden border p-2.5"
                      style={{
                        backgroundColor: colors.background,
                        borderColor: colors.accentBadge,
                        borderRadius: shape.borderRadius,
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="inline-block h-2 w-12 rounded-full"
                          style={{ backgroundColor: colors.accentBadge }}
                        />
                        <div className="flex gap-1">
                          <span className="size-2.5 rounded-full border border-black/10" style={{ backgroundColor: colors.background }} />
                          <span className="size-2.5 rounded-full border border-black/10" style={{ backgroundColor: colors.primaryButton }} />
                          <span className="size-2.5 rounded-full border border-black/10" style={{ backgroundColor: colors.accentBadge }} />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <div className="h-2.5 w-3/4 rounded" style={{ backgroundColor: colors.textPrimary, opacity: 0.85 }} />
                        <div className="h-2 w-1/2 rounded" style={{ backgroundColor: colors.textSecondary, opacity: 0.55 }} />
                      </div>
                      <div
                        className="flex h-6 w-full items-center justify-center text-[10px] font-semibold"
                        style={{
                          backgroundColor: colors.primaryButton,
                          color: colors.primaryButtonText,
                          borderRadius: shape.buttonStyle === "pill" ? "9999px" : shape.borderRadius,
                        }}
                      >
                        <LayoutTemplate size={11} className="me-1" />
                        {tpl.document.blocks.length}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-semibold text-foreground">{name}</h4>
                      {isSelected && <Check size={15} className="shrink-0 text-primary" />}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <Badge tone="info" size="sm">
                        {t("registry_gallery.framer_motion_badge")}
                      </Badge>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{desc}</p>
                    {(tpl.id === "solene_3d_ring" || tpl.id === "solene-3d-ring-lookbook") && (
                      <a
                        href={`${storefrontBaseUrl}/?template=solene`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="mt-2 inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                      >
                        <span>{t("solene.preview_link")}</span>
                        <ExternalLink size={10} aria-hidden="true" />
                      </a>
                    )}
                    {(tpl.id === "urban_studio_editorial" || tpl.id === "urban-studio-editorial") && (
                      <a
                        href={`${storefrontBaseUrl}/?template=urban-studio`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="mt-2 inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                      >
                        <span>{t("new.urban_studio_preview")}</span>
                        <ExternalLink size={10} aria-hidden="true" />
                      </a>
                    )}
                    {(tpl.id === "velvetica_dark_lookbook" || tpl.id === "velvetica-dark-lookbook") && (
                      <a
                        href={`${storefrontBaseUrl}/?template=velvetica`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="mt-2 inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                      >
                        <span>{t("new.velvetica_preview")}</span>
                        <ExternalLink size={10} aria-hidden="true" />
                      </a>
                    )}
                    {(tpl.id === "dropso_editorial_dtc" || tpl.id === "dropso-editorial-dtc") && (
                      <a
                        href={`${storefrontBaseUrl}/?template=dropso`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="mt-2 inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-0.5 text-[11px] font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                      >
                        <span>{t("new.dropso_preview")}</span>
                        <ExternalLink size={10} aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  <Button
                    size="sm"
                    variant={isSelected ? "primary" : "secondary"}
                    className="mt-3 w-full"
                    onClick={() => {
                      onSelect(cloneTemplateDocument(tpl.id));
                      onClose();
                    }}
                  >
                    {t("builder.use_template")}
                  </Button>
                </div>
              );
            })}
          </div>

          <div className="space-y-2 border-t border-border pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-foreground">{t("sectors_16.title")}</h4>
              <div className="flex flex-wrap gap-1">
                {(["all", "realtime_variant"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPolicyFilter(p)}
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                      policyFilter === p
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-muted-foreground"
                    }`}
                  >
                    {p === "all" ? t("sector1_filters.all") : t(`stock_sync.${p}`)}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {visibleSectors.map((sector) => {
                const sName = locale === "ar" ? sector.nameAr : locale === "fr" ? sector.nameFr : sector.nameEn;
                const sDesc = locale === "ar" ? sector.descAr : locale === "fr" ? sector.descFr : sector.descEn;
                return (
                  <div key={sector.key} className="flex flex-col justify-between rounded-xl border border-border bg-card p-3">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-foreground">
                          {sector.number}. {sName}
                        </span>
                        <div className="flex flex-wrap items-center gap-1">
                          <Badge tone="info" size="sm">
                            {t("registry_gallery.framer_motion_badge")}
                          </Badge>
                          <Badge tone="neutral">{t(`stock_sync.${sector.defaultStockSyncPolicy}`)}</Badge>
                        </div>
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">{sDesc}</p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="mt-2.5 w-full"
                      onClick={() => {
                        if (onSelectSector) {
                          onSelectSector(sector);
                        } else {
                          onSelect({
                            templateId: "direct-cod",
                            mode: "builder",
                            pageDesign: sector.pageDesign,
                            blocks: sector.blocks(),
                          });
                        }
                        onClose();
                      }}
                    >
                      {t("builder.use_template")}
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
