import { useEffect, useState } from "react";
import { Check, Copy, Megaphone } from "lucide-react";
import { Button, Dialog, Field, Input, Select } from "@/components/ui";
import { useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import { updateLandingPage } from "../api";
import type { LandingPage } from "../types";

export function LandingPageAdsModal({
  open,
  onClose,
  lp,
  onUpdated,
}: {
  open: boolean;
  onClose: () => void;
  lp: LandingPage;
  onUpdated: (next: LandingPage) => void;
}) {
  const t = useT("landing-pages");
  const common = useT("common");
  const [metaPixelId, setMetaPixelId] = useState(lp.metaPixelId ?? "");
  const [tiktokPixelId, setTiktokPixelId] = useState(lp.tiktokPixelId ?? "");
  const [navMode, setNavMode] = useState<"full_store" | "focused_funnel">(
    lp.navigationMode ?? "full_store",
  );
  const [showOnStoreHome, setShowOnStoreHome] = useState<boolean>(
    lp.showOnStoreHome ?? true,
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setMetaPixelId(lp.metaPixelId ?? "");
    setTiktokPixelId(lp.tiktokPixelId ?? "");
    setNavMode(lp.navigationMode ?? "full_store");
    setShowOnStoreHome(lp.showOnStoreHome ?? true);
  }, [open, lp]);

  const baseUrl = lp.publicUrl;
  const sep = baseUrl.includes("?") ? "&" : "?";
  const channels = [
    { key: "tiktok", label: t("ads.channel_tiktok"), url: `${baseUrl}${sep}utm_source=tiktok&utm_medium=paid` },
    { key: "facebook", label: t("ads.channel_facebook"), url: `${baseUrl}${sep}utm_source=facebook&utm_medium=paid` },
    { key: "instagram", label: t("ads.channel_instagram"), url: `${baseUrl}${sep}utm_source=instagram&utm_medium=paid` },
  ];

  async function copyUrl(key: string, url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      notify.error(t("error_generic"));
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      const res = await updateLandingPage(lp.id, {
        metaPixelId: metaPixelId.trim() || null,
        tiktokPixelId: tiktokPixelId.trim() || null,
        navigationMode: navMode,
        showOnStoreHome,
      });
      onUpdated(res.data);
      notify.success(t("ads.saved_success"));
      onClose();
    } catch {
      notify.error(t("error_generic"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onClose={onClose} title={t("ads.modal_title")}>
      <div className="space-y-4">
        <div className="space-y-2 rounded-xl border border-border bg-muted/30 p-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
            <Megaphone size={14} className="text-primary" />
            <span>{t("ads.utm_title")}</span>
          </div>
          <div className="space-y-2">
            {channels.map((ch) => (
              <div key={ch.key} className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-2.5 py-2">
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-foreground">{ch.label}</div>
                  <div className="truncate font-mono text-[11px] text-muted-foreground" dir="ltr">
                    {ch.url}
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => void copyUrl(ch.key, ch.url)}
                >
                  {copiedKey === ch.key ? <Check size={13} /> : <Copy size={13} />}
                </Button>
              </div>
            ))}
          </div>
        </div>

        <Field label={t("ads.meta_pixel_label")} hint={t("ads.pixel_hint")}>
          <Input
            value={metaPixelId}
            onChange={(e) => setMetaPixelId(e.currentTarget.value)}
            dir="ltr"
            placeholder="123456789012345"
          />
        </Field>

        <Field label={t("ads.tiktok_pixel_label")} hint={t("ads.pixel_hint")}>
          <Input
            value={tiktokPixelId}
            onChange={(e) => setTiktokPixelId(e.currentTarget.value)}
            dir="ltr"
            placeholder="CXXXXXXXXXXXXXXX"
          />
        </Field>

        <Field label={t("ads.nav_mode_label")}>
          <Select
            value={navMode}
            onChange={(e) => setNavMode(e.currentTarget.value as "full_store" | "focused_funnel")}
          >
            <option value="full_store">{t("ads.nav_full_store")}</option>
            <option value="focused_funnel">{t("ads.nav_focused")}</option>
          </Select>
        </Field>

        <label className="flex items-center gap-2 rounded-lg border border-border bg-muted/20 px-3 py-2 text-sm font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={showOnStoreHome}
            onChange={(e) => setShowOnStoreHome(e.currentTarget.checked)}
            className="size-4 rounded"
          />
          <span>{t("ads.show_on_store_home")}</span>
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            {common("cancel")}
          </Button>
          <Button type="button" size="sm" disabled={saving} onClick={() => void handleSave()}>
            {t("ads.save_btn")}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
