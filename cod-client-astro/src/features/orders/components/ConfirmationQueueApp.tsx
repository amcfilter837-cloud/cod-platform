import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Headset,
  MessageCircle,
  Package,
  Phone,
  PhoneCall,
  PhoneForwarded,
  PhoneMissed,
  PhoneOff,
  RefreshCw,
  Sparkles,
  XCircle,
} from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  PageHeader,
  Select,
  StatCard,
  StatGroup,
  Textarea,
} from "@/components/ui";
import { useLocale, useT } from "@/i18n/react";
import { RequireAuth } from "@/features/auth/components/RequireAuth";
import { formatMoney } from "@/features/orders/model";
import { listWilayas, listCommunes } from "@/features/geography/api";
import type { Commune, Wilaya } from "@/features/geography/types";
import {
  fetchNextQueueOrder,
  submitCallOutcome,
  releaseOrderLock,
  fetchConfirmationQueueStats,
} from "@/features/orders/confirm-queue/api";
import type {
  QueueOrder,
  CallOutcome,
  ConfirmationQueueStats,
} from "@/features/orders/confirm-queue/types";

function ConfirmationQueueContent() {
  const t = useT("orders");
  const locale = useLocale();

  const [order, setOrder] = useState<QueueOrder | null>(null);
  const [stats, setStats] = useState<ConfirmationQueueStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form edit states for customer/destination updates during call
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [wilayaId, setWilayaId] = useState<number | undefined>(undefined);
  const [communeId, setCommuneId] = useState<string | undefined>(undefined);
  const [address, setAddress] = useState("");
  const [deliveryType, setDeliveryType] = useState<"home" | "stop_desk">("home");
  const [callNotes, setCallNotes] = useState("");

  // Callback scheduling inline state
  const [showScheduleCallback, setShowScheduleCallback] = useState(false);
  const [callbackDateTime, setCallbackDateTime] = useState("");

  // Geography state
  const [wilayas, setWilayas] = useState<Wilaya[]>([]);
  const [communes, setCommunes] = useState<Commune[]>([]);

  // Load geography and stats on mount
  useEffect(() => {
    void listWilayas().then(setWilayas).catch(() => {});
    void loadStats();
    void loadNextOrder();
  }, []);

  // Update communes when wilaya changes
  useEffect(() => {
    if (wilayaId) {
      void listCommunes(wilayaId).then(setCommunes).catch(() => setCommunes([]));
    } else {
      setCommunes([]);
    }
  }, [wilayaId]);

  // Sync form state when active order changes
  useEffect(() => {
    if (order) {
      setCustomerName(order.customerName ?? "");
      setPhone(order.phone ?? "");
      setWilayaId(order.wilayaId ?? undefined);
      setCommuneId(order.communeId ?? undefined);
      setAddress(order.address ?? "");
      setDeliveryType((order.deliveryType as "home" | "stop_desk") ?? "home");
      setCallNotes(order.notes ?? "");
      setShowScheduleCallback(false);
      setCallbackDateTime("");
    }
  }, [order]);

  async function loadStats() {
    try {
      const s = await fetchConfirmationQueueStats();
      setStats(s);
    } catch {
      // stats are best-effort
    }
  }

  async function loadNextOrder() {
    setLoading(true);
    setError(null);
    try {
      const next = await fetchNextQueueOrder();
      setOrder(next);
      void loadStats();
    } catch (err: any) {
      setError(err?.message || "Failed to load next order");
    } finally {
      setLoading(false);
    }
  }

  async function handleOutcome(outcome: CallOutcome, customCallbackAt?: string) {
    if (!order) return;
    setSubmitting(true);
    setError(null);
    try {
      await submitCallOutcome(order.id, {
        outcome,
        nextCallbackAt: customCallbackAt || (outcome === "callback_scheduled" ? callbackDateTime : undefined),
        notes: callNotes,
        customerName,
        phone,
        wilayaId,
        communeId,
        address,
        deliveryType,
      });

      // Refresh KPIs and load next order automatically
      await loadStats();
      await loadNextOrder();
    } catch (err: any) {
      setError(err?.message || "Failed to submit outcome");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSkipAndRelease() {
    if (!order) return;
    setSubmitting(true);
    try {
      await releaseOrderLock(order.id);
      await loadNextOrder();
    } catch (err: any) {
      setError(err?.message || "Failed to release order");
    } finally {
      setSubmitting(false);
    }
  }

  // Pre-filled WhatsApp link
  const normalizedPhone = (phone || "").replace(/^0/, "213").replace(/[^0-9]/g, "");
  const waGreeting = encodeURIComponent(
    `السلام عليكم ${customerName || "أخي الكريم"}، بخصوص طلبكم رقم #${order?.orderNumber ?? ""} من متجرنا: هل تؤكدون لنا التوصيل إلى ${wilayas.find((w) => w.id === wilayaId)?.name || ""}؟ شكراً لكم.`,
  );
  const waUrl = `https://wa.me/${normalizedPhone}?text=${waGreeting}`;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <PageHeader
        title={t("confirm_queue.title")}
        subtitle={t("confirm_queue.subtitle")}
        media={
          <span className="grid size-12 place-items-center rounded-xl bg-primary/10 text-primary">
            <Headset size={24} aria-hidden="true" />
          </span>
        }
        actions={
          <Button
            variant="outline"
            size="sm"
            disabled={loading || submitting}
            onClick={() => void loadNextOrder()}
          >
            <RefreshCw
              size={16}
              className={`mr-2 rtl:ml-2 ${loading ? "animate-spin" : ""}`}
            />
            {t("confirm_queue.fetch_next")}
          </Button>
        }
      />

      {/* Top Agent Live KPI Stats Bar */}
      {stats && (
        <StatGroup columns={4}>
          <StatCard
            label={t("confirm_queue.kpi_calls_today")}
            value={stats.today.callsCount}
            icon={<Phone size={16} />}
            tone="neutral"
          />
          <StatCard
            label={t("confirm_queue.kpi_confirmed_today")}
            value={stats.today.confirmedCount}
            icon={<CheckCircle2 size={16} />}
            tone="success"
          />
          <StatCard
            label={t("confirm_queue.kpi_conversion")}
            value={`${stats.today.conversionRate}%`}
            icon={<Sparkles size={16} />}
            tone={stats.today.conversionRate >= 50 ? "success" : "neutral"}
          />
          <StatCard
            label={t("confirm_queue.kpi_earned_commission")}
            value={formatMoney(
              stats.today.earnedCommission,
              locale,
              t("confirm_queue.currency"),
            )}
            icon={<Coins size={16} />}
            tone="success"
          />
        </StatGroup>
      )}

      {error && (
        <Alert role="alert" tone="critical">
          {error}
        </Alert>
      )}

      {loading && (
        <div className="py-20 text-center space-y-3">
          <RefreshCw size={36} className="mx-auto animate-spin text-primary" />
          <p className="text-muted-foreground">{t("loading_more")}</p>
        </div>
      )}

      {!loading && !order && (
        <EmptyState
          icon={<CheckCircle2 size={32} />}
          title={t("confirm_queue.empty_title")}
          description={t("confirm_queue.empty_desc")}
          action={
            <Button
              variant="primary"
              onClick={() => void loadNextOrder()}
            >
              <RefreshCw size={16} className="mr-2 rtl:ml-2" />
              {t("confirm_queue.fetch_next")}
            </Button>
          }
        />
      )}

      {!loading && order && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content: Order, Customer & Basket (2 Cols) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Customer & Call Action Bar */}
            <Card className="p-6 space-y-5 shadow-sm border">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold">{order.orderNumber}</h2>
                    <span className="text-xs text-muted-foreground">
                      {order.createdAt?.slice(0, 10)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {order.customerName}
                  </p>
                </div>

                {/* Customer Trust Badge */}
                {order.customerTrust && (
                  <Badge
                    tone={
                      order.customerTrust.trustScore === "trusted"
                        ? "success"
                        : order.customerTrust.trustScore === "risky"
                        ? "critical"
                        : order.customerTrust.trustScore === "new"
                        ? "info"
                        : "neutral"
                    }
                  >
                    {order.customerTrust.trustScore === "trusted" && (
                      <CheckCircle2 size={13} className="mr-1 rtl:ml-1 inline" />
                    )}
                    {order.customerTrust.trustScore === "risky" && (
                      <AlertTriangle size={13} className="mr-1 rtl:ml-1 inline" />
                    )}
                    {order.customerTrust.trustScore === "new" && (
                      <Sparkles size={13} className="mr-1 rtl:ml-1 inline" />
                    )}
                    {order.customerTrust.summaryText}
                  </Badge>
                )}
              </div>

              {/* Direct Click-to-Call CTAs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={`tel:${phone}`}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 shadow-sm transition"
                >
                  <PhoneCall size={18} />
                  <span>
                    {t("confirm_queue.call_now")} ({phone})
                  </span>
                </a>

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-semibold border border-emerald-500/30 hover:bg-emerald-500/20 transition"
                >
                  <MessageCircle size={18} />
                  <span>{t("confirm_queue.whatsapp_chat")}</span>
                </a>
              </div>

              {/* Customer & Address Form */}
              <div className="space-y-4 pt-2">
                <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">
                  {t("confirm_queue.customer_details")}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label={t("table.customer")}>
                    <Input
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                    />
                  </Field>
                  <Field label={t("table.phone")}>
                    <Input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </Field>
                  <Field label="الولاية / Wilaya">
                    <Select
                      value={wilayaId ? String(wilayaId) : ""}
                      onChange={(e) => setWilayaId(Number(e.target.value))}
                    >
                      <option value="">اختر الولاية...</option>
                      {wilayas.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.id} - {locale === "ar" ? w.nameAr : w.name}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="البلدية / Commune">
                    <Select
                      value={communeId ?? ""}
                      onChange={(e) => setCommuneId(e.target.value)}
                      disabled={!wilayaId || communes.length === 0}
                    >
                      <option value="">اختر البلدية...</option>
                      {communes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {locale === "ar" ? c.nameAr : c.name}
                        </option>
                      ))}
                    </Select>
                  </Field>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="نوع التوصيل / Mode">
                    <Select
                      value={deliveryType}
                      onChange={(e) =>
                        setDeliveryType(e.target.value as "home" | "stop_desk")
                      }
                    >
                      <option value="home">توصيل للعنوان (Home Delivery)</option>
                      <option value="stop_desk">استلام من المكتب (Stop-Desk)</option>
                    </Select>
                  </Field>
                  <Field label="العنوان المفصل / Adresse">
                    <Input
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="حي، شارع، رقم المنزل..."
                    />
                  </Field>
                </div>

                <Field label="ملاحظات الاتصال والتوصيل / Notes">
                  <Textarea
                    rows={2}
                    value={callNotes}
                    onChange={(e) => setCallNotes(e.target.value)}
                    placeholder={t("confirm_queue.call_notes_placeholder")}
                  />
                </Field>
              </div>
            </Card>

            {/* Basket / Order Items Card */}
            <Card className="p-6 space-y-4 shadow-sm border">
              <div className="flex items-center justify-between border-b pb-3">
                <div className="flex items-center gap-2">
                  <Package size={18} className="text-primary" />
                  <h3 className="font-semibold">{t("confirm_queue.order_items")}</h3>
                </div>
                <div className="text-right rtl:text-left">
                  <span className="text-xs text-muted-foreground block">
                    {t("table.total")}
                  </span>
                  <span className="font-bold text-lg text-primary">
                    {formatMoney(
                      order.price + (order.deliveryFee ?? 0),
                      locale,
                      t("confirm_queue.currency"),
                    )}
                  </span>
                </div>
              </div>

              <div className="divide-y divide-border">
                {order.products?.map((item) => (
                  <div
                    key={item.id}
                    className="py-3 flex items-center justify-between text-sm"
                  >
                    <div>
                      <p className="font-medium">{item.productName}</p>
                      {item.variantLabel && (
                        <p className="text-xs text-muted-foreground">
                          {item.variantLabel}
                        </p>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {item.quantity} × {formatMoney(item.pricePerUnit, locale, t("confirm_queue.currency"))}
                      </span>
                    </div>
                    <span className="font-semibold">
                      {formatMoney(item.lineTotal, locale, t("confirm_queue.currency"))}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Right Decision Panel: Call Outcomes (1 Col) */}
          <div className="space-y-6">
            <Card className="p-6 space-y-4 shadow-sm border sticky top-6">
              <h3 className="font-bold text-base border-b pb-3 flex items-center gap-2">
                <PhoneCall size={18} className="text-primary" />
                {t("confirm_queue.call_actions")}
              </h3>

              {/* Big Primary Confirm Button */}
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleOutcome("confirmed")}
                className="w-full py-4 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base shadow-md flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                <CheckCircle2 size={20} />
                <span>{t("confirm_queue.outcome_confirmed")}</span>
              </button>

              <div className="pt-2 border-t space-y-2">
                {/* No Answer 1 */}
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleOutcome("no_answer_1")}
                  className="w-full py-2.5 px-3 rounded-lg border bg-background hover:bg-muted font-medium text-sm flex items-center justify-between transition"
                >
                  <span className="flex items-center gap-2">
                    <PhoneMissed size={16} className="text-amber-500" />
                    {t("confirm_queue.outcome_no_answer_1")}
                  </span>
                  <Badge tone="neutral">1</Badge>
                </button>

                {/* No Answer 2 */}
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleOutcome("no_answer_2")}
                  className="w-full py-2.5 px-3 rounded-lg border bg-background hover:bg-muted font-medium text-sm flex items-center justify-between transition"
                >
                  <span className="flex items-center gap-2">
                    <PhoneMissed size={16} className="text-orange-500" />
                    {t("confirm_queue.outcome_no_answer_2")}
                  </span>
                  <Badge tone="neutral">2</Badge>
                </button>

                {/* No Answer 3 */}
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleOutcome("no_answer_3")}
                  className="w-full py-2.5 px-3 rounded-lg border bg-background hover:bg-muted font-medium text-sm flex items-center justify-between transition text-rose-600 dark:text-rose-400"
                >
                  <span className="flex items-center gap-2">
                    <PhoneOff size={16} />
                    {t("confirm_queue.outcome_no_answer_3")}
                  </span>
                  <Badge tone="critical">3</Badge>
                </button>

                {/* Switched Off */}
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleOutcome("switched_off")}
                  className="w-full py-2.5 px-3 rounded-lg border bg-background hover:bg-muted font-medium text-sm flex items-center gap-2 transition"
                >
                  <PhoneOff size={16} className="text-muted-foreground" />
                  <span>{t("confirm_queue.outcome_switched_off")}</span>
                </button>

                {/* Callback Scheduled */}
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setShowScheduleCallback(!showScheduleCallback)}
                  className={`w-full py-2.5 px-3 rounded-lg border font-medium text-sm flex items-center justify-between transition ${
                    showScheduleCallback
                      ? "bg-primary/10 border-primary text-primary"
                      : "bg-background hover:bg-muted"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Calendar size={16} className="text-blue-500" />
                    {t("confirm_queue.outcome_callback_scheduled")}
                  </span>
                  <Clock size={15} className="text-muted-foreground" />
                </button>

                {/* Callback Scheduler Inline Dropdown */}
                {showScheduleCallback && (
                  <div className="p-3 bg-muted/40 rounded-lg space-y-3 border">
                    <label className="text-xs font-semibold text-muted-foreground block">
                      {t("confirm_queue.select_datetime")}
                    </label>
                    <Input
                      type="datetime-local"
                      value={callbackDateTime}
                      onChange={(e) => setCallbackDateTime(e.target.value)}
                    />
                    {/* Quick Preset Buttons */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          const d = new Date(Date.now() + 2 * 3600_000);
                          setCallbackDateTime(d.toISOString().slice(0, 16));
                        }}
                        className="py-1 px-2 border rounded bg-background hover:bg-muted"
                      >
                        +2 ساعات
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const d = new Date();
                          d.setDate(d.getDate() + 1);
                          d.setHours(10, 0, 0, 0);
                          setCallbackDateTime(d.toISOString().slice(0, 16));
                        }}
                        className="py-1 px-2 border rounded bg-background hover:bg-muted"
                      >
                        غداً 10:00 صباحاً
                      </button>
                    </div>

                    <Button
                      variant="primary"
                      size="sm"
                      className="w-full"
                      disabled={!callbackDateTime || submitting}
                      onClick={() => void handleOutcome("callback_scheduled")}
                    >
                      {t("confirm_queue.confirm_save")}
                    </Button>
                  </div>
                )}

                {/* Cancel Order */}
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleOutcome("cancelled")}
                  className="w-full py-2.5 px-3 rounded-lg border border-destructive/20 bg-destructive/5 hover:bg-destructive/10 text-destructive font-medium text-sm flex items-center gap-2 transition"
                >
                  <XCircle size={16} />
                  <span>{t("confirm_queue.outcome_cancelled")}</span>
                </button>
              </div>

              {/* Skip and release lock */}
              <div className="pt-3 border-t">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-muted-foreground hover:text-foreground"
                  disabled={submitting}
                  onClick={() => void handleSkipAndRelease()}
                >
                  <PhoneForwarded size={15} className="mr-2 rtl:ml-2" />
                  {t("confirm_queue.release_lock")}
                </Button>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

export function ConfirmationQueueApp() {
  return (
    <RequireAuth>
      <ConfirmationQueueContent />
    </RequireAuth>
  );
}
