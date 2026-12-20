import { useEffect, useState } from "react";
import { Loader2, Sparkles, Wand2 } from "lucide-react";
import { Button, Card, Field, Select } from "@/components/ui";
import { useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import { listAllProducts, updateProduct } from "@/features/products/api";
import { uploadImageFile } from "@/features/uploads/api";
import { processRemoteImageToCutout } from "@/lib/auto-cutout";
import {
  getBrandShowcaseSettings,
  updateBrandShowcaseSettings,
} from "@/features/landing-pages/api";

export function BrandShowcaseSettings() {
  const t = useT("settings");
  const [marqueeText, setMarqueeText] = useState("");
  const [cardMode, setCardMode] = useState<"instant_modal" | "open_landing_page">("instant_modal");
  const [cartAddBehavior, setCartAddBehavior] = useState<"open_drawer" | "toast_only">("open_drawer");
  const [showcaseStyle, setShowcaseStyle] = useState<
    "grid" | "clothing_rail" | "cinematic_aura" | "lookbook_hotspots" | "diagonal_staircase"
  >("grid");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [converting, setConverting] = useState(false);
  const [convertProgress, setConvertProgress] = useState<{ done: number; total: number } | null>(null);

  useEffect(() => {
    let active = true;
    void getBrandShowcaseSettings()
      .then((data) => {
        if (!active) return;
        setMarqueeText(data.marqueeItems.join("\n"));
        setCardMode(data.cardQuickOrderMode);
        setCartAddBehavior(data.cartAddBehavior === "toast_only" ? "toast_only" : "open_drawer");
        setShowcaseStyle(
          data.productShowcaseStyle === "clothing_rail" ||
            data.productShowcaseStyle === "cinematic_aura" ||
            data.productShowcaseStyle === "lookbook_hotspots" ||
            data.productShowcaseStyle === "diagonal_staircase"
            ? data.productShowcaseStyle
            : "grid",
        );
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSave() {
    if (saving) return;
    setSaving(true);
    try {
      const marqueeItems = marqueeText
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .slice(0, 12);
      await updateBrandShowcaseSettings({
        marqueeItems,
        cardQuickOrderMode: cardMode,
        cartAddBehavior,
        productShowcaseStyle: showcaseStyle,
      });
      notify.success(t("brand_showcase.saved"));
    } catch (err) {
      const msg = err instanceof Error && err.message ? err.message : t("brand_showcase.error_save");
      notify.error(msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleBulkCutoutConvert() {
    if (converting) return;
    setConverting(true);
    try {
      const products = await listAllProducts();
      const targets = products.filter(
        (p) => !p.cutoutImageUrl && p.images && p.images.length > 0 && p.images[0]?.url,
      );
      if (targets.length === 0) {
        notify.success(t("brand_showcase.bulk_cutout_none"));
        return;
      }
      setConvertProgress({ done: 0, total: targets.length });
      let convertedCount = 0;
      for (let i = 0; i < targets.length; i++) {
        const prod = targets[i];
        const primaryUrl = prod.images?.[0]?.url;
        if (primaryUrl) {
          try {
            const { auraColorHex, cutoutFile } = await processRemoteImageToCutout(primaryUrl, prod.handle || prod.id);
            if (cutoutFile) {
              const uploaded = await uploadImageFile(cutoutFile, "products");
              await updateProduct(prod.id, {
                cutoutImageUrl: uploaded.url,
                auraColorHex,
              });
              convertedCount += 1;
            }
          } catch {
            // Skip failed item and continue batch
          }
        }
        setConvertProgress({ done: i + 1, total: targets.length });
      }
      if (convertedCount > 0) {
        notify.success(t("brand_showcase.bulk_cutout_done", { count: convertedCount }));
      } else {
        notify.error(t("brand_showcase.bulk_cutout_error"));
      }
    } catch {
      notify.error(t("brand_showcase.bulk_cutout_error"));
    } finally {
      setConverting(false);
      setConvertProgress(null);
    }
  }

  return (
    <Card className="space-y-4 p-5">
      <div className="flex items-center gap-2">
        <Sparkles size={18} className="text-primary" />
        <div>
          <h3 className="text-sm font-bold text-foreground">
            {t("brand_showcase.title")}
          </h3>
          <p className="text-xs text-muted-foreground">
            {t("brand_showcase.subtitle")}
          </p>
        </div>
      </div>

      <Field label={t("brand_showcase.marquee_label")} help={t("brand_showcase.marquee_help")}>
        <textarea
          rows={4}
          value={marqueeText}
          onChange={(e) => setMarqueeText(e.currentTarget.value)}
          disabled={loading}
          placeholder={t("brand_showcase.marquee_placeholder")}
          className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20 disabled:opacity-50"
        />
      </Field>

      <Field label={t("brand_showcase.card_mode_label")}>
        <Select
          value={cardMode}
          onChange={(e) =>
            setCardMode(
              e.currentTarget.value === "open_landing_page"
                ? "open_landing_page"
                : "instant_modal",
            )
          }
          disabled={loading}
        >
          <option value="instant_modal">{t("brand_showcase.mode_instant_modal")}</option>
          <option value="open_landing_page">{t("brand_showcase.mode_open_landing_page")}</option>
        </Select>
      </Field>

      <Field label={t("brand_showcase.cart_add_label")}>
        <Select
          value={cartAddBehavior}
          onChange={(e) =>
            setCartAddBehavior(
              e.currentTarget.value === "toast_only" ? "toast_only" : "open_drawer",
            )
          }
          disabled={loading}
        >
          <option value="open_drawer">{t("brand_showcase.cart_add_open_drawer")}</option>
          <option value="toast_only">{t("brand_showcase.cart_add_toast_only")}</option>
        </Select>
      </Field>

      <Field label={t("brand_showcase.showcase_style_label")}>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {(["grid", "clothing_rail", "cinematic_aura", "lookbook_hotspots", "diagonal_staircase"] as const).map((styleKey) => {
            const active = showcaseStyle === styleKey;
            return (
              <button
                key={styleKey}
                type="button"
                disabled={loading}
                onClick={() => setShowcaseStyle(styleKey)}
                className={`flex flex-col items-start gap-1 rounded-xl border p-3 text-start transition-all ${
                  active
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border bg-card hover:border-primary/40"
                }`}
              >
                <span className="text-xs font-bold text-foreground">
                  {t(`brand_showcase.showcase_${styleKey}`)}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {t(`brand_showcase.showcase_${styleKey}_desc`)}
                </span>
              </button>
            );
          })}
        </div>
      </Field>

      <div className="rounded-xl border border-border/80 bg-muted/30 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-foreground">
              {t("brand_showcase.bulk_cutout_title")}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {t("brand_showcase.bulk_cutout_desc")}
            </p>
            {convertProgress && (
              <p className="text-[11px] font-semibold text-primary">
                {t("brand_showcase.bulk_cutout_progress", {
                  done: convertProgress.done,
                  total: convertProgress.total,
                })}
              </p>
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={loading || converting}
            onClick={() => void handleBulkCutoutConvert()}
          >
            {converting ? (
              <Loader2 size={14} className="me-1.5 animate-spin" />
            ) : (
              <Wand2 size={14} className="me-1.5" />
            )}
            {converting ? t("brand_showcase.bulk_cutout_running") : t("brand_showcase.bulk_cutout_btn")}
          </Button>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="button" size="sm" disabled={loading || saving} onClick={() => void handleSave()}>
          {t("brand_showcase.save_btn")}
        </Button>
      </div>
    </Card>
  );
}
