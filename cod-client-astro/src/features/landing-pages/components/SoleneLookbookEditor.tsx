import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Plus, Sparkles, Trash2 } from "lucide-react";
import { Badge, Button, Field, Input } from "@/components/ui";
import { useLocale, useT } from "@/i18n/react";
import { listProducts } from "@/features/products/api";
import { resolveStorefrontBaseUrl } from "@/lib/storefront-url";
import type { Product } from "@/features/products/types";
import {
  DEFAULT_SOLENE_LOOKBOOK,
  buildSoleneLookbookFromProducts,
  type SoleneLook,
  type SoleneLookItem,
  type SoleneLookbookConfig,
} from "../../../../../cod-shared/templates/solene-3d-ring";

function extractProductSizes(product: Product): string[] {
  const sizeOpt = product.variantOptions?.find((opt) =>
    /size|taille|مقاس|pointure/i.test(opt.name),
  ) ?? product.variantOptions?.[0];
  if (sizeOpt && sizeOpt.values.length > 0) {
    return sizeOpt.values.map((v) => v.value).filter(Boolean);
  }
  return ["S", "M", "L"];
}

function productImageUrl(product: Product): string {
  return product.primaryImage?.url ?? product.images[0]?.url ?? "";
}

export function SoleneLookbookEditor({
  value,
  onChange,
}: {
  value?: SoleneLookbookConfig;
  onChange: (next: SoleneLookbookConfig) => void;
}) {
  const t = useT("landing-pages");
  const locale = useLocale();
  const config = value ?? DEFAULT_SOLENE_LOOKBOOK;
  const looks = config.looks ?? [];

  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [activeLookId, setActiveLookId] = useState<string | null>(looks[0]?.id ?? null);

  useEffect(() => {
    let active = true;
    setLoadingProducts(true);
    void listProducts({ status: "ACTIVE", limit: 100 })
      .then((res) => {
        if (active) setProducts(res.data);
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoadingProducts(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const productMap = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products],
  );

  function updateConfig(patch: Partial<SoleneLookbookConfig>) {
    onChange({ ...config, ...patch });
  }

  function updateLook(id: string, patch: Partial<SoleneLook>) {
    updateConfig({
      looks: looks.map((look) => (look.id === id ? { ...look, ...patch } : look)),
    });
  }

  function removeLook(id: string) {
    const next = looks.filter((look) => look.id !== id);
    updateConfig({ looks: next });
    if (activeLookId === id) {
      setActiveLookId(next[0]?.id ?? null);
    }
  }

  function addLook() {
    const idx = looks.length + 1;
    const newLook: SoleneLook = {
      id: `look_${Date.now().toString(36)}`,
      name: {
        ar: `إطلالة ${idx}`,
        fr: `Look ${idx}`,
        en: `Look ${idx}`,
      },
      modelImageUrl: products[0] ? productImageUrl(products[0]) : "",
      outfitThumbUrl: "",
      productIds: [],
      items: [],
    };
    updateConfig({ looks: [...looks, newLook] });
    setActiveLookId(newLook.id);
  }

  function autoGenerateLooks() {
    const mapped = products.map((p) => ({
      id: p.id,
      name: p.name,
      categoryId: p.categoryId,
      images: p.images.map((img) => img.url).filter(Boolean),
      price: p.price,
      currency: p.currency,
      sizes: extractProductSizes(p),
    }));
    const generated = buildSoleneLookbookFromProducts(mapped, 8);
    if (generated.length > 0) {
      updateConfig({ looks: generated });
      setActiveLookId(generated[0]?.id ?? null);
    }
  }

  function toggleProductInLook(look: SoleneLook, product: Product) {
    const exists = look.productIds.includes(product.id);
    if (exists) {
      const nextIds = look.productIds.filter((id) => id !== product.id);
      const nextItems = (look.items ?? []).filter((item) => item.productId !== product.id);
      updateLook(look.id, { productIds: nextIds, items: nextItems });
      return;
    }
    if (look.productIds.length >= 4) return;
    const nextIds = [...look.productIds, product.id];
    const newItem: SoleneLookItem = {
      productId: product.id,
      title: product.name,
      priceDzd: product.price,
      sizes: extractProductSizes(product),
      imageUrl: productImageUrl(product),
    };
    const nextItems = [...(look.items ?? []), newItem];
    updateLook(look.id, {
      productIds: nextIds,
      items: nextItems,
      modelImageUrl: look.modelImageUrl || newItem.imageUrl || "",
    });
  }

  function updateItemSizes(look: SoleneLook, productId: string, sizesText: string) {
    const sizes = sizesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const currentItems = look.items ?? [];
    const exists = currentItems.some((item) => item.productId === productId);
    const product = productMap.get(productId);
    const nextItems = exists
      ? currentItems.map((item) =>
          item.productId === productId ? { ...item, sizes } : item,
        )
      : [
          ...currentItems,
          {
            productId,
            title: product?.name ?? productId,
            priceDzd: product?.price ?? 0,
            sizes,
            imageUrl: product ? productImageUrl(product) : "",
          },
        ];
    updateLook(look.id, { items: nextItems });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 p-2.5">
        <div>
          <p className="text-xs font-semibold text-foreground">{t("solene.title")}</p>
          <p className="text-[11px] text-muted-foreground">{t("solene.subtitle")}</p>
        </div>
        <a
          href={`${resolveStorefrontBaseUrl()}/?template=solene`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary underline underline-offset-2"
        >
          <ExternalLink size={12} />
          {t("solene.preview_link")}
        </a>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Field label={t("solene.ring_color")}>
          <Input
            type="color"
            value={config.ringColor || "#171614"}
            onChange={(e) => updateConfig({ ringColor: e.currentTarget.value })}
          />
        </Field>
        <Field label={t("solene.wheel_bg")}>
          <Input
            type="color"
            value={config.wheelBackground || "#ECE8DF"}
            onChange={(e) => updateConfig({ wheelBackground: e.currentTarget.value })}
          />
        </Field>
      </div>

      {looks.length === 0 && (
        <div className="space-y-2 rounded-lg border border-dashed border-border bg-card p-3 text-center">
          <p className="text-xs text-muted-foreground">{t("solene.zero_config_hint")}</p>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={loadingProducts || products.length === 0}
            onClick={autoGenerateLooks}
            className="w-full"
          >
            <Sparkles size={13} className="me-1.5" />
            {t("solene.auto_generate")}
          </Button>
        </div>
      )}

      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-muted-foreground">
          {t("solene.looks_count", { count: looks.length })}
        </span>
        <div className="flex items-center gap-1.5">
          {looks.length > 0 && products.length > 0 && (
            <Button type="button" size="sm" variant="outline" onClick={autoGenerateLooks}>
              <Sparkles size={12} className="me-1" />
              {t("solene.auto_generate")}
            </Button>
          )}
          <Button type="button" size="sm" variant="secondary" onClick={addLook}>
            <Plus size={12} className="me-1" />
            {t("solene.add_look")}
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        {looks.map((look, index) => {
          const isOpen = activeLookId === look.id;
          const lookTitle =
            (locale === "ar" ? look.name.ar : locale === "fr" ? look.name.fr : look.name.en) ||
            look.name.en ||
            `Look ${index + 1}`;
          const linkedCount = look.productIds.length;
          const validCount = linkedCount >= 2 && linkedCount <= 4;

          return (
            <div key={look.id} className="rounded-lg border border-border bg-card p-2.5">
              <div
                className="flex cursor-pointer items-center justify-between gap-2"
                onClick={() => setActiveLookId(isOpen ? null : look.id)}
              >
                <div className="flex min-w-0 items-center gap-2">
                  {look.modelImageUrl ? (
                    <img
                      src={look.modelImageUrl}
                      alt={lookTitle}
                      className="h-8 w-8 shrink-0 rounded object-cover"
                    />
                  ) : (
                    <div className="h-8 w-8 shrink-0 rounded bg-muted" />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-foreground">{lookTitle}</p>
                    <div className="flex items-center gap-1.5">
                      <Badge tone={validCount ? "success" : "warning"}>
                        {t("solene.linked_count", { count: linkedCount })}
                      </Badge>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="p-1 text-muted-foreground hover:text-rose-500"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeLook(look.id);
                  }}
                >
                  <Trash2 size={13} />
                </button>
              </div>

              {isOpen && (
                <div className="mt-3 space-y-2.5 border-t border-border pt-2.5">
                  <Field label={t("solene.look_name")}>
                    <Input
                      value={lookTitle}
                      onChange={(e) => {
                        const val = e.currentTarget.value;
                        updateLook(look.id, {
                          name: {
                            ...look.name,
                            [locale]: val,
                          },
                        });
                      }}
                    />
                  </Field>

                  <Field label={t("solene.model_photo")}>
                    <Input
                      value={look.modelImageUrl}
                      placeholder="https://..."
                      onChange={(e) => updateLook(look.id, { modelImageUrl: e.currentTarget.value })}
                    />
                  </Field>

                  <Field label={t("solene.outfit_thumb")}>
                    <Input
                      value={look.outfitThumbUrl ?? ""}
                      placeholder="https://..."
                      onChange={(e) => updateLook(look.id, { outfitThumbUrl: e.currentTarget.value })}
                    />
                  </Field>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-foreground">
                        {t("solene.linked_products_label")}
                      </span>
                      {!validCount && (
                        <span className="text-[10px] font-medium text-amber-600">
                          {t("solene.linked_products_range")}
                        </span>
                      )}
                    </div>

                    {loadingProducts ? (
                      <p className="text-[11px] text-muted-foreground">{t("solene.loading_products")}</p>
                    ) : products.length === 0 ? (
                      <p className="text-[11px] text-muted-foreground">{t("solene.no_products")}</p>
                    ) : (
                      <div className="max-h-48 space-y-1.5 overflow-y-auto rounded border border-border p-1.5">
                        {products.map((product) => {
                          const selected = look.productIds.includes(product.id);
                          const item = look.items?.find((it) => it.productId === product.id);
                          const sizesValue = (item?.sizes ?? extractProductSizes(product)).join(", ");
                          return (
                            <div
                              key={product.id}
                              className={`rounded border p-1.5 text-xs ${
                                selected ? "border-primary bg-primary/5" : "border-border/60"
                              }`}
                            >
                              <label className="flex cursor-pointer items-center justify-between gap-2">
                                <div className="flex min-w-0 items-center gap-2">
                                  <input
                                    type="checkbox"
                                    checked={selected}
                                    disabled={!selected && look.productIds.length >= 4}
                                    onChange={() => toggleProductInLook(look, product)}
                                  />
                                  <span className="truncate font-medium">{product.name}</span>
                                </div>
                                <span className="shrink-0 text-[11px] font-semibold text-muted-foreground">
                                  {product.price} {product.currency}
                                </span>
                              </label>
                              {selected && (
                                <div className="mt-1.5 ps-5">
                                  <Input
                                    value={sizesValue}
                                    placeholder="S, M, L, XL"
                                    onChange={(e) =>
                                      updateItemSizes(look, product.id, e.currentTarget.value)
                                    }
                                  />
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
