import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { Button, Card, Field, Select } from "@/components/ui";
import { useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import {
  getBrandShowcaseSettings,
  updateBrandShowcaseSettings,
} from "@/features/landing-pages/api";

export function BrandShowcaseSettings() {
  const t = useT("settings");
  const [marqueeText, setMarqueeText] = useState("");
  const [cardMode, setCardMode] = useState<"instant_modal" | "open_landing_page">("instant_modal");
  const [cartAddBehavior, setCartAddBehavior] = useState<"open_drawer" | "toast_only">("open_drawer");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    void getBrandShowcaseSettings()
      .then((data) => {
        if (!active) return;
        setMarqueeText(data.marqueeItems.join("\n"));
        setCardMode(data.cardQuickOrderMode);
        setCartAddBehavior(data.cartAddBehavior === "toast_only" ? "toast_only" : "open_drawer");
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
      });
      notify.success(t("brand_showcase.saved"));
    } catch {
      notify.error(t("brand_showcase.error_save"));
    } finally {
      setSaving(false);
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

      <div className="flex justify-end">
        <Button type="button" size="sm" disabled={loading || saving} onClick={() => void handleSave()}>
          {t("brand_showcase.save_btn")}
        </Button>
      </div>
    </Card>
  );
}
