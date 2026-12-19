import { useState } from "react";
import { Check, ExternalLink, Loader2, Palette, Sparkles, Store } from "lucide-react";
import { Badge, Button, Input } from "@/components/ui";
import { useLocale, useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import { STOREFRONT_THEME_OPTIONS, type StorefrontThemeId } from "@/theme/config";
import { ImageUploader } from "@/features/uploads/components/ImageUploader";
import { resolveStorefrontBaseUrl } from "@/lib/storefront-url";
import type { MediaImage } from "@/features/uploads/api";
import type { StoreConfig, UpdateStoreData } from "@/features/settings/types";
import { FieldRow, SettingsSection } from "@/features/settings/components/SettingsSection";
import {
  STOREFRONT_TEMPLATES,
  type StorefrontTemplateKey,
} from "../../../../../cod-shared/templates/vitrine-360";
import { STOREFRONT_TEMPLATE_REGISTRY } from "../../../../../cod-shared/templates/solene-3d-ring";
import {
  NICHE_DESIGN_PRESETS,
  NICHE_PRESET_KEYS,
  resolveNichePresetKey,
  type NichePresetKey,
} from "../../../../../cod-shared/templates/niche-presets";
import { NICHE_RECOMMENDED_TEMPLATES } from "../../../../../cod-shared/templates/unified-catalog";

const TEMPLATE_VISUALS: Record<
  StorefrontTemplateKey,
  { previewParam: string; gradient: string; accent: string; badgeText: string }
> = {
  cosmos_boutique: {
    previewParam: "cosmos_boutique",
    gradient: "from-slate-900 via-indigo-950 to-slate-800",
    accent: "#6366f1",
    badgeText: "HUB",
  },
  auto_motion: {
    previewParam: "auto_motion",
    gradient: "from-emerald-950 via-teal-900 to-slate-900",
    accent: "#10b981",
    badgeText: "MOTION",
  },
  hale_editorial_tryon: {
    previewParam: "hale",
    gradient: "from-stone-900 via-amber-950 to-neutral-900",
    accent: "#d97706",
    badgeText: "TRY-ON",
  },
  vitrine_360_showroom: {
    previewParam: "vitrine",
    gradient: "from-zinc-900 via-sky-950 to-slate-900",
    accent: "#38bdf8",
    badgeText: "360°",
  },
  solene_3d_ring: {
    previewParam: "solene",
    gradient: "from-[#171614] via-[#2c2824] to-[#4a443c]",
    accent: "#ECE8DF",
    badgeText: "3D RING",
  },
  urban_studio_editorial: {
    previewParam: "urban-studio",
    gradient: "from-[#111111] via-[#27272a] to-[#3f3f46]",
    accent: "#FFFFFF",
    badgeText: "URBAN",
  },
  velvetica_dark_lookbook: {
    previewParam: "velvetica",
    gradient: "from-[#191919] via-[#242424] to-[#111111]",
    accent: "#FFFFFF",
    badgeText: "VELVETICA",
  },
  dropso_editorial_dtc: {
    previewParam: "dropso",
    gradient: "from-[#0A0A0A] via-[#1F2937] to-[#111827]",
    accent: "#FCE7F3",
    badgeText: "DROPSO",
  },
  maison_bento: {
    previewParam: "maison-bento",
    gradient: "from-[#F6F4EF] via-[#E7E5E0] to-[#18181B]",
    accent: "#18181B",
    badgeText: "BENTO",
  },
  nars_atelier: {
    previewParam: "nars-atelier",
    gradient: "from-[#0A0A0A] via-[#262626] to-[#FAFAFA]",
    accent: "#FFFFFF",
    badgeText: "ATELIER",
  },
  streetwear_3d: {
    previewParam: "streetwear-3d",
    gradient: "from-[#090A0D] via-[#181A20] to-[#12141A]",
    accent: "#CCFF00",
    badgeText: "3D STAGE",
  },
  forme_hoodies: {
    previewParam: "forme-hoodies",
    gradient: "from-[#F7F6F3] via-[#EBE9E4] to-[#111111]",
    accent: "#8B1E24",
    badgeText: "FORME 3D",
  },
  handbags_pedestal: {
    previewParam: "handbags-pedestal",
    gradient: "from-[#F5EFE6] via-[#FFFDF9] to-[#C46D45]",
    accent: "#C46D45",
    badgeText: "PEDESTAL",
  },
  eyewear_one_frame: {
    previewParam: "eyewear-one-frame",
    gradient: "from-[#FFFFFF] via-[#F8F8F7] to-[#111111]",
    accent: "#111111",
    badgeText: "OPTICS",
  },
  sole_bento: {
    previewParam: "sole-bento",
    gradient: "from-[#F2F2F0] via-[#FFFFFF] to-[#E5E4DF]",
    accent: "#171717",
    badgeText: "SOLE",
  },
  atelier_editorial: {
    previewParam: "atelier-editorial",
    gradient: "from-[#FAF8F5] via-[#EFECE6] to-[#181615]",
    accent: "#8C6D46",
    badgeText: "ATELIER",
  },
  muse_salon: {
    previewParam: "muse-salon",
    gradient: "from-[#FAF7F2] via-[#EDE6DA] to-[#5D6652]",
    accent: "#5D6652",
    badgeText: "MUSE",
  },
  nars_single_screen: {
    previewParam: "nars-single-screen",
    gradient: "from-[#FFFFFF] via-[#F7F7F7] to-[#0A0A0A]",
    accent: "#0A0A0A",
    badgeText: "PURE",
  },
  streetwear_3d_slider: {
    previewParam: "streetwear-3d-slider",
    gradient: "from-[#0D0D0F] via-[#24382B] to-[#8B1E24]",
    accent: "#8B1E24",
    badgeText: "3D SLIDER",
  },
  cosmos_footwear: {
    previewParam: "cosmos-footwear",
    gradient: "from-[#FAF9F6] via-[#EFECE6] to-[#141414]",
    accent: "#B45309",
    badgeText: "COSMOS",
  },
  brume_skincare: {
    previewParam: "brume-skincare",
    gradient: "from-[#F6E7B4] via-[#DCEAF5] to-[#3B241B]",
    accent: "#3B241B",
    badgeText: "BRUME",
  },
};

/** Who the store is, wherever it shows: its name, its logo, its theme, how it writes prices, and its address on the web. */
export function GeneralSettings({
  storeConfig,
  onSave,
}: {
  storeConfig: StoreConfig;
  onSave: (payload: Pick<UpdateStoreData, "name" | "themeId" | "storefrontTemplate" | "storeSector" | "logoKey" | "currencySymbol" | "domain">) => Promise<void>;
}) {
  const t = useT("settings");
  const locale = useLocale();
  const [name, setName] = useState(storeConfig.name);
  const [themeId, setThemeId] = useState(storeConfig.themeId || "theme-00");
  const [storefrontTemplate, setStorefrontTemplate] = useState<StorefrontTemplateKey>(
    storeConfig.storefrontTemplate || "cosmos_boutique",
  );
  const [activatingTemplate, setActivatingTemplate] = useState<StorefrontTemplateKey | null>(null);
  const [activatingTheme, setActivatingTheme] = useState<StorefrontThemeId | null>(null);
  const [activatingNiche, setActivatingNiche] = useState<NichePresetKey | null>(null);
  const [previewOptionIndex, setPreviewOptionIndex] = useState(0);
  const [storeSector, setStoreSector] = useState<NichePresetKey>(
    resolveNichePresetKey(storeConfig.storeSector),
  );
  const [logo, setLogo] = useState<MediaImage | null>(storeConfig.logo);
  const [currencySymbol, setCurrencySymbol] = useState(storeConfig.currencySymbol);
  const [domain, setDomain] = useState(storeConfig.domain ?? "");

  const storefrontBaseUrl = resolveStorefrontBaseUrl(storeConfig.domain);

  async function handleActivateTemplate(template: StorefrontTemplateKey) {
    if (activatingTemplate) return;
    setActivatingTemplate(template);
    setStorefrontTemplate(template);
    try {
      await onSave({
        name: name.trim() || storeConfig.name,
        themeId,
        storefrontTemplate: template,
        storeSector,
        logoKey: logo?.key ?? null,
        currencySymbol: currencySymbol.trim() || storeConfig.currencySymbol,
        domain: domain.trim() === "" ? null : domain.trim(),
      });
      notify.success(t("store.appearance_activated"));
    } catch (cause) {
      notify.error(cause instanceof Error ? cause.message : t("store.error_load"));
    } finally {
      setActivatingTemplate(null);
    }
  }

  async function handleActivateTheme(nextThemeId: StorefrontThemeId) {
    if (activatingTheme) return;
    setActivatingTheme(nextThemeId);
    setThemeId(nextThemeId);
    try {
      await onSave({
        name: name.trim() || storeConfig.name,
        themeId: nextThemeId,
        storefrontTemplate,
        storeSector,
        logoKey: logo?.key ?? null,
        currencySymbol: currencySymbol.trim() || storeConfig.currencySymbol,
        domain: domain.trim() === "" ? null : domain.trim(),
      });
      notify.success(t("store.appearance_activated"));
    } catch (cause) {
      notify.error(cause instanceof Error ? cause.message : t("store.error_load"));
    } finally {
      setActivatingTheme(null);
    }
  }

  async function handleActivateNiche(niche: NichePresetKey) {
    if (activatingNiche) return;
    setActivatingNiche(niche);
    setStoreSector(niche);
    try {
      await onSave({
        name: name.trim() || storeConfig.name,
        themeId,
        storefrontTemplate,
        storeSector: niche,
        logoKey: logo?.key ?? null,
        currencySymbol: currencySymbol.trim() || storeConfig.currencySymbol,
        domain: domain.trim() === "" ? null : domain.trim(),
      });
      notify.success(t("store.niche_activated"));
    } catch (cause) {
      notify.error(cause instanceof Error ? cause.message : t("store.error_load"));
    } finally {
      setActivatingNiche(null);
    }
  }

  const liveNiche = resolveNichePresetKey(storeConfig.storeSector);
  const recommendedForNiche = NICHE_RECOMMENDED_TEMPLATES[storeSector];
  const activePreset = NICHE_DESIGN_PRESETS[storeSector];
  const activeMotionEngine = activePreset.motionComponent;
  const optionLang = locale === "ar" || locale === "fr" ? locale : "en";
  const activeAspectBadge = activePreset.cardAspect.replace(/\s*\/\s*/g, ":");
  const activePrimaryOptions = activePreset.optionSchema.primary.defaultValues;
  const selectedPreviewOptionIdx =
    activePrimaryOptions.length > 0 ? previewOptionIndex % activePrimaryOptions.length : 0;
  const isSelectedNicheLive = liveNiche === storeSector;
  const isTemplateOptimalForNiche = recommendedForNiche.includes(storefrontTemplate);
  const activeNichePreviewUrl = `${storefrontBaseUrl}/?niche=${encodeURIComponent(storeSector)}`;

  return (
    <SettingsSection
      icon={Store}
      title={t("store.general_title")}
      subtitle={t("store.general_subtitle")}
      onSave={async () => {
        await onSave({
          name: name.trim() || storeConfig.name,
          themeId,
          storefrontTemplate,
          storeSector,
          logoKey: logo?.key ?? null,
          currencySymbol: currencySymbol.trim() || storeConfig.currencySymbol,
          // Empty input clears the domain (links fall back to deployment's
          // storefront URL); otherwise send the trimmed hostname.
          domain: domain.trim() === "" ? null : domain.trim(),
        });
      }}
    >
      <FieldRow label={t("store.name_label")}>
        <Input
          value={name}
          onChange={(event) => setName(event.currentTarget.value)}
          placeholder={t("store.name_placeholder")}
        />
      </FieldRow>
      <FieldRow label={t("store.appearance_label")} help={t("store.appearance_hint")}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {STOREFRONT_TEMPLATES.map((template) => {
            const isLive = (storeConfig.storefrontTemplate || "cosmos_boutique") === template;
            const selected = storefrontTemplate === template;
            const activating = activatingTemplate === template;
            const visual = TEMPLATE_VISUALS[template];
            const templateMeta = STOREFRONT_TEMPLATE_REGISTRY[template];
            const stageLabel = t(`store.stage_${templateMeta.stagePreset.replace(/-/g, "_")}`);
            const previewUrl = `${storefrontBaseUrl}/?template=${encodeURIComponent(visual.previewParam)}`;
            return (
              <div
                key={template}
                onClick={() => setStorefrontTemplate(template)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setStorefrontTemplate(template);
                  }
                }}
                className={`group relative flex cursor-pointer flex-col justify-between rounded-xl border p-3.5 text-start transition-all ${
                  selected
                    ? "border-primary bg-primary/5 shadow-sm ring-1 ring-primary"
                    : "border-border bg-card hover:border-foreground/30"
                }`}
              >
                <div>
                  <div
                    className={`mb-3 flex h-20 flex-col justify-between overflow-hidden rounded-lg bg-gradient-to-br p-2.5 text-white ${visual.gradient}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase"
                        style={{ backgroundColor: `${visual.accent}25`, color: visual.accent, border: `1px solid ${visual.accent}55` }}
                      >
                        <Sparkles size={10} aria-hidden="true" />
                        {visual.badgeText}
                      </span>
                      {isLive && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                          <Check size={10} strokeWidth={3} aria-hidden="true" />
                          {t("store.appearance_active")}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="h-1.5 w-10 rounded-full bg-white/70" />
                      <span className="h-1.5 w-6 rounded-full bg-white/35" />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-bold text-foreground">
                      {t(`store.appearance_${template}_name`)}
                    </span>
                    <Badge
                      tone={isLive ? "info" : "neutral"}
                      data-testid={isLive ? "active-product-stage-badge" : `product-stage-badge-${template}`}
                    >
                      {t("store.stage_badge_label")}: {stageLabel}
                    </Badge>
                    {recommendedForNiche.includes(template) && (
                      <Badge tone="success">{t("store.appearance_recommended_niche")}</Badge>
                    )}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    {t(`store.appearance_${template}_desc`)}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5">
                  <Button
                    type="button"
                    size="sm"
                    variant={selected ? "secondary" : "primary"}
                    disabled={Boolean(activatingTemplate)}
                    onClick={(event) => {
                      event.stopPropagation();
                      void handleActivateTemplate(template);
                    }}
                  >
                    {activating ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : selected ? (
                      <Check size={13} />
                    ) : null}
                    <span>{selected ? t("store.appearance_active") : t("store.appearance_activate")}</span>
                  </Button>
                  <a
                    href={previewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => event.stopPropagation()}
                    className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                  >
                    <span>{t("store.appearance_live_preview")}</span>
                    <ExternalLink size={12} aria-hidden="true" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </FieldRow>
      <FieldRow label={t("store.sector_label")} help={t("store.sector_hint")}>
        <div className="space-y-3">
          <div
            data-testid="live-niche-preview-bar"
            className="overflow-hidden rounded-xl border border-primary/30 bg-card shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 bg-muted/40 px-3.5 py-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">
                  <Sparkles size={14} className="text-primary" aria-hidden="true" />
                  {t("store.niche_preview_bar_title")}:
                </span>
                <span className="text-xs font-bold text-primary">
                  {t(`store.niche_preset_${storeSector}`)}
                </span>
                <Badge tone={isSelectedNicheLive ? "success" : "warning"}>
                  {isSelectedNicheLive ? t("store.niche_status_live") : t("store.niche_status_pending")}
                </Badge>
                <Badge tone={isTemplateOptimalForNiche ? "success" : "neutral"}>
                  {isTemplateOptimalForNiche ? t("store.niche_compat_optimal") : t("store.niche_compat_ready")}
                </Badge>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {!isSelectedNicheLive && (
                  <Button
                    type="button"
                    size="sm"
                    variant="primary"
                    disabled={Boolean(activatingNiche)}
                    onClick={() => void handleActivateNiche(storeSector)}
                  >
                    {activatingNiche === storeSector ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <Check size={13} />
                    )}
                    <span>{t("store.niche_activate")}</span>
                  </Button>
                )}
                <a
                  href={activeNichePreviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  <span>{t("store.appearance_live_preview")}</span>
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 p-3.5 lg:grid-cols-[auto_1fr]">
              <div
                className="flex flex-col justify-between border p-2.5 shadow-2xs"
                style={{
                  backgroundColor: activePreset.bg,
                  color: activePreset.ink,
                  borderColor: activePreset.border,
                  borderRadius: activePreset.radius,
                  width: "84px",
                  aspectRatio: activePreset.cardAspect,
                }}
              >
                <span
                  className="self-start rounded-full px-1.5 py-0.5 font-mono text-[9px] font-bold"
                  style={{
                    backgroundColor: activePreset.surface,
                    color: activePreset.muted,
                    border: `1px solid ${activePreset.border}`,
                  }}
                >
                  {activeAspectBadge}
                </span>
                <div className="space-y-1">
                  <div
                    className="h-2 w-10 rounded-full"
                    style={{ backgroundColor: activePreset.ink }}
                  />
                  <div
                    className="h-2.5 w-12 rounded-sm"
                    style={{ backgroundColor: activePreset.accent }}
                  />
                </div>
              </div>

              <div className="flex flex-col justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold text-muted-foreground">
                    {t("store.niche_colors_label")}:
                  </span>
                  {[
                    { label: t("store.niche_swatch_bg"), color: activePreset.bg },
                    { label: t("store.niche_swatch_surface"), color: activePreset.surface },
                    { label: t("store.niche_swatch_ink"), color: activePreset.ink },
                    { label: t("store.niche_swatch_accent"), color: activePreset.accent },
                  ].map((swatch) => (
                    <span
                      key={swatch.label}
                      className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-0.5 text-[11px]"
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-border/80"
                        style={{ backgroundColor: swatch.color }}
                      />
                      <span className="font-medium text-foreground">{swatch.label}</span>
                      <span className="font-mono text-[10px] text-muted-foreground">{swatch.color}</span>
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-muted-foreground">
                    {t("store.niche_options_label")} ({activePreset.optionSchema.primary.labels[optionLang]}):
                  </span>
                  {activePrimaryOptions.slice(0, 5).map((opt, idx) => {
                    const isOptSelected = idx === selectedPreviewOptionIdx;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setPreviewOptionIndex(idx)}
                        className="rounded-md border px-2 py-0.5 text-[11px] font-semibold transition-all"
                        style={
                          isOptSelected
                            ? {
                                backgroundColor: activePreset.accent,
                                color: activePreset.accentFg,
                                borderColor: activePreset.accent,
                                borderRadius: activePreset.radius,
                              }
                            : {
                                backgroundColor: activePreset.surface,
                                color: activePreset.ink,
                                borderColor: activePreset.border,
                                borderRadius: activePreset.radius,
                              }
                        }
                      >
                        {opt}
                      </button>
                    );
                  })}
                  {activePreset.optionSchema.secondary && (
                    <span className="rounded-md border border-border bg-muted/50 px-2 py-0.5 text-[11px] text-muted-foreground">
                      + {activePreset.optionSchema.secondary.labels[optionLang]}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-muted-foreground">{t("store.niche_motion_preset_label")}:</span>
                    <span className="font-mono font-bold text-primary">{activeMotionEngine}</span>
                    <span className="rounded-md border border-primary/20 bg-primary/5 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                      {activePreset.motionTemplate}
                    </span>
                    <span className="rounded-md border border-border bg-muted/60 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-foreground">
                      {t("store.niche_aspect_label")}: {activeAspectBadge}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {t("store.niche_recommended_templates_label")}:
                    </span>
                    {recommendedForNiche.map((tpl) => (
                      <button
                        key={tpl}
                        type="button"
                        onClick={() => setStorefrontTemplate(tpl)}
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                          storefrontTemplate === tpl
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-primary/25 bg-background text-foreground hover:border-primary/50"
                        }`}
                      >
                        {t(`store.appearance_${tpl}_name`)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {NICHE_PRESET_KEYS.map((nicheKey) => {
              const preset = NICHE_DESIGN_PRESETS[nicheKey];
              const isLive = liveNiche === nicheKey;
              const isSelected = storeSector === nicheKey;
              const isActivating = activatingNiche === nicheKey;
              const aspectBadge = preset.cardAspect.replace(/\s*\/\s*/g, ":");
              const nichePreviewUrl = `${storefrontBaseUrl}/?niche=${encodeURIComponent(nicheKey)}`;
              const swatches = [
                { label: t("store.niche_swatch_bg"), color: preset.bg },
                { label: t("store.niche_swatch_surface"), color: preset.surface },
                { label: t("store.niche_swatch_ink"), color: preset.ink },
                { label: t("store.niche_swatch_accent"), color: preset.accent },
              ];
              return (
                <div
                  key={nicheKey}
                  role="button"
                  tabIndex={0}
                  onClick={() => setStoreSector(nicheKey)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setStoreSector(nicheKey);
                    }
                  }}
                  className={`group relative flex cursor-pointer flex-col justify-between rounded-xl border p-3 text-start transition-all ${
                    isSelected
                      ? "border-primary bg-primary/5 shadow-sm ring-1 ring-primary"
                      : "border-border bg-card hover:border-foreground/30"
                  }`}
                >
                  <div>
                    <div
                      className="mb-2.5 flex h-24 flex-col justify-between overflow-hidden border p-2.5 transition-transform"
                      style={{
                        backgroundColor: preset.bg,
                        color: preset.ink,
                        borderColor: preset.border,
                        borderRadius: preset.radius,
                      }}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold"
                          style={{
                            backgroundColor: preset.surface,
                            color: preset.muted,
                            border: `1px solid ${preset.border}`,
                          }}
                        >
                          {preset.heroStyle}
                        </span>
                        {isLive && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                            <Check size={10} strokeWidth={3} aria-hidden="true" />
                            {t("store.niche_active")}
                          </span>
                        )}
                      </div>

                      <div className="flex items-end justify-between gap-2">
                        <div
                          className="flex h-10 w-14 flex-col justify-between border p-1.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105"
                          style={{
                            backgroundColor: preset.surface,
                            borderColor: preset.border,
                            borderRadius: preset.radius,
                          }}
                        >
                          <span
                            className="h-1.5 w-8 rounded-full opacity-80 transition-all duration-300 group-hover:w-10"
                            style={{ backgroundColor: preset.ink }}
                          />
                          <span
                            className="inline-block h-2 w-6 rounded-sm transition-transform duration-300 group-hover:translate-x-0.5"
                            style={{ backgroundColor: preset.accent }}
                          />
                        </div>
                        <span
                          className="rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wide transition-transform duration-300 group-hover:scale-105"
                          style={{
                            backgroundColor: preset.accent,
                            color: preset.accentFg,
                            borderRadius: preset.radius,
                          }}
                        >
                          {aspectBadge}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-foreground">
                        {t(`store.niche_preset_${nicheKey}`)}
                      </span>
                      <div className="flex items-center gap-1" aria-label={t("store.niche_swatches_label")}>
                        {swatches.map((swatch, index) => (
                          <span
                            key={index}
                            title={`${swatch.label}: ${swatch.color}`}
                            className="h-3.5 w-3.5 rounded-full border border-border/80 shadow-2xs"
                            style={{ backgroundColor: swatch.color }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/60 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-foreground">
                        {t("store.niche_aspect_label")}: {aspectBadge}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md border border-primary/25 bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary">
                        <Sparkles size={10} aria-hidden="true" />
                        {preset.motionComponent}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                        {t("store.niche_options_label")}: {preset.optionSchema.primary.labels[optionLang]}
                        {preset.optionSchema.secondary ? ` • ${preset.optionSchema.secondary.labels[optionLang]}` : ""}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5">
                    <Button
                      type="button"
                      size="sm"
                      variant={isLive ? "secondary" : "primary"}
                      disabled={Boolean(activatingNiche)}
                      onClick={(event) => {
                        event.stopPropagation();
                        void handleActivateNiche(nicheKey);
                      }}
                    >
                      {isActivating ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : isLive ? (
                        <Check size={13} />
                      ) : null}
                      <span>{isLive ? t("store.niche_active") : t("store.niche_activate")}</span>
                    </Button>
                    <a
                      href={nichePreviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(event) => event.stopPropagation()}
                      className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                    >
                      <span>{t("store.appearance_live_preview")}</span>
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/25 bg-primary/5 px-3 py-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <Sparkles size={14} className="text-primary" aria-hidden="true" />
              <span className="font-medium text-muted-foreground">{t("store.niche_engine_label")}</span>
              <span className="font-mono font-bold text-primary">{activeMotionEngine}</span>
              <span className="rounded-md border border-primary/20 bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                {t("store.niche_motion_preview_label")}: {activePreset.motionTemplate}
              </span>
              <span className="rounded-md border border-border bg-background px-1.5 py-0.5 text-[11px] font-medium text-foreground">
                {t("store.niche_options_label")}: {activePreset.optionSchema.primary.labels[optionLang]}
                {activePreset.optionSchema.secondary ? ` / ${activePreset.optionSchema.secondary.labels[optionLang]}` : ""}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {recommendedForNiche.map((tpl) => (
                <button
                  key={tpl}
                  type="button"
                  onClick={() => setStorefrontTemplate(tpl)}
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                    storefrontTemplate === tpl
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-primary/25 bg-background text-foreground hover:border-primary/50"
                  }`}
                >
                  {t(`store.appearance_${tpl}_name`)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </FieldRow>
      <FieldRow label={t("store.theme_label")} help={t("store.theme_hint")}>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {STOREFRONT_THEME_OPTIONS.map((theme) => {
            const isLive = (storeConfig.themeId || "theme-00") === theme.id;
            const isSelected = themeId === theme.id;
            const isActivating = activatingTheme === theme.id;
            const themePreviewUrl = `${storefrontBaseUrl}/?theme=${encodeURIComponent(theme.id)}`;
            return (
              <div
                key={theme.id}
                role="button"
                tabIndex={0}
                onClick={() => setThemeId(theme.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setThemeId(theme.id);
                  }
                }}
                className={`relative flex cursor-pointer flex-col justify-between rounded-xl border p-3.5 text-start transition-all ${
                  isSelected
                    ? "border-primary bg-primary/5 shadow-xs ring-1 ring-primary"
                    : "border-border bg-card hover:border-foreground/30 hover:bg-muted/40"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-0.5 font-mono text-[0.7rem] font-semibold text-muted-foreground">
                      <Palette size={12} aria-hidden="true" />
                      {theme.id}
                    </span>
                    {isLive ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                        <Check size={10} strokeWidth={3} aria-hidden="true" />
                        {t("store.appearance_active")}
                      </span>
                    ) : isSelected ? (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Check size={12} strokeWidth={3} aria-hidden="true" />
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-bold text-foreground">
                      {t(`store.${theme.nameKey}`)}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[0.75rem] leading-snug text-muted-foreground">
                    {t(`store.${theme.descKey}`)}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5">
                  <Button
                    type="button"
                    size="sm"
                    variant={isSelected ? "secondary" : "primary"}
                    disabled={Boolean(activatingTheme)}
                    onClick={(event) => {
                      event.stopPropagation();
                      void handleActivateTheme(theme.id);
                    }}
                  >
                    {isActivating ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : isSelected ? (
                      <Check size={13} />
                    ) : null}
                    <span>{isSelected ? t("store.appearance_active") : t("store.appearance_activate")}</span>
                  </Button>
                  <a
                    href={themePreviewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => event.stopPropagation()}
                    className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                  >
                    <span>{t("store.appearance_live_preview")}</span>
                    <ExternalLink size={12} aria-hidden="true" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </FieldRow>
      <div id="store-logo" className="scroll-mt-20">
        <FieldRow label={t("store.logo_label")} help={t("store.logo_hint")}>
          <ImageUploader value={logo} onChange={setLogo} alt={name} shape="logo" />
        </FieldRow>
      </div>
      <FieldRow label={t("store.currency_symbol_label")} help={t("store.currency_symbol_hint")}>
        <Input
          value={currencySymbol}
          onChange={(event) => setCurrencySymbol(event.currentTarget.value)}
          maxLength={10}
          className="max-w-32"
        />
      </FieldRow>
      <FieldRow label={t("store.domain_label")} help={t("store.domain_hint")}>
        <Input
          value={domain}
          onChange={(event) => setDomain(event.currentTarget.value)}
          placeholder={t("store.domain_placeholder")}
          dir="ltr"
          spellCheck={false}
          autoComplete="off"
        />
      </FieldRow>
    </SettingsSection>
  );
}
