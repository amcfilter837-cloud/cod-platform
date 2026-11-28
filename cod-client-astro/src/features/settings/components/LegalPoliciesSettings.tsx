import { useEffect, useState, type SyntheticEvent } from "react";
import { Sparkles, Save } from "lucide-react";
import { Alert, Button, Card, Field, Input, Textarea } from "@/components/ui";
import { useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import {
  generateStoreLegalPolicies,
  getStoreLegalSettings,
  saveStoreLegalSettings,
  type StoreLegalSettings,
} from "@/features/settings/legal-api";

export function LegalPoliciesSettings() {
  const t = useT("settings");
  const [data, setData] = useState<StoreLegalSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    getStoreLegalSettings()
      .then((res) => {
        if (alive) setData(res);
      })
      .catch(() => {
        if (alive) setError(t("legal.error_load"));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  async function handleGenerate() {
    if (!data) return;
    setGenerating(true);
    try {
      const generated = await generateStoreLegalPolicies({
        contactPhone: data.contactPhone,
        contactEmail: data.contactEmail,
        businessAddress: data.businessAddress,
        returnWindowDays: data.returnWindowDays,
      });
      setData(generated);
      notify.success(t("legal.generated"));
    } catch {
      notify.error(t("legal.error_save"));
    } finally {
      setGenerating(false);
    }
  }

  async function handleSave(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!data) return;
    setSaving(true);
    try {
      const saved = await saveStoreLegalSettings({
        contactPhone: data.contactPhone,
        contactEmail: data.contactEmail,
        businessAddress: data.businessAddress,
        returnWindowDays: Number(data.returnWindowDays) || 7,
        privacyPolicy: data.privacyPolicy,
        returnExchangePolicy: data.returnExchangePolicy,
        termsOfService: data.termsOfService,
        aboutUs: data.aboutUs,
      });
      setData(saved);
      notify.success(t("legal.saved"));
    } catch {
      notify.error(t("legal.error_save"));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="h-48 shimmer rounded-xl" />;
  if (error || !data) {
    return (
      <Alert role="alert" tone="critical">
        {error ?? t("legal.error_load")}
      </Alert>
    );
  }

  return (
    <Card>
      <form onSubmit={handleSave} className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">{t("legal.title")}</h2>
            <p className="text-sm text-muted-foreground">{t("legal.subtitle")}</p>
          </div>
          <Button type="button" variant="secondary" onClick={() => void handleGenerate()} disabled={generating || saving}>
            <Sparkles size={16} />
            <span>{t("legal.generate_btn")}</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label={t("legal.contact_phone")}>
            <Input
              value={data.contactPhone}
              onChange={(e) => setData({ ...data, contactPhone: e.currentTarget.value })}
              disabled={saving}
            />
          </Field>
          <Field label={t("legal.contact_email")}>
            <Input
              type="email"
              value={data.contactEmail}
              onChange={(e) => setData({ ...data, contactEmail: e.currentTarget.value })}
              disabled={saving}
            />
          </Field>
          <Field label={t("legal.business_address")}>
            <Input
              value={data.businessAddress}
              onChange={(e) => setData({ ...data, businessAddress: e.currentTarget.value })}
              disabled={saving}
            />
          </Field>
          <Field label={t("legal.return_window_days")}>
            <Input
              type="number"
              min={1}
              max={30}
              value={String(data.returnWindowDays)}
              onChange={(e) => setData({ ...data, returnWindowDays: Number(e.currentTarget.value) || 7 })}
              disabled={saving}
            />
          </Field>
        </div>

        <Field label={t("legal.privacy_policy")}>
          <Textarea
            rows={5}
            value={data.privacyPolicy}
            onChange={(e) => setData({ ...data, privacyPolicy: e.currentTarget.value })}
            disabled={saving}
          />
        </Field>

        <Field label={t("legal.return_exchange_policy")}>
          <Textarea
            rows={5}
            value={data.returnExchangePolicy}
            onChange={(e) => setData({ ...data, returnExchangePolicy: e.currentTarget.value })}
            disabled={saving}
          />
        </Field>

        <Field label={t("legal.terms_of_service")}>
          <Textarea
            rows={5}
            value={data.termsOfService}
            onChange={(e) => setData({ ...data, termsOfService: e.currentTarget.value })}
            disabled={saving}
          />
        </Field>

        <Field label={t("legal.about_us")}>
          <Textarea
            rows={4}
            value={data.aboutUs}
            onChange={(e) => setData({ ...data, aboutUs: e.currentTarget.value })}
            disabled={saving}
          />
        </Field>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            <Save size={16} />
            <span>{t("legal.save_btn")}</span>
          </Button>
        </div>
      </form>
    </Card>
  );
}
