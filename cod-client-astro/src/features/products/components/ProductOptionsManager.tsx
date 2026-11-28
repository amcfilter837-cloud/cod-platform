import { Plus, Trash2, X } from "lucide-react";
import { useLocale, useT } from "@/i18n/react";
import { Button, useConfirmDialog } from "@/components/ui";
import { SECTOR_1_SIZE_PRESETS, type SizePresetGroup } from "../../../../../cod-shared/products/size-presets";
import type {
  VariantOptionFormState,
  VariantOptionValueFormState,
} from "@/features/products/types";

function makeId() {
  return `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function ProductOptionsManager({
  options,
  onChange,
  variantMode = "colors_and_sizes",
  disabled = false,
}: {
  options: VariantOptionFormState[];
  onChange: (options: VariantOptionFormState[]) => void;
  variantMode?: "none" | "colors_only" | "sizes_only" | "colors_and_sizes";
  disabled?: boolean;
}) {
  const t = useT("products");
  const common = useT("common");
  const locale = useLocale();
  const confirm = useConfirmDialog();

  function applySizePreset(preset: SizePresetGroup) {
    const newValues: VariantOptionValueFormState[] = preset.sizes.map((size) => ({
      id: makeId(),
      value: size,
      hexColor: "",
    }));
    const existingIdx = options.findIndex(
      (opt) => /size|taille|مقاس/i.test(opt.name.trim()) || opt.name.trim() === "",
    );
    if (existingIdx >= 0) {
      onChange(
        options.map((opt, idx) =>
          idx === existingIdx
            ? { ...opt, name: opt.name.trim() || t("form_presets.size_option_default"), values: newValues }
            : opt,
        ),
      );
      return;
    }
    onChange([
      ...options,
      { id: makeId(), name: t("form_presets.size_option_default"), values: newValues },
    ]);
  }

  function addOption() {
    onChange([...options, { id: makeId(), name: "", values: [] }]);
  }
  async function removeOption(optionId: string) {
    if (
      !(await confirm({
        title: t("form.delete_option_confirm"),
        description: t("form.remove_variants_confirm_desc"),
        confirmLabel: common("remove"),
        tone: "danger",
      }))
    )
      return;
    onChange(options.filter((option) => option.id !== optionId));
  }
  function updateOptionName(optionId: string, value: string) {
    onChange(
      options.map((option) =>
        option.id === optionId ? { ...option, name: value } : option,
      ),
    );
  }
  function addValue(optionId: string) {
    onChange(
      options.map((option) =>
        option.id === optionId
          ? {
              ...option,
              values: [
                ...option.values,
                { id: makeId(), value: "", hexColor: "" },
              ],
            }
          : option,
      ),
    );
  }
  function updateValue(
    optionId: string,
    valueId: string,
    field: keyof VariantOptionValueFormState,
    value: string,
  ) {
    onChange(
      options.map((option) =>
        option.id === optionId
          ? {
              ...option,
              values: option.values.map((item) =>
                item.id === valueId ? { ...item, [field]: value } : item,
              ),
            }
          : option,
      ),
    );
  }
  function removeValue(optionId: string, valueId: string) {
    onChange(
      options.map((option) =>
        option.id === optionId
          ? {
              ...option,
              values: option.values.filter((item) => item.id !== valueId),
            }
          : option,
      ),
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-foreground">
          {t("form.options_label")}
        </p>
        {!disabled && (
          <Button
            type="button"
            variant="secondary"
            onClick={addOption}
            className="min-h-8 px-3 text-xs"
          >
            <Plus size={14} />
            {t("form.add_option")}
          </Button>
        )}
      </div>
      {!disabled && (variantMode === "colors_and_sizes" || variantMode === "sizes_only") && (
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-dashed border-border bg-muted/20 p-2.5">
          <span className="text-[11px] font-semibold text-muted-foreground me-1">
            {t("form_presets.size_presets_label")}:
          </span>
          {SECTOR_1_SIZE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applySizePreset(preset)}
              className="rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-foreground transition-colors hover:border-primary hover:bg-primary/5"
            >
              {locale === "ar" ? preset.labelAr : locale === "fr" ? preset.labelFr : preset.labelEn}
            </button>
          ))}
        </div>
      )}
      {options.map((option) => (
        <div
          key={option.id}
          className="space-y-3 rounded-lg border border-border bg-muted/30 p-4"
        >
          <div className="flex items-center gap-2">
            <input
              value={option.name}
              onChange={(event) =>
                updateOptionName(option.id, event.currentTarget.value)
              }
              placeholder={t("form.option_name_placeholder")}
              className="h-10 flex-1 rounded-lg border border-input bg-card px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20 disabled:opacity-50"
              disabled={disabled}
            />
            {!disabled && (
              <button
                type="button"
                onClick={() => void removeOption(option.id)}
                className="grid size-10 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                aria-label={common("delete")}
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {option.values.map((value) => (
              <div
                key={value.id}
                className="flex items-center gap-1 rounded-md border border-border bg-card px-2 py-1"
              >
                {value.hexColor ? (
                  <>
                    <span
                      className="size-3 shrink-0 rounded-full"
                      style={{ backgroundColor: value.hexColor }}
                    />
                    <input
                      type="color"
                      value={value.hexColor}
                      onChange={(event) =>
                        updateValue(
                          option.id,
                          value.id,
                          "hexColor",
                          event.currentTarget.value,
                        )
                      }
                      className="size-5 cursor-pointer rounded border-0 bg-transparent p-0"
                      disabled={disabled}
                      title={t("options.pick_color")}
                    />
                  </>
                ) : (
                  !disabled && (
                    <button
                      type="button"
                      onClick={() =>
                        updateValue(option.id, value.id, "hexColor", "#cccccc")
                      }
                      className="grid size-5 place-items-center rounded border border-dashed border-border text-muted-foreground/40 hover:text-muted-foreground"
                      title={t("options.add_color")}
                    >
                      +
                    </button>
                  )
                )}
                <input
                  value={value.value}
                  onChange={(event) =>
                    updateValue(
                      option.id,
                      value.id,
                      "value",
                      event.currentTarget.value,
                    )
                  }
                  placeholder={t("form.option_value_placeholder")}
                  className="h-6 w-20 bg-transparent p-0 text-xs outline-none disabled:opacity-50"
                  disabled={disabled}
                />
                {!disabled && (
                  <button
                    type="button"
                    onClick={() => removeValue(option.id, value.id)}
                    className="text-muted-foreground hover:text-destructive"
                    aria-label={common("cancel")}
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            ))}
            {!disabled && (
              <button
                type="button"
                onClick={() => addValue(option.id)}
                className="inline-flex min-h-8 items-center gap-1 rounded-md px-2 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <Plus size={13} />
                {t("form.add_option_value")}
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
