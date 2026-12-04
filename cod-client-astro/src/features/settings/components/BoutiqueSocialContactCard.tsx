import { useEffect, useState, type SyntheticEvent } from "react";
import { Save, Share2 } from "lucide-react";
import { Alert, Button, Card, Field, Input } from "@/components/ui";
import { useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import {
  getStoreLegalSettings,
  saveStoreLegalSettings,
  type StoreLegalSettings,
} from "@/features/settings/legal-api";

export function BoutiqueSocialContactCard() {
  const t = useT("settings");
  const [data, setData] = useState<StoreLegalSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    getStoreLegalSettings()
      .then((res) => {
        if (alive) setData(res);
      })
      .catch(() => {
        if (alive) setError(t("social_contact.error_load"));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  async function handleSave(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!data) return;
    setSaving(true);
    try {
       const saved = await saveStoreLegalSettings({
         whatsappNumber: data.whatsappNumber.trim() || undefined,
         supportPhone: data.supportPhone.trim() || undefined,
         facebookUrl: data.facebookUrl.trim() || undefined,
          instagramUrl: data.instagramUrl.trim() || undefined,
          tiktokUrl: data.tiktokUrl.trim() || undefined,
          snapchatUrl: data.snapchatUrl.trim() || undefined,
       });
      setData(saved);
      notify.success(t("social_contact.saved"));
    } catch {
      notify.error(t("social_contact.error_save"));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="h-44 shimmer rounded-xl" />;
  if (error || !data) {
    return (
      <Alert role="alert" tone="critical">
        {error ?? t("social_contact.error_load")}
      </Alert>
    );
  }

  return (
    <Card>
      <form onSubmit={handleSave} className="space-y-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Share2 size={18} aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-semibold">{t("social_contact.title")}</h2>
            <p className="text-sm text-muted-foreground">{t("social_contact.subtitle")}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label={t("social_contact.whatsapp_label")} hint={t("social_contact.whatsapp_hint")}>
            <div className="space-y-2">
              <Input dir="ltr" placeholder="213555123456" value={data.whatsappNumber} onChange={(e) => setData({ ...data, whatsappNumber: e.currentTarget.value })} disabled={saving} />
              {data.whatsappNumber.trim() && <a className="text-xs text-primary underline" href={`https://wa.me/${data.whatsappNumber.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">{t("social_contact.test_link")}</a>}
            </div>
          </Field>
          <Field label={t("social_contact.support_phone_label")} hint={t("social_contact.support_phone_hint")}>
            <Input
              dir="ltr"
              placeholder="0555123456"
              value={data.supportPhone}
              onChange={(e) => setData({ ...data, supportPhone: e.currentTarget.value })}
              disabled={saving}
            />
          </Field>
          <Field label={t("social_contact.instagram_label")}>
            <div className="space-y-2"><Input dir="ltr" type="url" placeholder="https://instagram.com/yourstore" value={data.instagramUrl} onChange={(e) => setData({ ...data, instagramUrl: e.currentTarget.value })} disabled={saving} />{data.instagramUrl.trim() && <a className="text-xs text-primary underline" href={data.instagramUrl} target="_blank" rel="noreferrer">{t("social_contact.test_link")}</a>}</div>
          </Field>
          <Field label={t("social_contact.facebook_label")}>
            <div className="space-y-2"><Input dir="ltr" type="url" placeholder="https://facebook.com/yourstore" value={data.facebookUrl} onChange={(e) => setData({ ...data, facebookUrl: e.currentTarget.value })} disabled={saving} />{data.facebookUrl.trim() && <a className="text-xs text-primary underline" href={data.facebookUrl} target="_blank" rel="noreferrer">{t("social_contact.test_link")}</a>}</div>
          </Field>
          <Field label={t("social_contact.tiktok_label")}>
            <div className="space-y-2"><Input dir="ltr" type="url" placeholder="https://tiktok.com/@yourstore" value={data.tiktokUrl} onChange={(e) => setData({ ...data, tiktokUrl: e.currentTarget.value })} disabled={saving} />{data.tiktokUrl.trim() && <a className="text-xs text-primary underline" href={data.tiktokUrl} target="_blank" rel="noreferrer">{t("social_contact.test_link")}</a>}</div>
          </Field>
          <Field label={t("social_contact.snapchat_label")}>
            <div className="space-y-2"><Input dir="ltr" type="url" placeholder="https://snapchat.com/add/yourstore" value={data.snapchatUrl} onChange={(e) => setData({ ...data, snapchatUrl: e.currentTarget.value })} disabled={saving} />{data.snapchatUrl.trim() && <a className="text-xs text-primary underline" href={data.snapchatUrl} target="_blank" rel="noreferrer">{t("social_contact.test_link")}</a>}</div>
          </Field>
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            <Save size={16} />
            <span>{saving ? t("store.saving") : t("social_contact.save_btn")}</span>
          </Button>
        </div>
      </form>
    </Card>
  );
}
