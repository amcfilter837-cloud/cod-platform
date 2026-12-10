import { useEffect, useRef, useState } from "react";
import {
  Check,
  Download,
  ExternalLink,
  Layers,
  Loader2,
  Paintbrush,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { RequireAuth } from "@/features/auth/components/RequireAuth";
import { useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import { resolveStorefrontBaseUrl } from "@/lib/storefront-url";
import {
  STOREFRONT_THEMES,
  STOREFRONT_THEME_REGISTRY,
  type StorefrontThemeId,
} from "@/theme/config";
import { getMyStore } from "@/features/settings/api";
import { saveMyStore } from "@/features/settings/store-summary";
import { getThemeDraft, activateTheme } from "../api";
import {
  INDUSTRY_PRESETS,
  exportCurrentThemePreset,
  parseThemePresetFile,
  applyThemePreset,
  type ThemePreset,
  type ThemeExportFile,
} from "../presets";
import {
  NICHE_DESIGN_PRESETS,
  NICHE_PRESET_KEYS,
} from "../../../../../cod-shared/templates/niche-presets";
import { FRAMER_MOTION_BADGE } from "../../../../../cod-shared/templates/showcase-resolver";
import {
  DEFAULT_STOREFRONT_TEMPLATE,
  STOREFRONT_TEMPLATES,
  STOREFRONT_TEMPLATE_REGISTRY,
  normalizeStorefrontTemplate,
  type StorefrontTemplateKey,
} from "../../../../../cod-shared/templates/solene-3d-ring";

const THEME_PALETTES: Record<StorefrontThemeId, string[]> = {
  "theme-00": ["#000000", "#ffffff", "#4b5563"],
  "theme-01": ["#111827", "#fef3c7", "#f3f4f6"],
  "theme-02": ["#0f172a", "#0284c7", "#10b981"],
  "theme-03": ["#f43f5e", "#fff1f2", "#10b981"],
  "theme-04": ["#18181b", "#ea580c", "#71717a"],
  "theme-05": ["#dc2626", "#ffffff", "#16a34a"],
};

function ThemesLibraryContent() {
  const t = useT("themes");
  const tSettings = useT("settings");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeThemeId, setActiveThemeId] = useState<StorefrontThemeId>("theme-00");
  const [activeTemplate, setActiveTemplate] = useState<StorefrontTemplateKey>(DEFAULT_STOREFRONT_TEMPLATE);
  const [activatingTemplate, setActivatingTemplate] = useState<StorefrontTemplateKey | null>(null);
  const [storeDomain, setStoreDomain] = useState<string | null>(null);
  const [storeName, setStoreName] = useState<string>("");
  const [locale, setLocale] = useState<"ar" | "fr" | "en">("ar");
  const [isLoading, setIsLoading] = useState(true);
  const [switchingId, setSwitchingId] = useState<string | null>(null);

  // Export / Import states
  const [isExporting, setIsExporting] = useState(false);
  const [pendingPreset, setPendingPreset] = useState<ThemePreset | ThemeExportFile | null>(null);
  const [isApplyingPreset, setIsApplyingPreset] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const store = await getMyStore();
        if (!cancelled && store) {
          if (store.themeId && store.themeId in STOREFRONT_THEME_REGISTRY) {
            setActiveThemeId(store.themeId as StorefrontThemeId);
          }
          setActiveTemplate(normalizeStorefrontTemplate(store.storefrontTemplate));
          setStoreDomain(store.domain ?? null);
          if (store.name) setStoreName(store.name);
          if (store.lang === "fr" || store.lang === "en" || store.lang === "ar") {
            setLocale(store.lang);
          }
        }
      } catch {
        // Fallback
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSwitchTheme = async (newThemeId: StorefrontThemeId) => {
    if (newThemeId === activeThemeId) return;
    setSwitchingId(newThemeId);
    try {
      await activateTheme(newThemeId);
      setActiveThemeId(newThemeId);
      notify.success(t("library.switched_success"));
    } catch (err: any) {
      notify.error(err?.message || t("library.switching"));
    } finally {
      setSwitchingId(null);
    }
  };

  const handleActivateTemplate = async (templateKey: StorefrontTemplateKey) => {
    if (activatingTemplate) return;
    setActivatingTemplate(templateKey);
    try {
      await saveMyStore({ storefrontTemplate: templateKey });
      setActiveTemplate(templateKey);
      notify.success(t("library.template_activated"));
    } catch (err: any) {
      notify.error(err?.message || t("library.template_activate"));
    } finally {
      setActivatingTemplate(null);
    }
  };

  // 1. Export Current Theme Configuration as .wocart-theme.json
  const handleExportTheme = async () => {
    setIsExporting(true);
    try {
      const draft = await getThemeDraft(activeThemeId);
      exportCurrentThemePreset(activeThemeId, storeName, draft);
      notify.success(t("presets.export_success"));
    } catch (err: any) {
      notify.error(err?.message || t("presets.export_btn"));
    } finally {
      setIsExporting(false);
    }
  };

  // 2. Import Preset File (.wocart-theme.json)
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const presetFile = await parseThemePresetFile(file);
      setPendingPreset(presetFile);
    } catch {
      notify.error(t("presets.invalid_file"));
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // 3. Confirm Apply Preset
  const handleConfirmApplyPreset = async () => {
    if (!pendingPreset) return;
    setIsApplyingPreset(true);
    try {
      const res = await applyThemePreset(pendingPreset);
      setActiveThemeId(res.themeKey);
      notify.success(t("presets.applied_success"));
      setPendingPreset(null);
    } catch (err: any) {
      notify.error(err?.message || t("presets.apply"));
    } finally {
      setIsApplyingPreset(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  const activeMeta = STOREFRONT_THEME_REGISTRY[activeThemeId];
  const activeTemplateMeta = STOREFRONT_TEMPLATE_REGISTRY[activeTemplate];
  const activeStageLabel = t(`library.stage_${activeTemplateMeta.stagePreset.replace(/-/g, "_")}`);
  const storefrontBaseUrl = resolveStorefrontBaseUrl(storeDomain, activeMeta.defaultPort);

  return (
    <div className="mx-auto max-w-6xl space-y-10 p-6 text-foreground">
      {/* Hidden file input for Preset Import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,.wocart-theme.json"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Page Title & Top Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-bold text-2xl tracking-tight">{t("library.title")}</h1>
          <p className="mt-1 text-muted-foreground text-sm">{t("library.description")}</p>
        </div>

        {/* Export / Import Action Buttons */}
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isExporting}
            onClick={handleExportTheme}
            className="gap-1.5 text-xs font-medium shadow-2xs"
          >
            {isExporting ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />}
            <span>{t("presets.export_btn")}</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            className="gap-1.5 text-xs font-medium shadow-2xs"
          >
            <Upload className="size-3.5" />
            <span>{t("presets.import_btn")}</span>
          </Button>
        </div>
      </div>

      {/* Active Theme Hero Card */}
      <div className="rounded-2xl border border-primary/30 bg-gradient-to-br from-card via-card to-primary/5 p-6 shadow-sm">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="success" className="font-medium text-white">
                <Check className="me-1 size-3" />
                {t("library.active_theme")}
              </Badge>
              <Badge tone="neutral" className="font-mono text-xs">
                {activeThemeId}
              </Badge>
              <Badge tone="info" data-testid="themes-active-stage-badge" className="text-xs">
                {t("library.stage_badge_label")}: {activeStageLabel}
              </Badge>
            </div>

            <h2 className="font-bold text-xl">{activeMeta.name.ar || activeMeta.name.en}</h2>
            <p className="max-w-2xl text-muted-foreground text-sm leading-relaxed">
              {activeMeta.description.ar || activeMeta.description.en}
            </p>

            {/* Palette dots */}
            <div className="flex items-center gap-1.5 pt-1">
              <span className="font-medium text-muted-foreground text-xs">Palette:</span>
              {THEME_PALETTES[activeThemeId].map((color) => (
                <div
                  key={color}
                  className="size-4 rounded-full border border-border shadow-2xs"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a href={`/themes/editor?theme=${activeThemeId}`}>
              <Button size="lg" className="gap-2 shadow-sm">
                <Paintbrush className="size-4" />
                <span>{t("library.customize")}</span>
              </Button>
            </a>
            <a
              href={`${storefrontBaseUrl}/?template=${encodeURIComponent(activeTemplateMeta.previewParam)}`}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="themes-active-live-preview"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
            >
              <span>{t("studio.live_preview")}</span>
              <ExternalLink className="size-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Storefront Templates & Product Image Stages */}
      <div className="space-y-4">
        <div>
          <h3 className="font-semibold text-lg">{t("library.storefront_templates_title")}</h3>
          <p className="mt-1 text-muted-foreground text-sm">{t("library.storefront_templates_desc")}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STOREFRONT_TEMPLATES.map((templateKey) => {
            const tplMeta = STOREFRONT_TEMPLATE_REGISTRY[templateKey];
            const isLive = activeTemplate === templateKey;
            const isActivating = activatingTemplate === templateKey;
            const stageLabel = t(`library.stage_${tplMeta.stagePreset.replace(/-/g, "_")}`);
            const previewHref = `${storefrontBaseUrl}/?template=${encodeURIComponent(tplMeta.previewParam)}`;

            return (
              <div
                key={templateKey}
                className={`flex flex-col justify-between rounded-xl border bg-card p-4 transition-all ${
                  isLive
                    ? "border-primary/50 shadow-sm ring-1 ring-primary/20"
                    : "border-border hover:border-border/80 hover:shadow-sm"
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={isLive ? "info" : "neutral"} className="text-[11px]">
                      {t("library.stage_badge_label")}: {stageLabel}
                    </Badge>
                    {isLive && (
                      <Badge tone="success" className="text-[11px]">
                        <Check className="me-1 size-3" />
                        {t("library.template_active")}
                      </Badge>
                    )}
                  </div>
                  <h4 className="font-semibold text-sm">{tplMeta.label[locale] || tplMeta.label.en}</h4>
                  <p className="line-clamp-2 text-muted-foreground text-xs leading-relaxed">
                    {tplMeta.description[locale] || tplMeta.description.en}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-border pt-3">
                  <Button
                    type="button"
                    size="sm"
                    variant={isLive ? "secondary" : "primary"}
                    disabled={Boolean(activatingTemplate) || isLive}
                    onClick={() => void handleActivateTemplate(templateKey)}
                    className="flex-1 text-xs"
                  >
                    {isActivating ? (
                      <Loader2 className="size-3 animate-spin" />
                    ) : isLive ? (
                      <Check className="size-3" />
                    ) : null}
                    <span>{isLive ? t("library.template_active") : t("library.template_activate")}</span>
                  </Button>
                  <a
                    href={previewHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
                  >
                    <span>{t("studio.live_preview")}</span>
                    <ExternalLink className="size-3" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Available Themes Catalog */}
      <div className="space-y-4">
        <h3 className="font-semibold text-lg">{t("library.available_themes")}</h3>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {STOREFRONT_THEMES.map((id) => {
            const meta = STOREFRONT_THEME_REGISTRY[id];
            const isActive = id === activeThemeId;
            const isSwitching = switchingId === id;

            return (
              <div
                key={id}
                className={`flex flex-col justify-between rounded-xl border bg-card p-5 transition-all ${
                  isActive
                    ? "border-primary/50 shadow-sm ring-1 ring-primary/20"
                    : "border-border hover:border-border/80 hover:shadow-sm"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-muted-foreground">{id}</span>
                    {isActive ? (
                      <Badge tone="success" className="text-white text-[11px]">
                        <Check className="me-1 size-3" />
                        Active
                      </Badge>
                    ) : (
                      <span className="font-mono text-muted-foreground text-xs">
                        Port {meta.defaultPort}
                      </span>
                    )}
                  </div>

                  <h4 className="font-semibold text-base">{meta.name.ar || meta.name.en}</h4>
                  <p className="line-clamp-2 text-muted-foreground text-xs leading-relaxed">
                    {meta.description.ar || meta.description.en}
                  </p>

                  {/* Palette preview */}
                  <div className="flex items-center gap-1.5 pt-1">
                    {THEME_PALETTES[id].map((color) => (
                      <div
                        key={color}
                        className="size-3.5 rounded-full border border-border"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-border pt-4">
                  <a href={`/themes/editor?theme=${id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full gap-1.5 text-xs">
                      <Paintbrush className="size-3" />
                      <span>{t("library.customize")}</span>
                    </Button>
                  </a>

                  {!isActive && (
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={isSwitching}
                      onClick={() => handleSwitchTheme(id)}
                      className="flex-1 text-xs"
                    >
                      {isSwitching ? (
                        <Loader2 className="size-3 animate-spin" />
                      ) : (
                        <span>{t("library.switch")}</span>
                      )}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Built-in Industry Presets Section */}
      <div className="space-y-4 border-t border-border pt-8">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <Sparkles className="size-5 text-primary" />
            <h3 className="font-bold text-xl tracking-tight">{t("presets.built_in_title")}</h3>
          </div>
          <p className="text-muted-foreground text-sm">{t("presets.built_in_desc")}</p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {INDUSTRY_PRESETS.map((preset) => {
            const presetName = preset.name[locale] || preset.name.ar || preset.name.en;
            const presetDesc = preset.description[locale] || preset.description.ar || preset.description.en;

            return (
              <div
                key={preset.id}
                className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-xs transition-all hover:border-primary/40 hover:shadow-md"
              >
                <div className="space-y-4">
                  {/* Badges */}
                  <div className="flex items-center justify-between">
                    <Badge tone="neutral" className="bg-primary/10 text-primary font-medium text-xs">
                      {t(preset.tagKey)}
                    </Badge>
                    <span className="font-mono text-xs text-muted-foreground">{preset.themeKey}</span>
                  </div>

                  <div>
                    <h4 className="font-bold text-base leading-snug">{presetName}</h4>
                    <p className="mt-1.5 text-muted-foreground text-xs leading-relaxed line-clamp-3">
                      {presetDesc}
                    </p>
                  </div>

                  {/* Palette preview */}
                  <div className="space-y-1.5 border-t border-border/60 pt-3 text-xs">
                    <span className="font-medium text-muted-foreground text-[11px] uppercase tracking-wider">
                      {t("presets.preview_palette")}:
                    </span>
                    <div className="flex items-center gap-2">
                      {preset.previewColors.map((color) => (
                        <div
                          key={color}
                          className="size-5 rounded-full border border-border shadow-2xs"
                          style={{ backgroundColor: color }}
                          title={color}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Typography & Style Preview */}
                  <div className="space-y-1 text-xs text-muted-foreground">
                    <span className="font-medium text-[11px] uppercase tracking-wider">
                      {t("presets.preview_fonts")}:
                    </span>
                    <p className="font-medium text-foreground">
                      {preset.headingFont} / {preset.bodyFont}
                    </p>
                  </div>

                  {/* Key Sections Checklist */}
                  <div className="space-y-1.5 border-t border-border/60 pt-3 text-xs">
                    <span className="font-medium text-muted-foreground text-[11px] uppercase tracking-wider">
                      {t("presets.preview_sections")}:
                    </span>
                    <ul className="space-y-1 text-muted-foreground">
                      {preset.keySections.slice(0, 3).map((sec, idx) => (
                        <li key={idx} className="flex items-center gap-1.5 text-xs">
                          <Check className="size-3 text-emerald-500 shrink-0" />
                          <span className="truncate">{sec[locale] || sec.ar || sec.en}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-6 border-t border-border pt-4">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setPendingPreset(preset)}
                    className="w-full gap-1.5 text-xs font-semibold shadow-xs"
                  >
                    <Layers className="size-3.5" />
                    <span>{t("presets.apply")}</span>
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Specialized Store Niches (Framer Motion & Swatches) */}
      <div className="space-y-4 border-t border-border pt-8">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <Sparkles className="size-5 text-primary" />
            <h3 className="font-bold text-xl tracking-tight">{t("niches.title")}</h3>
          </div>
          <p className="text-muted-foreground text-sm">{t("niches.description")}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {NICHE_PRESET_KEYS.map((nicheKey) => {
            const niche = NICHE_DESIGN_PRESETS[nicheKey];
            const swatches = [
              { label: "bg", color: niche.bg },
              { label: "surface", color: niche.surface },
              { label: "ink", color: niche.ink },
              { label: "accent", color: niche.accent },
            ];
            const optionAxes = [
              niche.optionSchema.primary,
              ...(niche.optionSchema.secondary ? [niche.optionSchema.secondary] : []),
            ];
            const optionLabels = optionAxes
              .map((ax) => ax.labels[locale] || ax.labels.ar || ax.labels.en)
              .join(" • ");

            return (
              <div
                key={nicheKey}
                className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-xs transition-all hover:border-primary/40 hover:shadow-md"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="neutral" className="bg-primary/10 text-primary font-medium text-[11px]">
                      {FRAMER_MOTION_BADGE[locale] || FRAMER_MOTION_BADGE.ar}
                    </Badge>
                    <span className="font-mono text-[11px] text-muted-foreground">{nicheKey}</span>
                  </div>

                  <div>
                    <h4 className="font-bold text-base leading-snug">
                      {tSettings(`store.niche_preset_${nicheKey}`)}
                    </h4>
                    <p className="mt-1 font-mono text-muted-foreground text-xs">
                      {niche.motionComponent} • {niche.heroStyle}
                    </p>
                  </div>

                  {/* Color Swatches */}
                  <div className="flex items-center justify-between border-t border-border/60 pt-2.5 text-xs">
                    <span className="font-medium text-muted-foreground text-[11px]">
                      {t("niches.swatches_label")}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {swatches.map((sw) => (
                        <div
                          key={`${nicheKey}-${sw.label}`}
                          className="size-4 rounded-full border border-border shadow-2xs"
                          style={{ backgroundColor: sw.color }}
                          title={sw.color}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Option Types */}
                  {optionLabels && (
                    <div className="space-y-1 text-xs">
                      <span className="font-medium text-muted-foreground text-[11px]">
                        {t("niches.options_label")}:
                      </span>
                      <p className="font-medium text-foreground text-xs">{optionLabels}</p>
                    </div>
                  )}
                </div>

                <div className="mt-4 border-t border-border pt-3">
                  <a
                    href={`${resolveStorefrontBaseUrl(undefined, activeMeta.defaultPort)}/?niche=${encodeURIComponent(nicheKey)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-xs font-semibold transition-colors hover:bg-muted"
                  >
                    <span>{t("niches.preview_btn")}</span>
                    <ExternalLink className="size-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Preset Apply Confirmation Modal */}
      {pendingPreset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="flex w-full max-w-md flex-col rounded-2xl border border-border bg-card p-6 shadow-2xl text-card-foreground">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="size-5 text-primary" />
                <h3 className="font-bold text-base">{t("presets.confirm_title")}</h3>
              </div>
              <button
                type="button"
                onClick={() => setPendingPreset(null)}
                className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="py-4 space-y-3 text-xs">
              <p className="text-muted-foreground leading-relaxed">
                {t("presets.confirm_desc")}
              </p>

              <div className="rounded-xl border border-border bg-muted/30 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-foreground">
                    {"name" in pendingPreset && typeof pendingPreset.name === "object"
                      ? pendingPreset.name[locale] || pendingPreset.name.ar || pendingPreset.name.en
                      : "presetName" in pendingPreset && pendingPreset.presetName
                      ? pendingPreset.presetName
                      : t("studio.custom_preset")}
                  </span>
                  <Badge tone="neutral" className="font-mono text-xs">
                    {pendingPreset.themeKey}
                  </Badge>
                </div>

                {"previewColors" in pendingPreset && Array.isArray(pendingPreset.previewColors) && (
                  <div className="flex items-center gap-1.5 pt-1">
                    {pendingPreset.previewColors.map((color: string) => (
                      <div
                        key={color}
                        className="size-4 rounded-full border border-border"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPendingPreset(null)}
                disabled={isApplyingPreset}
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={isApplyingPreset}
                onClick={handleConfirmApplyPreset}
                className="gap-1.5 bg-primary text-primary-foreground font-semibold"
              >
                {isApplyingPreset ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Check className="size-3.5" />
                )}
                <span>{isApplyingPreset ? t("presets.applying") : t("presets.apply")}</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ThemesLibraryPageApp() {
  return (
    <RequireAuth>
      <ThemesLibraryContent />
    </RequireAuth>
  );
}
