import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Plus, Sparkles, Trash2 } from "lucide-react";
import { Badge, Button, Field, Input } from "@/components/ui";
import { useLocale, useT } from "@/i18n/react";
import { listProducts } from "@/features/products/api";
import { resolveStorefrontBaseUrl } from "@/lib/storefront-url";
import type { Product } from "@/features/products/types";
import {
  DEFAULT_VELVETICA_LOOKBOOK,
  VELVETICA_DEFAULT_LOOK_TITLES,
  buildVelveticaLookbookData,
  type VelveticaLook,
  type VelveticaLookPiece,
  type VelveticaLookbookConfig,
} from "../../../../../cod-shared/templates/velvetica-dark-lookbook";

function extractProductSizes(product: Product): string[] {
  const sizeOpt =
    product.variantOptions?.find((opt) =>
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

export function VelveticaLookbookEditor({
  value,
  onChange,
}: {
  value?: VelveticaLookbookConfig;
  onChange: (next: VelveticaLookbookConfig) => void;
}) {
  const t = useT("landing-pages");
  const locale = useLocale();
  const config = value ?? DEFAULT_VELVETICA_LOOKBOOK;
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

  function updateConfig(patch: Partial<VelveticaLookbookConfig>) {
    onChange({ ...config, ...patch });
  }

  function updateLook(id: string, patch: Partial<VelveticaLook>) {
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
    const idx = looks.length;
    const preset = VELVETICA_DEFAULT_LOOK_TITLES[idx % VELVETICA_DEFAULT_LOOK_TITLES.length]!;
    const newLook: VelveticaLook = {
      id: `look_${Date.now().toString(36)}`,
      title:
        idx < VELVETICA_DEFAULT_LOOK_TITLES.length
          ? preset.title
          : {
              ar: `${preset.title.ar} ${idx + 1}`,
              fr: `${preset.title.fr} ${idx + 1}`,
              en: `${preset.title.en} ${idx + 1}`,
            },
      modelImageUrl: "",
      productIds: [],
      pieces: [],
    };
    updateConfig({ looks: [...looks, newLook] });
    setActiveLookId(newLook.id);
  }

  function autoGenerateFromProducts() {
    const mapped = buildVelveticaLookbookData(
      products.map((p) => ({
        id: p.id,
        name: p.name,
        categoryId: p.categoryId,
        images: p.images.map((img) => img.url).filter(Boolean),
        price: p.price,
        currency: p.currency,
        sizes: extractProductSizes(p),
      })),
    );
    updateConfig({
      looks: mapped.looks,
      complementaryProductIds: mapped.complementaryStrip.map((item) => item.productId),
    });
    setActiveLookId(mapped.looks[0]?.id ?? null);
  }

  function toggleProductInLook(look: VelveticaLook, productId: string) {
    const exists = look.productIds.includes(productId);
    const nextIds = exists
      ? look.productIds.filter((id) => id !== productId)
      : [...look.productIds.slice(0, 2), productId];
    const nextPieces: VelveticaLookPiece[] = nextIds
      .map((id) => productMap.get(id))
      .filter((p): p is Product => Boolean(p))
      .map((p) => ({
        productId: p.id,
        title: p.name,
        priceDzd: p.price,
        sizes: extractProductSizes(p),
        imageUrl: productImageUrl(p),
      }));
    updateLook(look.id, { productIds: nextIds, pieces: nextPieces });
  }

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-2 rounded-lg border border-border bg-muted/30 p-2.5">
        <div>
          <p className="text-xs font-semibold text-foreground">{t("solene.title")}</p>
          <p className="text-[11px] text-muted-foreground">{t("solene.subtitle")}</p>
        </div>
        <a
          href={`${resolveStorefrontBaseUrl()}/?template=velvetica`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-primary hover:underline"
        >
          <ExternalLink size={12} />
          {t("new.velvetica_preview")}
        </a>
      </div>

      {looks.length === 0 ? (
        <div className="space-y-2 rounded-lg border border-dashed border-border p-3 text-center">
          <p className="text-xs text-muted-foreground">{t("solene.zero_config_hint")}</p>
          <Button
            size="sm"
            variant="secondary"
            disabled={loadingProducts || products.length === 0}
            onClick={autoGenerateFromProducts}
          >
            <Sparkles size={13} />
            {t("solene.auto_generate")}
          </Button>
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-foreground">
          {t("solene.looks_count", { count: looks.length })}
        </span>
        <div className="flex items-center gap-1.5">
          {products.length > 0 && (
            <Button size="sm" variant="secondary" onClick={autoGenerateFromProducts}>
              <Sparkles size={12} />
              {t("solene.auto_generate")}
            </Button>
          )}
          <Button size="sm" variant="secondary" onClick={addLook}>
            <Plus size={12} />
            {t("solene.add_look")}
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        {looks.map((look, index) => {
          const isOpen = activeLookId === look.id;
          const displayName = look.title[locale] || look.title.fr || look.title.en || `Look ${index + 1}`;
          const linkedCount = look.productIds.length;
          return (
            <div key={look.id} className="rounded-lg border border-border bg-card">
              <div className="flex items-center justify-between gap-2 px-2.5 py-2">
                <button
                  type="button"
                  onClick={() => setActiveLookId(isOpen ? null : look.id)}
                  className="flex min-w-0 flex-1 items-center gap-2 text-start"
                >
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-bold">
                    {index + 1}
                  </span>
                  {look.modelImageUrl ? (
                    <img
                      src={look.modelImageUrl}
                      alt={displayName}
                      className="h-7 w-7 shrink-0 rounded object-cover"
                    />
                  ) : null}
                  <span className="truncate text-xs font-semibold text-foreground">{displayName}</span>
                </button>
                <div className="flex items-center gap-1.5">
                  <Badge tone={linkedCount >= 1 && linkedCount <= 3 ? "success" : "warning"}>
                    {t("solene.linked_count", { count: linkedCount })}
                  </Badge>
                  <button
                    type="button"
                    onClick={() => removeLook(look.id)}
                    className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="space-y-2.5 border-t border-border p-2.5">
                  <Field label={t("solene.look_name")}>
                    <Input
                      value={look.title[locale] || ""}
                      onChange={(e) =>
                        updateLook(look.id, {
                          title: {
                            ...look.title,
                            [locale]: e.currentTarget.value,
                          },
                        })
                      }
                    />
                  </Field>

                  <Field label={t("solene.model_photo")}>
                    <Input
                      value={look.modelImageUrl}
                      placeholder="https://..."
                      onChange={(e) => updateLook(look.id, { modelImageUrl: e.currentTarget.value })}
                    />
                  </Field>

                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-[11px] font-medium text-muted-foreground">
                        {t("solene.linked_products_label")}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {t("solene.linked_products_range")}
                      </span>
                    </div>
                    {loadingProducts ? (
                      <p className="text-[11px] text-muted-foreground">{t("solene.loading_products")}</p>
                    ) : products.length === 0 ? (
                      <p className="text-[11px] text-muted-foreground">{t("solene.no_products")}</p>
                    ) : (
                      <div className="max-h-40 space-y-1 overflow-y-auto rounded-md border border-border p-1.5">
                        {products.map((product) => {
                          const checked = look.productIds.includes(product.id);
                          const thumb = productImageUrl(product);
                          return (
                            <label
                              key={product.id}
                              className={`flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 text-xs ${
                                checked ? "bg-primary/10 font-medium" : "hover:bg-muted/50"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleProductInLook(look, product.id)}
                              />
                              {thumb ? (
                                <img src={thumb} alt="" className="h-5 w-5 rounded object-cover" />
                              ) : null}
                              <span className="min-w-0 flex-1 truncate">{product.name}</span>
                              <span className="shrink-0 text-[10px] text-muted-foreground">
                                {product.price} {product.currency}
                              </span>
                            </label>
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
