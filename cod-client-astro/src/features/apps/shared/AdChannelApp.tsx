import { useEffect, useState } from "react";
import { CheckCircle2, Send, ShieldCheck } from "lucide-react";
import { Button, Card, Field, Input, Select, Switch } from "@/components/ui";
import { useT } from "@/i18n/react";
import { apiFetch } from "@/lib/api";
import type { AppBodyProps } from "@/features/apps/types";

interface AdChannelConfigView {
  id: string;
  channel: "tiktok" | "snapchat";
  pixelId: string;
  accessTokenMasked: string;
  testEventCode: string | null;
  triggerOn: "order_created" | "order_confirmed" | "order_delivered";
  enabled: boolean;
}

export function AdChannelApp({
  channel,
  canManage,
  onSaved,
}: AppBodyProps & { channel: "tiktok" | "snapchat" }) {
  const t = useT("apps");
  const [pixelId, setPixelId] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [tokenHint, setTokenHint] = useState("");
  const [testEventCode, setTestEventCode] = useState("");
  const [triggerOn, setTriggerOn] = useState<"order_created" | "order_confirmed" | "order_delivered">("order_created");
  const [enabled, setEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    apiFetch<{ success: boolean; data: AdChannelConfigView | null }>(`/api/apps/${channel}`)
      .then((res) => {
        if (res.data) {
          setPixelId(res.data.pixelId);
          setTokenHint(res.data.accessTokenMasked);
          setTestEventCode(res.data.testEventCode ?? "");
          setTriggerOn(res.data.triggerOn);
          setEnabled(res.data.enabled);
        }
      })
      .finally(() => setLoading(false));
  }, [channel]);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      setSaving(true);
      setFeedback(null);
      const res = await apiFetch<{ success: boolean; data: AdChannelConfigView | null }>(`/api/apps/${channel}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pixelId: pixelId.trim(),
          accessToken: accessToken.trim(),
          testEventCode: testEventCode.trim() || null,
          triggerOn,
          enabled,
        }),
      });
      if (res.data) setTokenHint(res.data.accessTokenMasked);
      setAccessToken("");
      setFeedback({ ok: true, text: t("ad_channel.saved") });
      onSaved();
    } catch (err) {
      setFeedback({ ok: false, text: err instanceof Error ? err.message : t("ad_channel.save_error") });
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    try {
      setTesting(true);
      setFeedback(null);
      await apiFetch(`/api/apps/${channel}/test`, { method: "POST" });
      setFeedback({ ok: true, text: t("ad_channel.test_ok") });
    } catch (err) {
      setFeedback({ ok: false, text: err instanceof Error ? err.message : t("ad_channel.test_failed") });
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <div className="h-32 shimmer rounded-lg" />
      </Card>
    );
  }

  return (
    <Card title={t(`names.${channel}`)} subtitle={t(`descriptions.${channel}`)}>
      <form onSubmit={handleSave} className="space-y-4">
        {feedback && (
          <div
            className={`flex items-center gap-2 rounded-lg border p-3 text-sm ${
              feedback.ok
                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                : "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-400"
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="flex items-center justify-between rounded-lg border border-border p-3">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <span>{t("ad_channel.enabled")}</span>
          </div>
          <Switch checked={enabled} onChange={setEnabled} disabled={!canManage || saving} />
        </div>

        <Field label={t("ad_channel.pixel_id")}>
          <Input
            value={pixelId}
            onChange={(e) => setPixelId(e.currentTarget.value)}
            required
            disabled={!canManage || saving}
            dir="ltr"
          />
        </Field>

        <Field label={t("ad_channel.access_token")} hint={tokenHint ? `${t("ad_channel.stored_token")}: ${tokenHint}` : undefined}>
          <Input
            type="password"
            value={accessToken}
            onChange={(e) => setAccessToken(e.currentTarget.value)}
            placeholder={tokenHint ? "••••••••" : ""}
            disabled={!canManage || saving}
            dir="ltr"
          />
        </Field>

        {channel === "tiktok" && (
          <Field label={t("ad_channel.test_event_code")}>
            <Input
              value={testEventCode}
              onChange={(e) => setTestEventCode(e.currentTarget.value)}
              disabled={!canManage || saving}
              dir="ltr"
            />
          </Field>
        )}

        <Field label={t("ad_channel.trigger_on")}>
          <Select
            value={triggerOn}
            onChange={(e) => setTriggerOn(e.target.value as typeof triggerOn)}
            disabled={!canManage || saving}
          >
            <option value="order_created">{t("ad_channel.trigger_order_created")}</option>
            <option value="order_confirmed">{t("ad_channel.trigger_order_confirmed")}</option>
            <option value="order_delivered">{t("ad_channel.trigger_order_delivered")}</option>
          </Select>
        </Field>

        {canManage && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={handleTest} disabled={testing || !pixelId}>
              <Send className="me-2 h-4 w-4" />
              {testing ? t("ad_channel.testing") : t("ad_channel.test_btn")}
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? t("ad_channel.saving") : t("ad_channel.save_btn")}
            </Button>
          </div>
        )}
      </form>
    </Card>
  );
}
