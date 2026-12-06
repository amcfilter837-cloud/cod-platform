import { useState } from "react";
import { Check, ExternalLink, Loader2, Palette, Sparkles, Store } from "lucide-react";
import { Badge, Button, Input } from "@/components/ui";
import { useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import { STOREFRONT_THEME_OPTIONS } from "@/theme/config";
import { ImageUploader } from "@/features/uploads/components/ImageUploader";
import type { MediaImage } from "@/features/uploads/api";
import type { StoreConfig, UpdateStoreData } from "@/features/settings/types";
import { FieldRow, SettingsSection } from "@/features/settings/components/SettingsSection";
import {
  STOREFRONT_TEMPLATES,
  type StorefrontTemplateKey,
} from "../../../../../cod-shared/templates/vitrine-360";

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
  const [storeSector, setStoreSector] = useState(storeConfig.storeSector || "general");
  const [logo, setLogo] = useState<MediaImage | null>(storeConfig.logo);
  const [currencySymbol, setCurrencySymbol] = useState(storeConfig.currencySymbol);
  const [domain, setDomain] = useState(storeConfig.domain ?? "");

  const storefrontBaseUrl = storeConfig.domain
    ? `https://${storeConfig.domain.replace(/^https?:\/\//i, "").replace(/\/+$/, "")}`
    : "http://localhost:4321";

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
                      {selected && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white">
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
                    <Badge tone="info" size="sm">
                      {t("store.appearance_framer_motion_badge")}
                    </Badge>
                    {template === "hale_editorial_tryon" && storeSector === "apparel" && (
                      <Badge tone="success">{t("store.appearance_recommended")}</Badge>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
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
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline underline-offset-2"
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
        <div className="flex gap-2">
          {(["general", "apparel"] as const).map((sector) => (
            <button key={sector} type="button" onClick={() => setStoreSector(sector)} className={`rounded-lg border px-3 py-2 text-sm ${storeSector === sector ? "border-primary bg-primary/5" : "border-border"}`}>
              {t(`store.sector_${sector}`)}
            </button>
          ))}
        </div>
      </FieldRow>
      <FieldRow label={t("store.theme_label")} help={t("store.theme_hint")}>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {STOREFRONT_THEME_OPTIONS.map((theme) => {
            const isSelected = themeId === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => setThemeId(theme.id)}
                className={`relative flex flex-col rounded-xl border p-3.5 text-start transition-all ${
                  isSelected
                    ? "border-primary bg-primary/5 shadow-xs ring-1 ring-primary"
                    : "border-border bg-card hover:border-foreground/30 hover:bg-muted/40"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-0.5 font-mono text-[0.7rem] font-semibold text-muted-foreground">
                    <Palette size={12} aria-hidden="true" />
                    {theme.id}
                  </span>
                  {isSelected && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check size={12} strokeWidth={3} aria-hidden="true" />
                    </span>
                  )}
                </div>
                <span className="mt-2 text-xs font-bold text-foreground">
                  {t(`store.${theme.nameKey}`)}
                </span>
                <span className="mt-1 line-clamp-2 text-[0.75rem] leading-snug text-muted-foreground">
                  {t(`store.${theme.descKey}`)}
                </span>
              </button>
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
