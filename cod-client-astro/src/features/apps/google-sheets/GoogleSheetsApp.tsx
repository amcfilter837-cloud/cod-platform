import { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileSpreadsheet,
  Send,
  XCircle,
} from "lucide-react";
import { Button, Input, SwitchField } from "@/components/ui";
import { useLocale, useT } from "@/i18n/react";
import { relativeTime } from "@/lib/relative-time";
import type { AppBodyProps } from "@/features/apps/types";
import { FieldRow, SettingsSection } from "@/features/settings/components/SettingsSection";
import { getGoogleSheetsApp, saveGoogleSheetsApp, testGoogleSheetsSync } from "./api";
import type { GoogleSheetsTestResult } from "./types";

const APPS_SCRIPT_SNIPPET = `/**
 * Wocart COD E-Commerce - Google Sheets Automated Sync
 * Webhook handler for instant COD order and status synchronization.
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheetName = data.tabName || "Orders";
    let sheet = ss.getSheetByName(sheetName);

    // Auto-create tab and headers if not present
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      const headers = [
        "Order #", "Date", "Customer Name", "Phone",
        "Wilaya", "Commune", "Delivery Type", "Products",
        "Total (DZD)", "Status", "Tracking ID", "Notes"
      ];
      sheet.appendRow(headers);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#f3f4f6");
      sheet.setFrozenRows(1);
    }

    const rowValues = data.values || [
      data.row.orderNumber,
      data.row.date,
      data.row.customerName,
      data.row.phone,
      data.row.wilaya,
      data.row.commune,
      data.row.deliveryType,
      data.row.products,
      data.row.totalAmount,
      data.row.status,
      data.row.trackingId || "",
      data.row.notes || ""
    ];

    // Check if order already exists (search Column A: Order #)
    const orderNumber = data.row ? data.row.orderNumber : rowValues[0];
    const dataRange = sheet.getDataRange();
    const rows = dataRange.getValues();
    let existingRowIndex = -1;

    for (let i = 1; i < rows.length; i++) {
      if (rows[i][0] == orderNumber) {
        existingRowIndex = i + 1;
        break;
      }
    }

    if (existingRowIndex > 0) {
      sheet.getRange(existingRowIndex, 1, 1, rowValues.length).setValues([rowValues]);
    } else {
      sheet.appendRow(rowValues);
    }

    return ContentService.createTextOutput(JSON.stringify({ success: true, order: orderNumber }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;

/** The Google Sheets App: automated sync of Algerian COD orders to Google Spreadsheets. */
export default function GoogleSheetsApp({ canManage, onSaved }: AppBodyProps) {
  const t = useT("apps");
  const locale = useLocale();

  const [webhookUrl, setWebhookUrl] = useState("");
  const [tabName, setTabName] = useState("Orders");
  const [enabled, setEnabled] = useState(true);
  const [syncOnStatusChange, setSyncOnStatusChange] = useState(true);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [lastSaved, setLastSaved] = useState<string | null>(null);

  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<GoogleSheetsTestResult | null>(null);
  const [testError, setTestError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let alive = true;
    getGoogleSheetsApp().then((data) => {
      if (!alive || !data) return;
      if (data.webhookUrl) setWebhookUrl(data.webhookUrl);
      if (data.tabName) setTabName(data.tabName);
      setEnabled(data.enabled);
      setSyncOnStatusChange(data.syncOnStatusChange);
      setLastSyncedAt(data.lastSyncedAt);
      setLastSaved(data.updatedAt);
    });
    return () => {
      alive = false;
    };
  }, []);

  async function handleSave() {
    if (!webhookUrl.trim()) {
      throw new Error(`${t("google_sheets.webhook_url")} ${t("page.field_required")}`);
    }
    const result = await saveGoogleSheetsApp({
      webhookUrl: webhookUrl.trim(),
      tabName: tabName.trim() || "Orders",
      enabled,
      syncOnStatusChange,
    });
    setLastSaved(result.updatedAt);
    onSaved();
  }

  async function handleTest() {
    setTesting(true);
    setTestResult(null);
    setTestError(null);
    try {
      const res = await testGoogleSheetsSync({
        webhookUrl: webhookUrl.trim() || undefined,
        tabName: tabName.trim() || undefined,
      });
      setTestResult(res);
    } catch {
      setTestError(t("google_sheets.test_failed"));
    } finally {
      setTesting(false);
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(APPS_SCRIPT_SNIPPET);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-6">
      <SettingsSection
        savedAt={lastSaved}
        icon={FileSpreadsheet}
        title={t("google_sheets.title")}
        subtitle={t("google_sheets.subtitle")}
        onSave={handleSave}
        readOnly={!canManage}
      >
        <SwitchField
          label={t("google_sheets.enabled_label")}
          help={t("google_sheets.enabled_hint")}
          checked={enabled}
          onChange={setEnabled}
        />

        <FieldRow label={t("google_sheets.webhook_url")} help={t("google_sheets.webhook_url_hint")}>
          <Input
            type="url"
            dir="ltr"
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.currentTarget.value)}
            placeholder={t("google_sheets.webhook_url_placeholder")}
            className="font-mono text-xs"
          />
        </FieldRow>

        <FieldRow label={t("google_sheets.tab_name")} help={t("google_sheets.tab_name_hint")}>
          <Input
            type="text"
            value={tabName}
            onChange={(e) => setTabName(e.currentTarget.value)}
            placeholder={t("google_sheets.tab_name_placeholder")}
          />
        </FieldRow>

        <SwitchField
          label={t("google_sheets.sync_status")}
          help={t("google_sheets.sync_status_hint")}
          checked={syncOnStatusChange}
          onChange={setSyncOnStatusChange}
        />

        <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs text-muted-foreground flex items-center justify-between">
          <span>
            {lastSyncedAt
              ? t("google_sheets.last_synced", { time: relativeTime(lastSyncedAt, locale) })
              : t("google_sheets.never_synced")}
          </span>
          <a
            href="/events?consumerId=google-sheets"
            className="inline-flex items-center gap-1 font-medium text-foreground hover:underline"
          >
            {t("google_sheets.deliveries_link")}
            <ExternalLink size={12} />
          </a>
        </div>

        {/* Test Connection Box */}
        <div className="space-y-3 rounded-lg border border-border bg-card p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="text-sm font-medium text-foreground">{t("google_sheets.test_title")}</div>
              <p className="text-xs text-muted-foreground">{t("google_sheets.test_desc")}</p>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => void handleTest()}
              disabled={testing || !webhookUrl.trim()}
              className="shrink-0"
            >
              <Send size={14} className="me-1.5" />
              {testing ? t("google_sheets.testing") : t("google_sheets.test_button")}
            </Button>
          </div>

          {testResult && (
            <div className="flex items-center gap-2 rounded-lg border border-[var(--tone-success-border)] bg-[var(--tone-success-bg)] p-3 text-xs font-medium text-[var(--tone-success-text)]">
              <CheckCircle2 size={16} className="shrink-0" />
              <span>{t("google_sheets.test_success")}</span>
            </div>
          )}

          {testError && (
            <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs font-medium text-destructive">
              <XCircle size={16} className="shrink-0" />
              <span>{testError}</span>
            </div>
          )}
        </div>
      </SettingsSection>

      {/* Google Apps Script Walkthrough & Code Snippet Card */}
      <section className="rounded-xl bg-card shadow-card">
        <div className="flex items-start justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-foreground">{t("google_sheets.script_title")}</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">{t("google_sheets.script_desc")}</p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={handleCopy}>
            {copied ? <Check size={14} className="me-1.5 text-emerald-600" /> : <Copy size={14} className="me-1.5" />}
            {copied ? t("google_sheets.script_copied") : t("google_sheets.copy_script")}
          </Button>
        </div>

        <div className="space-y-4 px-5 py-5 text-xs text-muted-foreground">
          <ol className="list-decimal space-y-1.5 ps-4 text-foreground/90 font-medium">
            <li>{t("google_sheets.step1")}</li>
            <li>{t("google_sheets.step2")}</li>
            <li>{t("google_sheets.step3")}</li>
            <li>{t("google_sheets.step4")}</li>
            <li>{t("google_sheets.step5")}</li>
          </ol>

          <div className="relative">
            <pre
              dir="ltr"
              className="max-h-60 overflow-y-auto rounded-lg border border-border bg-muted/60 p-4 font-mono text-[11px] leading-relaxed text-foreground select-all"
            >
              <code>{APPS_SCRIPT_SNIPPET}</code>
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}
