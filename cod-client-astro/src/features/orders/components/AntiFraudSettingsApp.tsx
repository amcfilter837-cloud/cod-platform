import { useEffect, useState } from "react";
import { Shield, Trash2 } from "lucide-react";
import { canScope, RequireAuth, useIdentity } from "@/features/auth/components/RequireAuth";
import { DashboardPage } from "@/components/layout/page";
import { useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import {
  Alert,
  Button,
  Card,
  Input,
  PageHeader,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import {
  addOrderBlacklist,
  deleteOrderBlacklist,
  getAntifraudSettings,
  listOrderBlacklist,
  updateAntifraudSettings,
} from "@/features/orders/api";
import type { AntifraudSettings, OrderBlacklistEntry } from "@/features/orders/types";

function AntiFraudShieldContent() {
  const t = useT("orders");
  const auth = useT("auth");
  const identity = useIdentity();
  const [settings, setSettings] = useState<AntifraudSettings | null>(null);
  const [blacklist, setBlacklist] = useState<OrderBlacklistEntry[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [entryType, setEntryType] = useState<"phone_hash" | "device_hash" | "ip_hash">("phone_hash");
  const [rawValue, setRawValue] = useState("");
  const [reason, setReason] = useState("");

  async function load() {
    try {
      const [s, bl] = await Promise.all([getAntifraudSettings(), listOrderBlacklist()]);
      setSettings(s);
      setBlacklist(bl);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  useEffect(() => {
    if (canScope(identity, "orders:read")) {
      void load();
    }
  }, [identity?.role]);

  if (!canScope(identity, "orders:read")) {
    return (
      <DashboardPage>
        <Alert tone="critical">{auth("no_access")}</Alert>
      </DashboardPage>
    );
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const updated = await updateAntifraudSettings(settings);
      setSettings(updated);
      notify.success(t("antifraud.saved_toast"));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleAddBlacklist(e: React.FormEvent) {
    e.preventDefault();
    if (!rawValue.trim() || !reason.trim()) return;
    setSaving(true);
    try {
      await addOrderBlacklist({ entryType, rawValue: rawValue.trim(), reason: reason.trim() });
      setRawValue("");
      setReason("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardPage>
      <PageHeader title={t("antifraud.title")} subtitle={t("antifraud.subtitle")} />

      {error && (
        <Alert role="alert" tone="critical">
          <span>{error}</span>
        </Alert>
      )}

      {settings && (
        <Card title={t("antifraud.title")}>
          <form onSubmit={(e) => void handleSaveSettings(e)} className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">{t("antifraud.mode_label")}</label>
              <Select
                value={settings.antifraudMode}
                onChange={(e) =>
                  setSettings({ ...settings, antifraudMode: e.target.value as AntifraudSettings["antifraudMode"] })
                }
              >
                <option value="smart_risk">{t("antifraud.mode_smart_risk")}</option>
                <option value="strict_otp">{t("antifraud.mode_strict_otp")}</option>
                <option value="off">{t("antifraud.mode_off")}</option>
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">{t("antifraud.quarantine_threshold")}</label>
              <Input
                type="number"
                min={10}
                max={100}
                value={settings.quarantineThreshold}
                onChange={(e) => setSettings({ ...settings, quarantineThreshold: Number(e.target.value) })}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">{t("antifraud.otp_threshold")}</label>
              <Input
                type="number"
                min={10}
                max={100}
                value={settings.otpChallengeThreshold}
                onChange={(e) => setSettings({ ...settings, otpChallengeThreshold: Number(e.target.value) })}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">{t("antifraud.max_device_orders")}</label>
              <Input
                type="number"
                min={1}
                max={20}
                value={settings.maxOrdersPerHourPerDevice}
                onChange={(e) => setSettings({ ...settings, maxOrdersPerHourPerDevice: Number(e.target.value) })}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">{t("antifraud.auto_retour_count")}</label>
              <Input
                type="number"
                min={1}
                max={20}
                value={settings.autoBlacklistRetourCount}
                onChange={(e) => setSettings({ ...settings, autoBlacklistRetourCount: Number(e.target.value) })}
              />
            </div>

            <div className="flex items-center gap-2 pt-5">
              <input
                id="block-foreign-ips"
                type="checkbox"
                checked={settings.blockForeignIps}
                onChange={(e) => setSettings({ ...settings, blockForeignIps: e.target.checked })}
                className="size-4 rounded"
              />
              <label htmlFor="block-foreign-ips" className="text-sm font-medium">
                {t("antifraud.block_foreign_ips")}
              </label>
            </div>

            {canScope(identity, "orders:update") && (
              <div className="md:col-span-2 flex justify-end">
                <Button type="submit" disabled={saving}>
                  <Shield size={15} aria-hidden="true" />
                  {t("antifraud.save_btn")}
                </Button>
              </div>
            )}
          </form>
        </Card>
      )}

      <Card title={t("antifraud.blacklist_title")}>
        {canScope(identity, "orders:update") && (
          <form onSubmit={(e) => void handleAddBlacklist(e)} className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-4">
            <Select
              value={entryType}
              onChange={(e) => setEntryType(e.target.value as "phone_hash" | "device_hash" | "ip_hash")}
            >
              <option value="phone_hash">{t("antifraud.type_phone")}</option>
              <option value="device_hash">{t("antifraud.type_device")}</option>
              <option value="ip_hash">{t("antifraud.type_ip")}</option>
            </Select>
            <Input
              value={rawValue}
              onChange={(e) => setRawValue(e.target.value)}
              placeholder={t("antifraud.blacklist_value")}
              required
            />
            <Input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t("antifraud.blacklist_reason")}
              required
            />
            <Button type="submit" disabled={saving}>
              {t("antifraud.blacklist_add")}
            </Button>
          </form>
        )}

        {blacklist.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("antifraud.blacklist_empty")}</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("antifraud.blacklist_type")}</TableHead>
                <TableHead>{t("antifraud.blacklist_value")}</TableHead>
                <TableHead>{t("antifraud.blacklist_reason")}</TableHead>
                <TableHead>{t("antifraud.blacklist_remove")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {blacklist.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell>{entry.entryType}</TableCell>
                  <TableCell dir="ltr" className="font-mono text-xs">
                    {entry.maskedLabel}
                  </TableCell>
                  <TableCell>
                    {entry.reason}{" "}
                    <span className="ms-1 rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium">
                      {entry.autoAdded ? t("antifraud.blacklist_auto") : t("antifraud.blacklist_manual")}
                    </span>
                  </TableCell>
                  <TableCell>
                    {canScope(identity, "orders:update") && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label={t("antifraud.blacklist_remove")}
                        onClick={() => void deleteOrderBlacklist(entry.id).then(load)}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </DashboardPage>
  );
}

export default function AntiFraudSettingsApp() {
  return (
    <RequireAuth>
      <AntiFraudShieldContent />
    </RequireAuth>
  );
}
