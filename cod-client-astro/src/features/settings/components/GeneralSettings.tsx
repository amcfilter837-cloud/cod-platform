import { useState } from "react";
import { Check, ExternalLink, Loader2, Palette, Sparkles, Store } from "lucide-react";
import { Badge, Button, Input } from "@/components/ui";
import { useT } from "@/i18n/react";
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
import {
  CATEGORY_MOTION_SHOWCASES,
  CATEGORY_SHOWCASE_KEYS,
  type CategoryShowcaseKey,
} from "../../../../../cod-shared/templates/showcase-resolver";

const NICHE_TO_SECTOR: Record<CategoryShowcaseKey, "apparel" | "general"> = {
  apparel: "apparel",
  perfumes: "general",
  footwear: "apparel",
  watches_accessories: "general",
  kids_baby: "apparel",
  robe_blanche: "apparel",
  trousseau_lingerie: "apparel",
  gifts_boxes: "general",
  cosmetics_makeup: "general",
  skincare: "general",
  press_on_nails: "general",
  appliances_electronics: "general",
  computers_tech: "general",
  editorial_general: "general",
};

const NICHE_RECOMMENDED_TEMPLATES: Record<CategoryShowcaseKey, readonly StorefrontTemplateKey[]> = {
  apparel: ["hale_editorial_tryon", "urban_studio_editorial", "velvetica_dark_lookbook", "auto_motion"],
  perfumes: ["solene_3d_ring", "vitrine_360_showroom", "auto_motion"],
  footwear: ["urban_studio_editorial", "auto_motion"],
  watches_accessories: ["solene_3d_ring", "vitrine_360_showroom", "auto_motion"],
  kids_baby: ["auto_motion", "cosmos_boutique"],
  robe_blanche: ["hale_editorial_tryon", "solene_3d_ring", "auto_motion"],
  trousseau_lingerie: ["velvetica_dark_lookbook", "hale_editorial_tryon", "auto_motion"],
  gifts_boxes: ["dropso_editorial_dtc", "auto_motion"],
  cosmetics_makeup: ["dropso_editorial_dtc", "auto_motion"],
  skincare: ["dropso_editorial_dtc", "auto_motion"],
  press_on_nails: ["dropso_editorial_dtc", "auto_motion"],
  appliances_electronics: ["dropso_editorial_dtc", "vitrine_360_showroom", "auto_motion"],
  computers_tech: ["vitrine_360_showroom", "dropso_editorial_dtc", "auto_motion"],
  editorial_general: ["auto_motion", "cosmos_boutique"],
};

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
  const [name, setName] = useState(storeConfig.name);
  const [themeId, setThemeId] = useState(storeConfig.themeId || "theme-00");
  const [storefrontTemplate, setStorefrontTemplate] = useState<StorefrontTemplateKey>(
    storeConfig.storefrontTemplate || "cosmos_boutique",
  );
  const [activatingTemplate, setActivatingTemplate] = useState<StorefrontTemplateKey | null>(null);
  const [activatingTheme, setActivatingTheme] = useState<StorefrontThemeId | null>(null);
  const [storeSector, setStoreSector] = useState(storeConfig.storeSector || "general");
  const [selectedNiche, setSelectedNiche] = useState<CategoryShowcaseKey>(
    storeConfig.storeSector === "apparel" ? "apparel" : "editorial_general",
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

  const recommendedForNiche = NICHE_RECOMMENDED_TEMPLATES[selectedNiche];
  const activeMotionEngine = CATEGORY_MOTION_SHOWCASES[selectedNiche].component;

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
          <div className="flex flex-wrap gap-2">
            {CATEGORY_SHOWCASE_KEYS.map((niche) => {
              const isSelected = selectedNiche === niche;
              return (
                <button
                  key={niche}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    setSelectedNiche(niche);
                    setStoreSector(NICHE_TO_SECTOR[niche]);
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground shadow-xs"
                      : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}
                >
                  {t(`store.niche_${niche}`)}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/25 bg-primary/5 px-3 py-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <Sparkles size={14} className="text-primary" aria-hidden="true" />
              <span className="font-medium text-muted-foreground">{t("store.niche_engine_label")}</span>
              <span className="font-mono font-bold text-primary">{activeMotionEngine}</span>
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
      <FieldRow label={t("store.logo_label")} help={t("store.logo_hint")}>
        <ImageUploader value={logo} onChange={setLogo} alt={name} shape="logo" />
      </FieldRow>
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
