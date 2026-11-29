import { Settings2 } from "lucide-react";
import { Card, Field, Input, Select, SwitchField } from "@/components/ui";
import { useT } from "@/i18n/react";
import type { ProductStatus } from "@/features/products/types";

const STATUS_VALUES: ProductStatus[] = ["ACTIVE", "DRAFT", "ARCHIVED"];

interface ProductSettingsCardProps {
  status: ProductStatus;
  setStatus: (status: ProductStatus) => void;
  inventory: string;
  setInventory: (val: string) => void;
  lowStockThreshold: string;
  setLowStockThreshold: (val: string) => void;
  trackInventory: boolean;
  setTrackInventory: (val: boolean) => void;
  showInStore: boolean;
  setShowInStore: (val: boolean) => void;
  hasVariantsSwitch: boolean;
  editing: boolean;
  busy: boolean;
}

export function ProductSettingsCard({
  status,
  setStatus,
  inventory,
  setInventory,
  lowStockThreshold,
  setLowStockThreshold,
  trackInventory,
  setTrackInventory,
  showInStore,
  setShowInStore,
  hasVariantsSwitch,
  editing,
  busy,
}: ProductSettingsCardProps) {
  const t = useT("products");

  return (
    <Card
      title={
        <span className="inline-flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
            <Settings2 size={16} aria-hidden="true" />
          </span>
          <span>{t("form.section_settings")}</span>
        </span>
      }
    >
      <div className="space-y-4">
        <Field label={t("form.status_label")}>
          <Select
            value={status}
            onChange={(event) =>
              setStatus(event.currentTarget.value as ProductStatus)
            }
            disabled={busy}
          >
            {STATUS_VALUES.map((option) => (
              <option key={option} value={option}>
                {t(`status_options.${option.toLocaleLowerCase()}`)}
              </option>
            ))}
          </Select>
        </Field>
        {!hasVariantsSwitch && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {!editing && (
              <Field label={t("form.initial_stock_label")}>
                <Input
                  type="number"
                  value={inventory}
                  onChange={(event) => setInventory(event.currentTarget.value)}
                  min={0}
                  disabled={busy}
                />
              </Field>
            )}
            <Field label={t("form.threshold_label")}>
              <Input
                type="number"
                value={lowStockThreshold}
                onChange={(event) =>
                  setLowStockThreshold(event.currentTarget.value)
                }
                min={0}
                disabled={busy}
              />
            </Field>
          </div>
        )}
      </div>
      <div className="mt-4 space-y-2.5 border-t border-border pt-4">
        <div className="rounded-xl border border-border/60 bg-muted/30 p-3">
          <SwitchField label={t("form.track_stock_label")} help={t("form.track_stock_hint")} checked={trackInventory} onChange={setTrackInventory} disabled={busy} />
        </div>
        <div className="rounded-xl border border-border/60 bg-muted/30 p-3">
          <SwitchField label={t("form.show_in_store_label")} help={t("form.show_in_store_hint")} checked={showInStore} onChange={setShowInStore} disabled={busy} />
        </div>
      </div>
    </Card>
  );
}
