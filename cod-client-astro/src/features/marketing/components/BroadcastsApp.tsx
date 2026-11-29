import { useCallback, useEffect, useState } from "react";
import { Megaphone, RefreshCw, Send, Users } from "lucide-react";
import { Badge, Button, Card, Field, Input, Select, Switch } from "@/components/ui";
import { RequireAuth } from "@/features/auth/components/RequireAuth";
import { useT } from "@/i18n/react";
import {
  createBroadcast,
  listBroadcasts,
  previewBroadcastAudience,
  type BroadcastChannel,
  type BroadcastSegment,
  type BroadcastStatus,
  type MarketingBroadcastRow,
} from "../broadcasts-api";

function statusTone(status: BroadcastStatus): "neutral" | "info" | "success" | "critical" {
  switch (status) {
    case "draft":
      return "neutral";
    case "sending":
      return "info";
    case "completed":
      return "success";
    case "failed":
      return "critical";
  }
}

function BroadcastsContent() {
  const t = useT("marketing");
  const [name, setName] = useState("");
  const [segment, setSegment] = useState<BroadcastSegment>("delivered_buyers");
  const [wilayaId, setWilayaId] = useState("16");
  const [channel, setChannel] = useState<BroadcastChannel>("whatsapp");
  const [attachCoupon, setAttachCoupon] = useState(true);
  const [discountPercent, setDiscountPercent] = useState("10");
  const [messageTemplate, setMessageTemplate] = useState(() => t("broadcasts.default_template"));
  const [audienceCount, setAudienceCount] = useState<number>(0);
  const [rows, setRows] = useState<MarketingBroadcastRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    try {
      setLoading(true);
      const res = await listBroadcasts();
      setRows(res.data ?? []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t("broadcasts.error_generic"));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    const wId = segment === "wilaya" ? Number(wilayaId) || undefined : undefined;
    previewBroadcastAudience(segment, wId)
      .then((res) => setAudienceCount(res.data?.count ?? 0))
      .catch(() => setAudienceCount(0));
  }, [segment, wilayaId]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !messageTemplate.trim()) return;
    try {
      setSending(true);
      setErrorMsg(null);
      await createBroadcast({
        name: name.trim(),
        segment,
        wilayaId: segment === "wilaya" ? Number(wilayaId) || null : null,
        channel,
        messageTemplate: messageTemplate.trim(),
        attachCoupon,
        discountPercent: attachCoupon ? Number(discountPercent) || 10 : undefined,
      });
      setName("");
      await loadHistory();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t("broadcasts.error_generic"));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{t("broadcasts.title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("broadcasts.subtitle")}</p>
        </div>
        <Button variant="secondary" onClick={loadHistory} disabled={loading}>
          <RefreshCw className={`me-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          {t("broadcasts.history_title")}
        </Button>
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-sm text-rose-600 dark:text-rose-400">
          {errorMsg}
        </div>
      )}

      <Card title={t("broadcasts.create_title")}>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label={t("broadcasts.name_label")}>
              <Input
                value={name}
                onChange={(e) => setName(e.currentTarget.value)}
                placeholder={t("broadcasts.name_placeholder")}
                required
                disabled={sending}
              />
            </Field>

            <Field label={t("broadcasts.channel_label")}>
              <Select
                value={channel}
                onChange={(e) => setChannel(e.target.value as BroadcastChannel)}
                disabled={sending}
              >
                <option value="whatsapp">{t("broadcasts.channel_whatsapp")}</option>
                <option value="sms">{t("broadcasts.channel_sms")}</option>
              </Select>
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Field label={t("broadcasts.segment_label")}>
              <Select
                value={segment}
                onChange={(e) => setSegment(e.target.value as BroadcastSegment)}
                disabled={sending}
              >
                <option value="delivered_buyers">{t("broadcasts.segment_delivered_buyers")}</option>
                <option value="repeat_vips">{t("broadcasts.segment_repeat_vips")}</option>
                <option value="wilaya">{t("broadcasts.segment_wilaya")}</option>
                <option value="abandoned_unrecovered">{t("broadcasts.segment_abandoned_unrecovered")}</option>
              </Select>
            </Field>

            {segment === "wilaya" && (
              <Field label={t("broadcasts.wilaya_label")}>
                <Input
                  type="number"
                  min={1}
                  max={58}
                  value={wilayaId}
                  onChange={(e) => setWilayaId(e.currentTarget.value)}
                  disabled={sending}
                />
              </Field>
            )}

            <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 px-4 py-3">
              <Users className="h-5 w-5 text-primary" />
              <div>
                <div className="text-xs text-muted-foreground">{t("broadcasts.audience_count_label")}</div>
                <div className="text-lg font-bold text-foreground">
                  {audienceCount} <span className="text-xs font-normal text-muted-foreground">{t("broadcasts.audience_unit")}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <span className="text-sm font-medium text-foreground">{t("broadcasts.attach_coupon")}</span>
              <Switch checked={attachCoupon} onChange={setAttachCoupon} disabled={sending} />
            </div>

            {attachCoupon && (
              <Field label={t("broadcasts.discount_percent")}>
                <Input
                  type="number"
                  min={1}
                  max={90}
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(e.currentTarget.value)}
                  disabled={sending}
                />
              </Field>
            )}
          </div>

          <Field label={t("broadcasts.template_label")} hint={t("broadcasts.template_hint")}>
            <textarea
              rows={3}
              value={messageTemplate}
              onChange={(e) => setMessageTemplate(e.currentTarget.value)}
              disabled={sending}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              required
            />
          </Field>

          <div className="flex justify-end">
            <Button type="submit" disabled={sending}>
              <Send className="me-2 h-4 w-4" />
              {sending ? t("broadcasts.sending") : t("broadcasts.send_btn")}
            </Button>
          </div>
        </form>
      </Card>

      <Card title={t("broadcasts.history_title")} flush>
        {rows.length === 0 ? (
          <div className="py-10 text-center text-sm text-muted-foreground">{t("broadcasts.empty")}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs font-medium text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-start">{t("broadcasts.col_campaign")}</th>
                  <th className="px-4 py-3 text-start">{t("broadcasts.col_segment")}</th>
                  <th className="px-4 py-3 text-start">{t("broadcasts.col_channel")}</th>
                  <th className="px-4 py-3 text-start">{t("broadcasts.col_coupon")}</th>
                  <th className="px-4 py-3 text-start">{t("broadcasts.col_stats")}</th>
                  <th className="px-4 py-3 text-start">{t("broadcasts.col_status")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((row) => (
                  <tr key={row.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium text-foreground">
                      <div className="flex items-center gap-2">
                        <Megaphone className="h-4 w-4 text-primary" />
                        <span>{row.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {t(`broadcasts.segment_${row.segment}`)}
                    </td>
                    <td className="px-4 py-3 text-xs uppercase">{row.channel}</td>
                    <td className="px-4 py-3">
                      {row.couponCode ? (
                        <code className="rounded bg-muted px-2 py-0.5 font-mono text-xs font-semibold">
                          {row.couponCode} (-{row.discountPercent}%)
                        </code>
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium">
                      {row.sentCount} / {row.totalRecipients}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={statusTone(row.status)}>{t(`broadcasts.status_${row.status}`)}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

export default function BroadcastsApp() {
  return (
    <RequireAuth>
      <BroadcastsContent />
    </RequireAuth>
  );
}
