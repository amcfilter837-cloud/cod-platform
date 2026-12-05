import { useState } from "react";
import { Check, Palette, Store } from "lucide-react";
import { Badge, Input } from "@/components/ui";
import { useT } from "@/i18n/react";
import { STOREFRONT_THEME_OPTIONS } from "@/theme/config";
import { ImageUploader } from "@/features/uploads/components/ImageUploader";
import type { MediaImage } from "@/features/uploads/api";
import type { StoreConfig, UpdateStoreData } from "@/features/settings/types";
import { FieldRow, SettingsSection } from "@/features/settings/components/SettingsSection";
import { STOREFRONT_TEMPLATES } from "../../../../../cod-shared/templates/vitrine-360";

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
  const [storefrontTemplate, setStorefrontTemplate] = useState(storeConfig.storefrontTemplate || "cosmos_boutique");
  const [storeSector, setStoreSector] = useState(storeConfig.storeSector || "general");
  const [logo, setLogo] = useState<MediaImage | null>(storeConfig.logo);
  const [currencySymbol, setCurrencySymbol] = useState(storeConfig.currencySymbol);
  const [domain, setDomain] = useState(storeConfig.domain ?? "");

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
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {STOREFRONT_TEMPLATES.map((template) => {
            const selected = storefrontTemplate === template;
            return (
              <button
                key={template}
                type="button"
                onClick={() => setStorefrontTemplate(template)}
                className={`relative rounded-xl border p-3.5 text-start transition-all ${selected ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-border bg-card hover:border-foreground/30"}`}
              >
                <span className="font-semibold text-sm">{t(`store.appearance_${template}_name`)}</span>
                {template === "hale" && storeSector === "apparel" && <Badge tone="success" className="ms-2">{t("store.appearance_recommended")}</Badge>}
                <span className="mt-1 block text-xs text-muted-foreground">{t(`store.appearance_${template}_desc`)}</span>
                {template === "vitrine_360_showroom" && (
                  <a
                    href="http://localhost:4321/?template=vitrine"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => event.stopPropagation()}
                    className="mt-2 inline-block text-xs font-semibold text-primary underline underline-offset-2"
                  >
                    {t("store.appearance_preview")}
                  </a>
                )}
                {template === "solene_3d_ring" && (
                  <a
                    href="http://localhost:4321/?template=solene"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => event.stopPropagation()}
                    className="mt-2 inline-block text-xs font-semibold text-primary underline underline-offset-2"
                  >
                    {t("store.appearance_preview")}
                  </a>
                )}
              </button>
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
