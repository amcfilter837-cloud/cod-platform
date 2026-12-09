import { Layers, Plus, Trash2 } from "lucide-react";
import { Card, Field, Input, Select } from "@/components/ui";
import { useT } from "@/i18n/react";
import {
  PRODUCT_BUNDLE_MODES,
  QUANTITY_BUNDLE_DISCOUNT_TYPES,
  type ProductBundleMode,
  type QuantityBundleDiscountType,
  type QuantityBundleTier,
  type QuantityBundlesConfig,
} from "../../../../../cod-shared/landing-pages/builder";

const DEFAULT_CUSTOM_TIERS: QuantityBundleTier[] = [
  { qty: 2, discountType: "percent", discountValue: 10, freeShipping: false },
  { qty: 3, discountType: "percent", discountValue: 15, freeShipping: true },
];

interface ProductBundleCardProps {
  bundleMode: ProductBundleMode;
  setBundleMode: (mode: ProductBundleMode) => void;
  quantityBundles: QuantityBundlesConfig | null;
  setQuantityBundles: (config: QuantityBundlesConfig | null) => void;
  busy: boolean;
}

export function ProductBundleCard({
  bundleMode,
  setBundleMode,
  quantityBundles,
  setQuantityBundles,
  busy,
}: ProductBundleCardProps) {
  const t = useT("products");
  const tiers = quantityBundles?.tiers ?? [];

  const handleModeChange = (nextMode: ProductBundleMode) => {
    setBundleMode(nextMode);
    if (nextMode === "custom") {
      setQuantityBundles({
        enabled: true,
        tiers: tiers.length > 0 ? tiers : DEFAULT_CUSTOM_TIERS.map((tier) => ({ ...tier })),
      });
    }
  };

  const updateTiers = (nextTiers: QuantityBundleTier[]) => {
    setQuantityBundles({ enabled: true, tiers: nextTiers });
  };

  const updateTier = (idx: number, patch: Partial<QuantityBundleTier>) => {
    updateTiers(tiers.map((tier, i) => (i === idx ? { ...tier, ...patch } : tier)));
  };

  const removeTier = (idx: number) => {
    updateTiers(tiers.filter((_, i) => i !== idx));
  };

  const addTier = () => {
    const maxQty = tiers.reduce((max, item) => Math.max(max, item.qty), 0);
    updateTiers([
      ...tiers,
      {
        qty: maxQty + 1,
        discountType: "percent",
        discountValue: 10,
        freeShipping: false,
      },
    ]);
  };

  return (
    <Card className="space-y-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Layers className="size-4 text-primary" />
            <h2 className="text-sm font-semibold text-foreground">{t("bundles.title")}</h2>
          </div>
          <p className="text-xs text-muted-foreground">{t("bundles.description")}</p>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label={t("bundles.title")}>
        {PRODUCT_BUNDLE_MODES.map((mode) => {
          const active = bundleMode === mode;
          return (
            <button
              key={mode}
              type="button"
              disabled={busy}
              role="radio"
              aria-checked={active}
              onClick={() => handleModeChange(mode)}
              className={`rounded-lg border px-3 py-2.5 text-start text-xs transition-colors ${
                active
                  ? "border-primary bg-primary/5 font-semibold text-primary"
                  : "border-border bg-card text-foreground hover:bg-muted/50"
              }`}
            >
              <div>{t(`bundles.mode_${mode}`)}</div>
              <div className="mt-0.5 text-[11px] font-normal text-muted-foreground">
                {t(`bundles.mode_${mode}_hint`)}
              </div>
            </button>
          );
        })}
      </div>

      {bundleMode === "custom" && (
        <div className="space-y-3 border-t border-border pt-4">
          {tiers.length === 0 ? (
            <p className="text-xs text-muted-foreground">{t("bundles.empty_tiers")}</p>
          ) : (
            <div className="space-y-3">
              {tiers.map((tier, idx) => (
                <div
                  key={idx}
                  className="space-y-3 rounded-lg border border-border bg-muted/20 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-muted-foreground">
                      {t("bundles.tier_number", { n: idx + 1 })}
                    </span>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => removeTier(idx)}
                      title={t("bundles.remove_tier")}
                      aria-label={t("bundles.remove_tier")}
                      className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-4">
                    <Field label={t("bundles.qty")}>
                      <Input
                        type="number"
                        min={1}
                        disabled={busy}
                        value={tier.qty}
                        onChange={(e) => {
                          const parsed = Number.parseInt(e.currentTarget.value, 10);
                          updateTier(idx, {
                            qty: Number.isFinite(parsed) && parsed >= 1 ? parsed : 1,
                          });
                        }}
                      />
                    </Field>

                    <Field label={t("bundles.discount_type")}>
                      <Select
                        disabled={busy}
                        value={tier.discountType ?? "percent"}
                        onChange={(e) =>
                          updateTier(idx, {
                            discountType: e.target.value as QuantityBundleDiscountType,
                          })
                        }
                      >
                        {QUANTITY_BUNDLE_DISCOUNT_TYPES.map((dt) => (
                          <option key={dt} value={dt}>
                            {t(`bundles.type_${dt}`)}
                          </option>
                        ))}
                      </Select>
                    </Field>

                    <Field label={t("bundles.discount_value")}>
                      <Input
                        type="number"
                        min={0}
                        max={tier.discountType === "percent" ? 100 : undefined}
                        disabled={busy}
                        value={tier.discountValue ?? 0}
                        onChange={(e) => {
                          const parsed = Number.parseFloat(e.currentTarget.value);
                          updateTier(idx, {
                            discountValue:
                              Number.isFinite(parsed) && parsed >= 0 ? parsed : 0,
                          });
                        }}
                      />
                    </Field>

                    <div className="flex items-end pb-2">
                      <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
                        <input
                          type="checkbox"
                          disabled={busy}
                          checked={Boolean(tier.freeShipping)}
                          onChange={(e) =>
                            updateTier(idx, { freeShipping: e.currentTarget.checked })
                          }
                        />
                        <span>{t("bundles.free_shipping")}</span>
                      </label>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label={t("bundles.label")}>
                      <Input
                        disabled={busy}
                        value={tier.label ?? ""}
                        placeholder={t("bundles.label_placeholder")}
                        onChange={(e) => updateTier(idx, { label: e.currentTarget.value })}
                      />
                    </Field>

                    <Field label={t("bundles.badge")}>
                      <Input
                        disabled={busy}
                        value={tier.badge ?? ""}
                        placeholder={t("bundles.badge_placeholder")}
                        onChange={(e) => updateTier(idx, { badge: e.currentTarget.value })}
                      />
                    </Field>
                  </div>
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={addTier}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted/50"
          >
            <Plus className="size-3.5" />
            <span>{t("bundles.add_tier")}</span>
          </button>
        </div>
      )}
    </Card>
  );
}
