import { useEffect, useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import { useT } from "@/i18n/react";
import { apiFetch } from "@/lib/api";
import { notify } from "@/lib/notify";
import { Alert, Button, Card, Input, Select } from "@/components/ui";

interface ArrivalSettings {
  storeId: string;
  whatsappArrivalEnabled: boolean;
  whatsappArrivalTrigger: "arrived_commune_desk" | "out_for_delivery" | "both";
  whatsappArrivalTemplate: string;
}

const VARIABLES = [
  "{الاسم}",
  "{المنتجات}",
  "{رقم_التتبع}",
  "{البلدية}",
  "{الولاية}",
  "{المبلغ}",
  "{شركة_التوصيل}",
  "{رابط_المكتب}",
];

export function WhatsappArrivalSettingsCard() {
  const t = useT("settings");
  const [settings, setSettings] = useState<ArrivalSettings | null>(null);
  const [confirmTemplate, setConfirmTemplate] = useState<string>("");
  const [testPhone, setTestPhone] = useState("");
  const [previewText, setPreviewText] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void apiFetch<{ success: boolean; data: ArrivalSettings }>("/api/orders/whatsapp-arrival/settings")
      .then((res) => setSettings(res.data))
      .catch(() => null);
    void apiFetch<{ success: boolean; data: { whatsappConfirmTemplate: string } }>("/api/orders/whatsapp-confirm/settings")
      .then((res) => setConfirmTemplate(res.data.whatsappConfirmTemplate))
      .catch(() => null);
  }, []);

  if (!settings) return null;

  function insertVar(v: string) {
    if (!settings) return;
    setSettings({
      ...settings,
      whatsappArrivalTemplate: `${settings.whatsappArrivalTemplate}${settings.whatsappArrivalTemplate.endsWith(" ") ? "" : " "}${v}`,
    });
  }

  async function save() {
    if (!settings) return;
    setBusy(true);
    try {
      const res = await apiFetch<{ success: boolean; data: ArrivalSettings }>(
        "/api/orders/whatsapp-arrival/settings",
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(settings),
        },
      );
      setSettings(res.data);
      await apiFetch("/api/orders/whatsapp-confirm/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ whatsappConfirmTemplate: confirmTemplate }),
      }).catch(() => {});
      notify.success(t("whatsapp_arrival.saved"));
    } catch {
      notify.error(t("whatsapp_arrival.error"));
    } finally {
      setBusy(false);
    }
  }

  async function sendTest() {
    if (!settings || !testPhone.trim()) return;
    setBusy(true);
    try {
      const res = await apiFetch<{ success: boolean; data: { preview: string } }>(
        "/api/orders/whatsapp-arrival/test",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phone: testPhone.trim(),
            template: settings.whatsappArrivalTemplate,
          }),
        },
      );
      setPreviewText(res.data.preview);
      notify.success(t("whatsapp_arrival.test_ready"));
    } catch {
      notify.error(t("whatsapp_arrival.error"));
    } finally {
      setBusy(false);
    }
  }

  const livePreview =
    previewText ??
    settings.whatsappArrivalTemplate
      .replaceAll("{الاسم}", "أمين بن علي")
      .replaceAll("{المنتجات}", "حذاء — اللون: أسود • المقاس: 43")
      .replaceAll("{رقم_التتبع}", "EC-9482710")
      .replaceAll("{البلدية}", "باب الزوار")
      .replaceAll("{الولاية}", "الجزائر")
      .replaceAll("{المبلغ}", "3,400 دج")
      .replaceAll("{شركة_التوصيل}", "Ecotrack")
      .replaceAll("{رابط_المكتب}", "https://maps.google.com/?q=Ecotrack+Bab+Ezzouar");

  return (
    <Card title={t("whatsapp_arrival.title")}>
      <div className="space-y-4">
        <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={settings.whatsappArrivalEnabled}
            onChange={(e) => setSettings({ ...settings, whatsappArrivalEnabled: e.target.checked })}
            className="size-4 rounded"
          />
          <span>{t("whatsapp_arrival.enable_label")}</span>
        </label>

        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            {t("whatsapp_arrival.trigger_label")}
          </label>
          <Select
            value={settings.whatsappArrivalTrigger}
            onChange={(e) =>
              setSettings({
                ...settings,
                whatsappArrivalTrigger: e.target.value as ArrivalSettings["whatsappArrivalTrigger"],
              })
            }
          >
            <option value="arrived_commune_desk">{t("whatsapp_arrival.trigger_desk")}</option>
            <option value="out_for_delivery">{t("whatsapp_arrival.trigger_ofd")}</option>
            <option value="both">{t("whatsapp_arrival.trigger_both")}</option>
          </Select>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {VARIABLES.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => insertVar(v)}
                  className="rounded-full border border-border bg-muted/40 px-2 py-0.5 text-[11px] font-mono hover:border-primary"
                >
                  {v}
                </button>
              ))}
            </div>
            <textarea
              rows={8}
              value={settings.whatsappArrivalTemplate}
              onChange={(e) => setSettings({ ...settings, whatsappArrivalTemplate: e.target.value })}
              className="w-full rounded-lg border border-input bg-card p-3 text-sm outline-none focus:border-ring"
            />
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
              <MessageCircle size={14} />
              <span>{t("whatsapp_arrival.preview_label")}</span>
            </div>
            <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-foreground">
              {livePreview}
            </pre>
          </div>
        </div>

        <div className="space-y-1.5 border-t border-border pt-3">
          <label className="block text-xs font-semibold text-foreground">
            {t("whatsapp_arrival.confirm_template_label")}
          </label>
          <textarea
            rows={3}
            value={confirmTemplate}
            onChange={(e) => setConfirmTemplate(e.target.value)}
            className="w-full rounded-lg border border-input bg-card p-3 text-sm outline-none focus:border-ring"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
          <Input
            value={testPhone}
            onChange={(e) => setTestPhone(e.target.value)}
            placeholder="0550123456"
            dir="ltr"
            className="max-w-48"
          />
          <Button type="button" variant="outline" size="sm" disabled={busy || !testPhone.trim()} onClick={() => void sendTest()}>
            <Send size={13} aria-hidden="true" />
            {t("whatsapp_arrival.test_btn")}
          </Button>
          <Button type="button" size="sm" disabled={busy} className="ms-auto" onClick={() => void save()}>
            {t("whatsapp_arrival.save_btn")}
          </Button>
        </div>
      </div>
    </Card>
  );
}
