import { useState, type Dispatch, type SetStateAction } from "react";
import { AlertCircle } from "lucide-react";
import {
  PRODUCT_VARIANT_MODES,
  inferVariantMode,
  type ProductVariantMode,
} from "../../../../../cod-shared/products/variant-modes";
import {
  NICHE_PACKS,
  PRODUCT_NICHES,
  type ProductNicheType,
} from "../../../../../cod-shared/products/niches-6";
import {
  NICHE_OPTION_SCHEMAS,
  type NichePresetKey,
} from "../../../../../cod-shared/templates/niche-presets";
import {
  Button,
  Card,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  SwitchField,
} from "@/components/ui";
import { useLocale, useT } from "@/i18n/react";
import { ProductOptionsManager } from "@/features/products/components/ProductOptionsManager";
import { VariantImagePicker } from "@/features/products/components/VariantImagePicker";
import type {
  ProductImage,
  VariantOptionFormState,
} from "@/features/products/types";

export interface VariantRow {
  key: string;
  variations: Record<string, string>;
  price: string;
  sku: string;
  inventory: string;
  lowStockThreshold: string;
  active: boolean;
  existingId?: string;
  imageId?: string | null;
}

interface ProductVariantsCardProps {
  hasVariantsSwitch: boolean;
  onToggleVariants: (checked: boolean) => void | Promise<void>;
  variantOptions: VariantOptionFormState[];
  setVariantOptions: Dispatch<SetStateAction<VariantOptionFormState[]>>;
  variantRows: VariantRow[];
  setVariantRows: Dispatch<SetStateAction<VariantRow[]>>;
  existingImages: ProductImage[];
  errors: Record<string, string>;
  setErrors: Dispatch<SetStateAction<Record<string, string>>>;
  busy: boolean;
  showImageCol: boolean;
  storeSector?: NichePresetKey;
}

