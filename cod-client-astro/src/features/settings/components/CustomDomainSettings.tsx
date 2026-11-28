import { useEffect, useState, type SyntheticEvent } from "react";
import { Globe, RefreshCw, Save, ShieldCheck } from "lucide-react";
import { RequireAuth } from "@/features/auth/components/RequireAuth";
import { DashboardPage } from "@/components/layout/page";
import { Alert, Badge, Button, Card, Field, Input } from "@/components/ui";
import { useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import {
  checkStoreDomain,
  getStoreLegalSettings,
  saveStoreLegalSettings,
} from "@/features/settings/legal-api";

export function CustomDomainSettings() {
  const t = useT("settings");
  const [domain, setDomain] = useState("");
  const [status, setStatus] = useState("pending_dns");
  const [targetCname, setTargetCname] = useState("edge.wocart.dz");
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    getStoreLegalSettings()
      .then((res) => {
        if (!alive) return;
        setDomain(res.customDomain ?? "");
        setStatus(res.domainStatus ?? "pending_dns");
      })
      .catch(() => {
        if (alive) setError(t("domain.error_load"));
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
    setSaving(true);
    try {
      const saved = await saveStoreLegalSettings({ customDomain: domain.trim() || null });
      setDomain(saved.customDomain ?? "");
      setStatus(saved.domainStatus);
      notify.success(t("domain.saved"));
    } catch {
      notify.error(t("domain.error_save"));
    } finally {
      setSaving(false);
    }
  }

  async function handleCheck() {
    setChecking(true);
    try {
      const res = await checkStoreDomain(domain);
      setStatus(res.status);
      setTargetCname(res.targetCname);
      notify.success(res.sslActive ? t("domain.status_ssl") : t("domain.status_pending"));
    } catch {
      notify.error(t("domain.error_check"));
    } finally {
      setChecking(false);
    }
  }

  if (loading) return <div className="h-40 shimmer rounded-xl" />;
  if (error) {
    return (
      <Alert role="alert" tone="critical">
        {error}
      </Alert>
    );
  }

  const isSslActive = status === "ssl_active";

  return (
    <Card>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <Globe size={18} />
              <span>{t("domain.title")}</span>
            </h2>
            <p className="text-sm text-muted-foreground">{t("domain.subtitle")}</p>
          </div>
          <Badge tone={isSslActive ? "success" : "warning"}>
            {isSslActive ? t("domain.status_ssl") : t("domain.status_pending")}
          </Badge>
        </div>

        <form onSubmit={handleSave} className="flex flex-wrap items-end gap-3">
          <div className="min-w-64 flex-1">
            <Field label={t("domain.domain_label")}>
              <Input
                dir="ltr"
                value={domain}
                onChange={(e) => setDomain(e.currentTarget.value)}
                placeholder={t("domain.domain_placeholder")}
                disabled={saving}
              />
            </Field>
          </div>
          <Button type="submit" disabled={saving}>
            <Save size={16} />
            <span>{t("domain.save_btn")}</span>
          </Button>
          <Button type="button" variant="secondary" onClick={() => void handleCheck()} disabled={checking || !domain.trim()}>
            <RefreshCw size={16} className={checking ? "animate-spin" : undefined} />
            <span>{t("domain.check_btn")}</span>
          </Button>
        </form>

        <div className="rounded-lg border border-border bg-subtle p-4 space-y-2">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <ShieldCheck size={16} />
            <span>{t("domain.dns_instructions_title")}</span>
          </p>
          <div className="grid grid-cols-3 gap-2 font-mono text-xs" dir="ltr">
            <span className="font-bold">CNAME</span>
            <span>@ / www</span>
            <span>{targetCname}</span>
          </div>
        </div>
      </div>
    </Card>
  );
}

export default function CustomDomainPageApp() {
  return (
    <RequireAuth>
      <DashboardPage>
        <CustomDomainSettings />
      </DashboardPage>
    </RequireAuth>
  );
}
