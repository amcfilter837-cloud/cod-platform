import { useEffect, useRef, useState } from "react";
import {
  Check,
  Download,
  ExternalLink,
  Layers,
  Loader2,
  Paintbrush,
  Search,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { Badge, Button, Input } from "@/components/ui";
import { RequireAuth } from "@/features/auth/components/RequireAuth";
import { useLocale, useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import { resolveStorefrontBaseUrl } from "@/lib/storefront-url";
import {
  STOREFRONT_THEME_REGISTRY,
  type StorefrontThemeId,
} from "@/theme/config";
import { getMyStore } from "@/features/settings/api";
import { saveMyStore } from "@/features/settings/store-summary";
import { getThemeDraft, activateTheme, listThemes } from "../api";
import {
  INDUSTRY_PRESETS,
  exportCurrentThemePreset,
  parseThemePresetFile,
  applyThemePreset,
  type ThemePreset,
  type ThemeExportFile,
} from "../presets";
import {
  resolveNichePresetKey,
  type NichePresetKey,
} from "../../../../../cod-shared/templates/niche-presets";
import {
  getUnifiedTemplatesCatalog,
  resolveThemeFolder,
  type UnifiedCatalogEntry,
  type UnifiedCatalogKind,
  type UnifiedThemeEntry,
} from "../../../../../cod-shared/templates/unified-catalog";
import { groupThemesByNiche } from "../../../../../cod-shared/templates/niche-groups";
import {
  DEFAULT_STOREFRONT_MOTION_MODE,
  DEFAULT_STOREFRONT_TEMPLATE,
  STOREFRONT_MOTION_MODES,
  STOREFRONT_TEMPLATE_REGISTRY,
  normalizeStorefrontMotionMode,
  normalizeStorefrontTemplate,
  type StorefrontMotionMode,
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
  const locale = useLocale();
  const t = useT("themes");
  const tSettings = useT("settings");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeThemeId, setActiveThemeId] = useState<StorefrontThemeId>("theme-00");
  const [activeTemplate, setActiveTemplate] = useState<StorefrontTemplateKey>(DEFAULT_STOREFRONT_TEMPLATE);
  const [activeNiche, setActiveNiche] = useState<NichePresetKey>("apparel");
  const [activeMotionMode, setActiveMotionMode] = useState<StorefrontMotionMode>(DEFAULT_STOREFRONT_MOTION_MODE);
  const [isUpdatingMotionMode, setIsUpdatingMotionMode] = useState(false);
  const [catalogEntries, setCatalogEntries] = useState<UnifiedCatalogEntry[]>(() => getUnifiedTemplatesCatalog());
  const [catalogFilter, setCatalogFilter] = useState<"all" | UnifiedCatalogKind>("all");
  const [selectedNicheGroup, setSelectedNicheGroup] = useState<string>("all");
  const [catalogSearch, setCatalogSearch] = useState("");
  const [activatingEntryId, setActivatingEntryId] = useState<string | null>(null);
  const [activeCatalogThemeId, setActiveCatalogThemeId] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      return window.localStorage.getItem("partix:active_catalog_theme_id");
    } catch {
      return null;
    }
  });
  const [storeDomain, setStoreDomain] = useState<string | null>(null);
  const [storeName, setStoreName] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);

  // Export / Import states
  const [isExporting, setIsExporting] = useState(false);
  const [pendingPreset, setPendingPreset] = useState<ThemePreset | ThemeExportFile | null>(null);
  const [isApplyingPreset, setIsApplyingPreset] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [store, themesRes] = await Promise.all([
          getMyStore().catch(() => null),
          listThemes().catch(() => null),
        ]);
        if (!cancelled) {
          if (store) {
            if (store.themeId && store.themeId in STOREFRONT_THEME_REGISTRY) {
              setActiveThemeId(store.themeId as StorefrontThemeId);
            }
            setActiveTemplate(normalizeStorefrontTemplate(store.storefrontTemplate));
            setActiveNiche(resolveNichePresetKey(store.storeSector));
            if (store.motionMode) {
              setActiveMotionMode(normalizeStorefrontMotionMode(store.motionMode));
            } else if (themesRes?.activeMotionMode) {
              setActiveMotionMode(normalizeStorefrontMotionMode(themesRes.activeMotionMode));
            }
            setStoreDomain(store.domain ?? null);
            if (store.name) setStoreName(store.name);
          }
          if (themesRes?.catalog && themesRes.catalog.length > 0) {
            setCatalogEntries(themesRes.catalog);
          }
        }
      } catch {
        // Fallback to local shared catalog
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleToggleMotionMode = async (mode: StorefrontMotionMode) => {
    if (isUpdatingMotionMode || activeMotionMode === mode) return;
    setIsUpdatingMotionMode(true);
    try {
      await saveMyStore({ motionMode: mode });
      setActiveMotionMode(mode);
      notify.success(t("library.motion_mode_updated"));
    } catch (err: any) {
      notify.error(err?.message || t("library.switching"));
    } finally {
      setIsUpdatingMotionMode(false);
    }
  };

  const handleActivateNicheTheme = async (theme: UnifiedThemeEntry) => {
    if (activatingEntryId) return;
    setActivatingEntryId(theme.id);
    try {
      const normalizedNiche = resolveNichePresetKey(theme.niche);
      if (theme.id.startsWith("theme-")) {
        const themeId = theme.id as StorefrontThemeId;
        await activateTheme(themeId);
        await saveMyStore({ storeSector: normalizedNiche });
        setActiveThemeId(themeId);
        setActiveNiche(normalizedNiche);
        setActiveCatalogThemeId(theme.id);
        try {
          window.localStorage.setItem("partix:active_catalog_theme_id", theme.id);
        } catch {}
        notify.success(t("library.switched_success"));
      } else {
        const templateKey = normalizeStorefrontTemplate(theme.id);
        await saveMyStore({
          storefrontTemplate: templateKey,
          storeSector: normalizedNiche,
        });
        setActiveTemplate(templateKey);
        setActiveNiche(normalizedNiche);
        setActiveCatalogThemeId(theme.id);
        try {
          window.localStorage.setItem("partix:active_catalog_theme_id", theme.id);
        } catch {}
        notify.success(t("library.template_activated"));
      }
    } catch (err: any) {
      notify.error(err?.message || t("library.switching"));
    } finally {
      setActivatingEntryId(null);
    }
  };

  const handleActivateEntry = async (entry: UnifiedCatalogEntry) => {
    if (activatingEntryId) return;
    setActivatingEntryId(entry.id);
    try {
      if (entry.kind === "template") {
        const templateKey = entry.key as StorefrontTemplateKey;
        await saveMyStore({ storefrontTemplate: templateKey });
        setActiveTemplate(templateKey);
        notify.success(t("library.template_activated"));
      } else if (entry.kind === "niche") {
        const nicheKey = entry.key as NichePresetKey;
        await saveMyStore({
          storeSector: nicheKey,
          storefrontTemplate: entry.linkedTemplate,
        });
        setActiveNiche(nicheKey);
        setActiveTemplate(entry.linkedTemplate);
        notify.success(t("library.niche_activated"));
      } else {
        const themeId = entry.key as StorefrontThemeId;
        await activateTheme(themeId);
        setActiveThemeId(themeId);
        notify.success(t("library.switched_success"));
      }
    } catch (err: any) {
      notify.error(err?.message || t("library.switching"));
    } finally {
      setActivatingEntryId(null);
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
  const activeStageKey = `library.stage_${activeTemplateMeta.stagePreset.replace(/-/g, "_")}`;
  const rawActiveStage = t(activeStageKey);
  const activeStageLabel =
    rawActiveStage && rawActiveStage !== activeStageKey
      ? rawActiveStage
      : activeTemplateMeta.label[locale] || activeTemplateMeta.label.ar || activeTemplateMeta.label.en;
  const storefrontBaseUrl = resolveStorefrontBaseUrl(storeDomain, activeMeta.defaultPort);

  const nicheGroups = groupThemesByNiche();
  const visibleNicheGroups = nicheGroups.filter(
    (g) => selectedNicheGroup === "all" || g.niche === selectedNicheGroup,
  );

  const normalizedQuery = catalogSearch.trim().toLowerCase();
  const filteredCatalog = catalogEntries.filter((entry) => {
    if (catalogFilter !== "all" && entry.kind !== catalogFilter) return false;
    if (!normalizedQuery) return true;
    const haystack = [
      entry.key,
      entry.title.ar,
      entry.title.en,
      entry.title.fr,
      entry.description.ar,
      entry.description.en,
      entry.description.fr,
      entry.stagePreset,
      entry.motionComponent,
      ...entry.linkedNiches,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  const filterTabs: { id: "all" | UnifiedCatalogKind; label: string; count: number }[] = [
    { id: "all", label: t("library.filter_all"), count: catalogEntries.length },
    { id: "template", label: t("library.filter_template"), count: catalogEntries.filter((e) => e.kind === "template").length },
    { id: "niche", label: t("library.filter_niche"), count: catalogEntries.filter((e) => e.kind === "niche").length },
    { id: "theme", label: t("library.filter_theme"), count: catalogEntries.filter((e) => e.kind === "theme").length },
  ];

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

            <h2 className="font-bold text-xl">{activeMeta.name[locale] || activeMeta.name.ar || activeMeta.name.en}</h2>
            <p className="max-w-2xl text-muted-foreground text-sm leading-relaxed">
              {activeMeta.description[locale] || activeMeta.description.ar || activeMeta.description.en}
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

            {/* Motion Stage Mode Toggle */}
            <div className="flex flex-wrap items-center gap-2 pt-1" data-testid="themes-motion-mode-toggle">
              <span className="font-medium text-muted-foreground text-xs">{t("library.motion_mode_label")}:</span>
              <div className="inline-flex rounded-lg border border-border bg-background p-0.5">
                {STOREFRONT_MOTION_MODES.map((mode) => {
                  const selected = activeMotionMode === mode;
                  const label =
                    mode === "cine-storyboard"
                      ? t("library.motion_mode_cine_storyboard")
                      : mode === "3d-stage"
                        ? t("library.motion_mode_3d_stage")
                        : t("library.motion_mode_editorial");
                  return (
                    <button
                      key={mode}
                      type="button"
                      disabled={isUpdatingMotionMode}
                      onClick={() => handleToggleMotionMode(mode)}
                      data-testid={`themes-motion-mode-${mode}`}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        selected
                          ? "bg-primary text-primary-foreground shadow-2xs"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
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
              href={`${storefrontBaseUrl}/?template=${encodeURIComponent(activeTemplateMeta.previewParam)}&niche=${encodeURIComponent(activeNiche)}&motionMode=${encodeURIComponent(activeMotionMode)}`}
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

      {/* 21 Themes Grouped by Niche */}
      <div className="space-y-5 overflow-x-clip" data-testid="niche-grouped-themes">
        <div className="space-y-1">
          <h3 className="font-bold text-xl tracking-tight">
            {t("library.niche_groups_title", { count: nicheGroups.reduce((acc, g) => acc + g.themes.length, 0) })}
          </h3>
          <p className="text-muted-foreground text-sm">{t("library.niche_groups_desc")}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setSelectedNicheGroup("all")}
            data-testid="niche-tab-all"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              selectedNicheGroup === "all"
                ? "border-primary bg-primary text-primary-foreground shadow-2xs"
                : "border-border bg-card text-foreground hover:border-primary/40"
            }`}
          >
            <span>{t("library.niche_all_tab")}</span>
            <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${selectedNicheGroup === "all" ? "bg-primary-foreground/20" : "bg-muted text-muted-foreground"}`}>
              {nicheGroups.reduce((acc, g) => acc + g.themes.length, 0)}
            </span>
          </button>
          {nicheGroups.map((group) => {
            const groupTitle = locale === "fr" ? group.titleFr : locale === "en" ? group.titleEn : group.titleAr;
            const active = selectedNicheGroup === group.niche;
            return (
              <button
                key={group.niche}
                type="button"
                onClick={() => setSelectedNicheGroup(group.niche)}
                data-testid={`niche-tab-${group.niche}`}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "border-primary bg-primary text-primary-foreground shadow-2xs"
                    : "border-border bg-card text-foreground hover:border-primary/40"
                }`}
              >
                <span>{groupTitle}</span>
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${active ? "bg-primary-foreground/20" : "bg-muted text-muted-foreground"}`}>
                  {group.themes.length}
                </span>
              </button>
            );
          })}
        </div>

        <div className="space-y-6">
          {visibleNicheGroups.map((group) => {
            const groupTitle = locale === "fr" ? group.titleFr : locale === "en" ? group.titleEn : group.titleAr;
            return (
              <section
                key={group.niche}
                data-testid={`niche-group-${group.niche}`}
                className="space-y-3 rounded-2xl border border-border/80 bg-card/50 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-bold text-base">{groupTitle}</h4>
                  <Badge tone="neutral" className="text-[11px]">
                    {group.themes.length}
                  </Badge>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {group.themes.map((theme) => {
                    const themeLabel = locale === "fr" ? theme.labelFr : locale === "en" ? theme.labelEn : theme.labelAr;
                    const themeFolder = theme.folder ?? resolveThemeFolder(theme.id);
                    const isBaseTheme = theme.id.startsWith("theme-");
                    const templateKey = normalizeStorefrontTemplate(theme.id);
                    const nicheKey = resolveNichePresetKey(theme.niche);
                    const isLive = activeCatalogThemeId
                      ? theme.id === activeCatalogThemeId
                      : isBaseTheme
                        ? activeThemeId === theme.id
                        : false;
                    const isActivating = activatingEntryId === theme.id;
                    const previewHref = isBaseTheme
                      ? `${storefrontBaseUrl}/?theme=${encodeURIComponent(theme.id)}&themeFolder=${encodeURIComponent(themeFolder)}&niche=${encodeURIComponent(nicheKey)}&motionMode=${encodeURIComponent(activeMotionMode)}`
                      : `${storefrontBaseUrl}/?theme=${encodeURIComponent(theme.id)}&template=${encodeURIComponent(STOREFRONT_TEMPLATE_REGISTRY[templateKey].previewParam)}&themeFolder=${encodeURIComponent(themeFolder)}&niche=${encodeURIComponent(nicheKey)}&motionMode=${encodeURIComponent(activeMotionMode)}`;

                    return (
                      <div
                        key={theme.id}
                        data-testid={`niche-theme-card-${theme.id}`}
                        data-theme-folder={themeFolder}
                        className={`flex flex-col justify-between gap-3 rounded-xl border bg-card p-3.5 transition-all min-w-0 ${
                          isLive
                            ? "border-primary/60 shadow-sm ring-1 ring-primary/25"
                            : "border-border hover:border-primary/40"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 space-y-1">
                            <h5 className="font-bold text-sm truncate">{themeLabel}</h5>
                            <span className="text-[11px] text-muted-foreground">{groupTitle}</span>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <Badge tone={theme.featured ? "info" : "neutral"} className="text-[10px]">
                              {theme.featured ? t("library.niche_featured_badge") : t("library.niche_classic_badge")}
                            </Badge>
                            {isLive && (
                              <Badge tone="success" className="text-[10px]">
                                <Check className="me-0.5 size-3" />
                                {t("library.active_badge")}
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-2.5">
                          <Button
                            type="button"
                            size="sm"
                            variant={isLive ? "secondary" : "primary"}
                            disabled={Boolean(activatingEntryId) || isLive}
                            onClick={() => void handleActivateNicheTheme(theme)}
                            className="flex-1 text-xs"
                          >
                            {isActivating ? (
                              <Loader2 className="size-3 animate-spin" />
                            ) : isLive ? (
                              <Check className="size-3" />
                            ) : null}
                            <span>{isLive ? t("library.active_badge") : t("library.activate_btn")}</span>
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
              </section>
            );
          })}
        </div>
      </div>

      {/* Unified Templates & Niches Catalog */}
      <div className="space-y-5" data-testid="unified-templates-catalog">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h3 className="font-bold text-xl tracking-tight">{t("library.unified_title")}</h3>
            <p className="mt-1 text-muted-foreground text-sm">{t("library.unified_desc")}</p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={catalogSearch}
              onChange={(e) => setCatalogSearch(e.currentTarget.value)}
              placeholder={t("library.search_placeholder")}
              className="ps-9"
              data-testid="unified-catalog-search"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCatalogFilter(tab.id)}
              data-testid={`unified-filter-${tab.id}`}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                catalogFilter === tab.id
                  ? "border-primary bg-primary text-primary-foreground shadow-2xs"
                  : "border-border bg-card text-foreground hover:border-primary/40"
              }`}
            >
              <span>{tab.label}</span>
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${catalogFilter === tab.id ? "bg-primary-foreground/20" : "bg-muted text-muted-foreground"}`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {filteredCatalog.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
            {t("library.empty_search")}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCatalog.map((entry) => {
              const isLive =
                (entry.kind === "template" && activeTemplate === entry.key) ||
                (entry.kind === "niche" && activeNiche === entry.key) ||
                (entry.kind === "theme" && activeThemeId === entry.key);
              const isActivating = activatingEntryId === entry.id;
              const stageKey = `library.stage_${entry.stagePreset.replace(/-/g, "_")}`;
              const rawStageLabel = t(stageKey);
              const stageLabel =
                rawStageLabel && rawStageLabel !== stageKey
                  ? rawStageLabel
                  : entry.title[locale] || entry.title.ar || entry.title.en;
              const primaryNiche = entry.linkedNiches[0] ?? "general";
              const previewHref =
                entry.kind === "theme"
                  ? `${storefrontBaseUrl}/?theme=${encodeURIComponent(entry.key)}&template=${encodeURIComponent(entry.linkedTemplate)}&niche=${encodeURIComponent(primaryNiche)}&motionMode=${encodeURIComponent(activeMotionMode)}`
                  : `${storefrontBaseUrl}/?template=${encodeURIComponent(entry.linkedTemplate)}&niche=${encodeURIComponent(primaryNiche)}&motionMode=${encodeURIComponent(activeMotionMode)}`;
              const optionAxes = [
                entry.optionSchema.primary,
                ...(entry.optionSchema.secondary ? [entry.optionSchema.secondary] : []),
              ];
              const optionLabels = optionAxes
                .map((ax) => ax.labels[locale] || ax.labels.ar || ax.labels.en)
                .join(" • ");
              const localizedTitle =
                entry.kind === "niche"
                  ? tSettings(`store.niche_preset_${entry.key}`)
                  : entry.title[locale] || entry.title.ar || entry.title.en;

              return (
                <div
                  key={entry.id}
                  data-testid={`catalog-card-${entry.id}`}
                  className={`flex flex-col justify-between rounded-2xl border bg-card p-4 transition-all ${
                    isLive
                      ? "border-primary/60 shadow-sm ring-1 ring-primary/25"
                      : "border-border hover:border-primary/40 hover:shadow-sm"
                  }`}
                >
                  <div className="space-y-3">
                    {/* Top badges: Kind + Framer Motion + Active */}
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge tone="neutral" className="text-[10px] font-semibold uppercase">
                          {t(`library.kind_${entry.kind}`)}
                        </Badge>
                        <Badge tone="info" className="text-[10px] font-medium">
                          {entry.motionBadge[locale] || entry.motionBadge.ar}
                        </Badge>
                      </div>
                      {isLive && (
                        <Badge tone="success" className="text-[10px]">
                          <Check className="me-1 size-3" />
                          {t("library.active_badge")}
                        </Badge>
                      )}
                    </div>

                    {/* Title & Description */}
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h4 className="font-bold text-sm leading-snug">{localizedTitle}</h4>
                      </div>
                      <p className="mt-1 line-clamp-2 text-muted-foreground text-xs leading-relaxed">
                        {entry.description[locale] || entry.description.ar || entry.description.en}
                      </p>
                    </div>

                    {/* Product Image Stage Preview / Label */}
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-muted/40 px-2.5 py-1.5 text-[11px]">
                      <div className="min-w-0">
                        <span className="font-semibold text-foreground">
                          {t("library.stage_badge_label")}: {stageLabel}
                        </span>
                        <p className="truncate text-[10px] text-muted-foreground">{t("library.lp_stage_note")}</p>
                      </div>
                    </div>

                    {/* Linked Niches */}
                    <div className="space-y-1">
                      <span className="font-medium text-[11px] text-muted-foreground">
                        {t("library.linked_niches_label")}:
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {entry.linkedNiches.slice(0, 4).map((nicheKey) => (
                          <span
                            key={`${entry.id}-niche-${nicheKey}`}
                            className="rounded-md border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium text-foreground"
                          >
                            {tSettings(`store.niche_preset_${nicheKey}`)}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Color Swatches & Product Option Types */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium text-[11px] text-muted-foreground">
                          {t("library.swatches_label")}:
                        </span>
                        <div className="flex items-center gap-1">
                          {entry.swatches.map((color, idx) => (
                            <span
                              key={`${entry.id}-sw-${idx}`}
                              className="size-3.5 rounded-full border border-border shadow-2xs"
                              style={{ backgroundColor: color }}
                              title={color}
                            />
                          ))}
                        </div>
                      </div>
                      <span className="text-[11px] font-medium text-foreground">
                        {t("library.options_label")}: {optionLabels}
                      </span>
                    </div>
                  </div>

                  {/* Actions: One-click Activate + Live Preview + Customize (for base themes) */}
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                    <Button
                      type="button"
                      size="sm"
                      variant={isLive ? "secondary" : "primary"}
                      disabled={Boolean(activatingEntryId) || isLive}
                      onClick={() => void handleActivateEntry(entry)}
                      data-testid={`activate-${entry.id}`}
                      className="flex-1 text-xs"
                    >
                      {isActivating ? (
                        <Loader2 className="size-3 animate-spin" />
                      ) : isLive ? (
                        <Check className="size-3" />
                      ) : null}
                      <span>{isLive ? t("library.active_badge") : t("library.activate_btn")}</span>
                    </Button>
                    {entry.kind === "theme" && (
                      <a href={`/themes/editor?theme=${entry.key}`}>
                        <Button variant="outline" size="sm" className="gap-1 text-xs">
                          <Paintbrush className="size-3" />
                          <span>{t("library.customize")}</span>
                        </Button>
                      </a>
                    )}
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
        )}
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