export function ProductVariantsCard({
  hasVariantsSwitch,
  onToggleVariants,
  variantOptions,
  setVariantOptions,
  variantRows,
  setVariantRows,
  existingImages,
  errors,
  setErrors,
  busy,
  showImageCol,
  storeSector,
}: ProductVariantsCardProps) {
  const t = useT("products");
  const common = useT("common");
  const locale = useLocale();
  const optionLang = locale === "ar" || locale === "fr" ? locale : "en";
  const activeOptionSchema = storeSector ? NICHE_OPTION_SCHEMAS[storeSector] : undefined;

  const [bulkPrice, setBulkPrice] = useState("");
  const [bulkSkuPrefix, setBulkSkuPrefix] = useState("");
  const [bulkStock, setBulkStock] = useState("");
  const inferredMode: ProductVariantMode = !hasVariantsSwitch
    ? "none"
    : inferVariantMode({
        hasColors: variantOptions.some((o) => /color|colour|couleur|لون/i.test(o.name)),
        hasSizes: variantOptions.some((o) => /size|taille|مقاس|pointure|age|سن/i.test(o.name)),
      });
  const [selectedMode, setSelectedMode] = useState<ProductVariantMode>(inferredMode);
  const [selectedNiche, setSelectedNiche] = useState<ProductNicheType>("general");

  function handleSelectNiche(niche: ProductNicheType) {
    setSelectedNiche(niche);
    const pack = NICHE_PACKS[niche];
    handleSelectMode(pack.defaultVariantMode);
    if (pack.quickPresets.length > 0 && pack.defaultVariantMode !== "none") {
      if (pack.defaultVariantMode === "colors_and_sizes") {
        setVariantOptions([
          {
            id: crypto.randomUUID(),
            name: pack.colorOptionLabel,
            values: [
              { id: crypto.randomUUID(), value: "أسود", hexColor: "#111827" },
              { id: crypto.randomUUID(), value: "أبيض", hexColor: "#F8FAFC" },
            ],
          },
          {
            id: crypto.randomUUID(),
            name: pack.sizeOptionLabel,
            values: pack.quickPresets.map((v) => ({ id: crypto.randomUUID(), value: v, hexColor: "" })),
          },
        ]);
      } else {
        const targetOptName =
          pack.defaultVariantMode === "colors_only" ? pack.colorOptionLabel : pack.sizeOptionLabel;
        setVariantOptions([
          {
            id: crypto.randomUUID(),
            name: targetOptName,
            values: pack.quickPresets.map((v) => ({ id: crypto.randomUUID(), value: v, hexColor: "" })),
          },
        ]);
      }
    }
  }

  function handleSelectMode(mode: ProductVariantMode) {
    setSelectedMode(mode);
    if (mode === "none") {
      if (hasVariantsSwitch) void onToggleVariants(false);
      return;
    }
    if (!hasVariantsSwitch) {
      void onToggleVariants(true);
    }
    if (mode === "colors_only") {
      setVariantOptions([{ id: crypto.randomUUID(), name: t("variant_modes.default_color_name"), values: [] }]);
    } else if (mode === "sizes_only") {
      setVariantOptions([{ id: crypto.randomUUID(), name: t("variant_modes.default_size_name"), values: [] }]);
    } else {
      setVariantOptions([
        { id: crypto.randomUUID(), name: t("variant_modes.default_color_name"), values: [] },
        { id: crypto.randomUUID(), name: t("variant_modes.default_size_name"), values: [] },
      ]);
    }
  }

  function updateVariantRow(
    index: number,
    field: "price" | "sku" | "inventory" | "lowStockThreshold" | "active",
    value: string | boolean,
  ) {
    setVariantRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    );
  }

  function updateVariantImageId(index: number, imageId: string | null) {
    setVariantRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, imageId } : row)),
    );
  }

  function assignImageToColor(colorValue: string, imageId: string | null) {
    setVariantRows((prev) =>
      prev.map((row) => {
        const matches = Object.entries(row.variations).some(
          ([k, v]) => /color|colour|couleur|لون|اللون/i.test(k) && v === colorValue,
        );
        return matches ? { ...row, imageId } : row;
      }),
    );
  }

  const colorOption = variantOptions.find((o) =>
    /color|colour|couleur|لون|اللون/i.test(o.name),
  );

  const hasVariants = variantRows.length > 0;

  function handleApplyStoreNicheSchema() {
    if (!activeOptionSchema) return;
    if (!hasVariantsSwitch) {
      void onToggleVariants(true);
    }
    const nextOptions: VariantOptionFormState[] = [
      {
        id: crypto.randomUUID(),
        name: activeOptionSchema.primary.labels[optionLang],
        values: activeOptionSchema.primary.defaultValues.map((v) => ({
          id: crypto.randomUUID(),
          value: v,
          hexColor: "",
        })),
      },
    ];
    if (activeOptionSchema.secondary) {
      nextOptions.push({
        id: crypto.randomUUID(),
        name: activeOptionSchema.secondary.labels[optionLang],
        values: activeOptionSchema.secondary.defaultValues.map((v) => ({
          id: crypto.randomUUID(),
          value: v,
          hexColor: "",
        })),
      });
    }
    setSelectedMode(
      activeOptionSchema.secondary
        ? "colors_and_sizes"
        : activeOptionSchema.primary.isSwatch
          ? "colors_only"
          : "sizes_only",
    );
    setVariantOptions(nextOptions);
  }

  return (
    <>
      <Card title={t("form.section_options")}>
        {activeOptionSchema && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/25 bg-primary/5 px-3 py-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-foreground">{t("niche_packs.store_niche_title")}:</span>
              <span className="rounded-md border border-border bg-background px-2 py-0.5 font-medium text-foreground">
                {activeOptionSchema.primary.labels[optionLang]}
              </span>
              {activeOptionSchema.secondary && (
                <span className="rounded-md border border-border bg-background px-2 py-0.5 font-medium text-foreground">
                  {activeOptionSchema.secondary.labels[optionLang]}
                </span>
              )}
            </div>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={busy}
              onClick={handleApplyStoreNicheSchema}
            >
              {t("niche_packs.apply_store_niche")}
            </Button>
          </div>
        )}
        <div className="mb-4 space-y-2">
          <p className="text-sm font-semibold">{t("niche_packs.title")}</p>
          <div className="flex flex-wrap gap-1.5">
            {PRODUCT_NICHES.map((niche) => (
              <button
                key={niche}
                type="button"
                disabled={busy}
                onClick={() => handleSelectNiche(niche)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  selectedNiche === niche
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {t(`niche_packs.${niche}`)}
              </button>
            ))}
          </div>
        </div>
        <div className="mb-4 space-y-2">
          <p className="text-sm font-semibold">{t("variant_modes.title")}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {PRODUCT_VARIANT_MODES.map((mode) => {
              const active = (hasVariantsSwitch ? selectedMode : "none") === mode;
              return (
                <label
                  key={mode}
                  className={`flex cursor-pointer flex-col gap-1 rounded-lg border p-3 text-sm transition-colors ${
                    active ? "border-primary bg-primary/10 font-semibold" : "border-border hover:bg-muted/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="product_variant_mode"
                    checked={active}
                    onChange={() => handleSelectMode(mode)}
                    disabled={busy}
                    className="sr-only"
                  />
                  <span>{t(`variant_modes.${mode}.label`)}</span>
                  <span className="text-xs font-normal text-muted-foreground">
                    {t(`variant_modes.${mode}.desc`)}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
        <SwitchField
          label={t("form.has_variants_label")}
          help={
            <>
              <span className="block">{t("form.has_variants_hint")}</span>
              <span className="mt-1.5 block">{t("form.options_hint")}</span>
            </>
          }
          checked={hasVariantsSwitch}
          onChange={(on) => void onToggleVariants(on)}
          disabled={busy}
        />
        {hasVariantsSwitch && (
          <div className="mt-4 space-y-4 border-t border-border pt-4">
            <ProductOptionsManager
              options={variantOptions}
              onChange={setVariantOptions}
              variantMode={selectedMode}
              disabled={busy}
            />
            {selectedMode !== "sizes_only" && colorOption && colorOption.values.length > 0 && (
              <div className="rounded-lg border border-border bg-muted/20 p-4 space-y-3">
                <div>
                  <p className="text-sm font-semibold">{t("color_media_strip.title")}</p>
                  <p className="text-xs text-muted-foreground">{t("color_media_strip.subtitle")}</p>
                </div>
                {existingImages.length === 0 ? (
                  <p className="text-xs text-muted-foreground">{t("color_media_strip.no_images")}</p>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {colorOption.values.map((val) => {
                      const matchedRow = variantRows.find((r) =>
                        Object.entries(r.variations).some(
                          ([k, v]) => /color|colour|couleur|لون|اللون/i.test(k) && v === val.value,
                        ),
                      );
                      const assignedId = matchedRow?.imageId ?? null;
                      return (
                        <div
                          key={val.value}
                          className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card p-2.5"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {val.hexColor && (
                              <span
                                className="h-5 w-5 shrink-0 rounded-full border border-border"
                                style={{ backgroundColor: val.hexColor }}
                              />
                            )}
                            <span className="text-sm font-medium truncate">{val.value}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            {existingImages.slice(0, 4).map((img) => {
                              const selected = assignedId === img.id;
                              return (
                                <button
                                  key={img.id}
                                  type="button"
                                  disabled={busy}
                                  onClick={() => assignImageToColor(val.value, selected ? null : img.id)}
                                  title={t("color_media_strip.pick_gallery")}
                                  className={`h-8 w-8 overflow-hidden rounded border transition-all ${
                                    selected ? "border-primary ring-2 ring-primary/40" : "border-border opacity-70 hover:opacity-100"
                                  }`}
                                >
                                  <img src={img.url} alt={val.value} className="h-full w-full object-cover" />
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Card>

      {hasVariantsSwitch && hasVariants && (
        <Card title={t("form.variants_count", { count: variantRows.length })} help={t("form.variants_hint")}>
          <div className="space-y-5">
            {errors.variantRowsSku && (
              <p className="flex items-center gap-1 text-xs font-semibold text-destructive">
                <AlertCircle size={12} />
                {errors.variantRowsSku}
              </p>
            )}
            <div className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-muted/30 px-4 py-3">
              <span className="me-1 self-center text-xs font-medium text-muted-foreground">
                {t("form.bulk_fill")}:
              </span>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  value={bulkPrice}
                  onChange={(event) =>
                    setBulkPrice(event.currentTarget.value)
                  }
                  placeholder={t("form.bulk_price_placeholder")}
                  className="h-8 w-24 rounded-lg border border-border bg-card px-2 text-xs font-semibold"
                  disabled={busy}
                />
                <Button
                  type="button"
                  variant="secondary"
                  className="h-8 px-3 text-xs"
                  disabled={busy}
                  onClick={() => {
                    const value = Number(bulkPrice);
                    if (value > 0)
                      setVariantRows((prev) =>
                        prev.map((row) => ({ ...row, price: String(value) })),
                      );
                  }}
                >
                  {t("form.bulk_price_apply")}
                </Button>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  value={bulkSkuPrefix}
                  onChange={(event) =>
                    setBulkSkuPrefix(event.currentTarget.value)
                  }
                  placeholder={t("form.bulk_sku_placeholder")}
                  className="h-8 w-28 rounded-lg border border-border bg-card px-2 text-[11px] font-semibold"
                  disabled={busy}
                  dir="ltr"
                />
                <Button
                  type="button"
                  variant="secondary"
                  className="h-8 px-3 text-xs"
                  disabled={busy}
                  onClick={() => {
                    const prefix = bulkSkuPrefix.trim();
                    if (prefix) {
                      setVariantRows((prev) =>
                        prev.map((row, i) => ({
                          ...row,
                          sku: `${prefix}-${String(i + 1).padStart(3, "0")}`,
                        })),
                      );
                      setErrors((prev) => ({ ...prev, variantRowsSku: "" }));
                    }
                  }}
                >
                  {t("form.bulk_sku_auto")}
                </Button>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  value={bulkStock}
                  onChange={(event) =>
                    setBulkStock(event.currentTarget.value)
                  }
                  placeholder={t("form.bulk_stock_placeholder")}
                  className="h-8 w-20 rounded-lg border border-border bg-card px-2 text-xs font-semibold"
                  disabled={busy}
                />
                <Button
                  type="button"
                  variant="secondary"
                  className="h-8 px-3 text-xs"
                  disabled={busy}
                  onClick={() => {
                    if (bulkStock !== "" && !Number.isNaN(Number(bulkStock)))
                      setVariantRows((prev) =>
                        prev.map((row) => ({
                          ...row,
                          inventory: String(Number(bulkStock)),
                        })),
                      );
                  }}
                >
                  {t("form.bulk_stock_apply")}
                </Button>
              </div>
            </div>
            <ul className="space-y-3 sm:hidden">
              {variantRows.map((row, i) => (
                <li key={row.key} className="space-y-3 rounded-xl border border-border p-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground">{row.key}</p>
                      {row.existingId && (
                        <span className="text-[11px] font-semibold text-tone-success-text">{t("form.variant_saved_badge")}</span>
                      )}
                    </div>
                    <label className="flex items-center gap-2 text-xs text-muted-foreground">
                      {t("form.variant_active")}
                      <input
                        type="checkbox"
                        checked={row.active}
                        onChange={(event) => updateVariantRow(i, "active", event.currentTarget.checked)}
                        disabled={busy}
                        className="size-5 accent-primary"
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="space-y-1 text-xs text-muted-foreground">
                      {t("form.variant_price")} ({common("currency.symbol")})
                      <input type="number" inputMode="decimal" value={row.price} onChange={(event) => updateVariantRow(i, "price", event.currentTarget.value)} className="h-10 w-full rounded-lg border bg-card px-2 text-sm font-medium tabular-nums border-border" disabled={busy} />
                    </label>
                    <label className="space-y-1 text-xs text-muted-foreground">
                      {t("form.variant_sku")}
                      <input value={row.sku} onChange={(event) => { updateVariantRow(i, "sku", event.currentTarget.value); setErrors((prev) => ({ ...prev, variantRowsSku: "" })); }} placeholder={t("form.sku_placeholder")} className="h-10 w-full rounded-lg border bg-card px-2 text-sm font-medium tabular-nums border-border" disabled={busy} dir="ltr" />
                    </label>
                    <label className="space-y-1 text-xs text-muted-foreground">
                      {t("form.variant_stock")}
                      <input type="number" inputMode="numeric" value={row.inventory} onChange={(event) => updateVariantRow(i, "inventory", event.currentTarget.value)} className="h-10 w-full rounded-lg border bg-card px-2 text-sm font-medium tabular-nums border-border" disabled={busy} />
                    </label>
                    <label className="space-y-1 text-xs text-muted-foreground">
                      {t("form.variant_threshold")}
                      <input type="number" inputMode="numeric" value={row.lowStockThreshold} onChange={(event) => updateVariantRow(i, "lowStockThreshold", event.currentTarget.value)} className="h-10 w-full rounded-lg border bg-card px-2 text-sm font-medium tabular-nums border-tone-warning-border bg-tone-warning-bg" disabled={busy} />
                    </label>
                  </div>
                  {showImageCol && (
                    <VariantImagePicker images={existingImages} value={row.imageId ?? null} onChange={(imageId) => updateVariantImageId(i, imageId)} disabled={busy} />
                  )}
                </li>
              ))}
            </ul>
            <div className="hidden overflow-x-auto rounded-xl border border-border sm:block">
              <div
                className={showImageCol ? "min-w-[800px]" : "min-w-[680px]"}
              >
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-start">
                        {t("form.variant_label")}
                      </TableHead>
                      <TableHead className="text-start">
                        {t("form.variant_price")} ({common("currency.symbol")}
                        )
                      </TableHead>
                      <TableHead className="text-start">
                        {t("form.variant_sku")}
                      </TableHead>
                      <TableHead className="text-start">
                        {t("form.variant_stock")}
                      </TableHead>
                      <TableHead className="text-start">
                        {t("form.variant_threshold")}
                      </TableHead>
                      <TableHead className="text-center">
                        {t("form.variant_active")}
                      </TableHead>
                      {showImageCol && (
                        <TableHead className="text-center">
                          {t("form.variant_image")}
                        </TableHead>
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {variantRows.map((row, i) => (
                      <TableRow key={row.key} className="hover:bg-muted/20">
                        <TableCell>
                          <p className="text-sm font-semibold text-foreground">
                            {row.key}
                          </p>
                          {row.existingId && (
                            <span className="text-[11px] font-semibold tracking-tighter text-tone-success-text">
                              {t("form.variant_saved_badge")}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <input
                            type="number"
                            value={row.price}
                            onChange={(event) =>
                              updateVariantRow(
                                i,
                                "price",
                                event.currentTarget.value,
                              )
                            }
                            className="h-9 w-28 rounded-lg border border-border bg-card px-2 text-xs font-medium tabular-nums"
                            disabled={busy}
                          />
                        </TableCell>
                        <TableCell>
                          <input
                            value={row.sku}
                            onChange={(event) => {
                              updateVariantRow(
                                i,
                                "sku",
                                event.currentTarget.value,
                              );
                              setErrors((prev) => ({
                                ...prev,
                                variantRowsSku: "",
                              }));
                            }}
                            placeholder={t("form.sku_placeholder")}
                            className="h-9 w-28 rounded-lg border border-border bg-card px-2 text-[11px] font-semibold"
                            disabled={busy}
                            dir="ltr"
                          />
                        </TableCell>
                        <TableCell>
                          <input
                            type="number"
                            value={row.inventory}
                            onChange={(event) =>
                              updateVariantRow(
                                i,
                                "inventory",
                                event.currentTarget.value,
                              )
                            }
                            className="h-9 w-20 rounded-lg border border-border bg-card px-2 text-xs font-medium tabular-nums"
                            disabled={busy}
                          />
                        </TableCell>
                        <TableCell>
                          <input
                            type="number"
                            value={row.lowStockThreshold}
                            onChange={(event) =>
                              updateVariantRow(
                                i,
                                "lowStockThreshold",
                                event.currentTarget.value,
                              )
                            }
                            className="h-9 w-20 rounded-lg border border-tone-warning-border bg-tone-warning-bg px-2 text-xs font-medium tabular-nums"
                            disabled={busy}
                          />
                        </TableCell>
                        <TableCell className="text-center">
                          <input
                            type="checkbox"
                            checked={row.active}
                            onChange={(event) =>
                              updateVariantRow(
                                i,
                                "active",
                                event.currentTarget.checked,
                              )
                            }
                            disabled={busy}
                            className="size-5 accent-primary"
                          />
                        </TableCell>
                        {showImageCol && (
                          <TableCell className="text-center">
                            <VariantImagePicker
                              images={existingImages}
                              value={row.imageId ?? null}
                              onChange={(imageId) =>
                                updateVariantImageId(i, imageId)
                              }
                              disabled={busy}
                            />
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        </Card>
      )}
    </>
  );
}
