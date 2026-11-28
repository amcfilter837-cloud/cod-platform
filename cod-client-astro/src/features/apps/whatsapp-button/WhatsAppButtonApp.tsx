import { useEffect, useId, useRef, useState } from "react";
import {
  AlertCircle,
  Bot,
  CircleCheck,
  Image as ImageIcon,
  Loader2,
  MessageSquare,
  Phone,
  Send,
  ShoppingBag,
  Trash2,
  Upload,
} from "lucide-react";
import {
  Alert,
  Button,
  Card,
  Field,
  InfoTip,
  Input,
  Select,
  StickyFormActions,
  SwitchField,
  Tabs,
  Textarea,
  type TabItem,
} from "@/components/ui";
import { useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import { ACCEPTED_IMAGE_TYPES, uploadFailure } from "@/features/uploads/api";
import { useImageUpload } from "@/features/uploads/useImageUpload";
import {
  getWhatsAppAutomationApp,
  getWhatsAppButtonApp,
  saveWhatsAppAutomationApp,
  saveWhatsAppButtonApp,
  testWhatsAppMessageApp,
} from "@/features/apps/whatsapp-button/api";
import type { AppBodyProps } from "@/features/apps/types";
import { TranslationsCard } from "@/features/translations/components/TranslationsCard";
import { getPhonePreview, isDirty, toDraft, toPayload, validateDraft } from "@/features/apps/whatsapp-button/model";
import type {
  SaveBlocker,
  WhatsAppAutomationConfig,
  WhatsAppProvider,
  WhatsAppWidgetCapabilities,
  WhatsAppWidgetDraft,
  WhatsAppWidgetResponse,
  WhatsAppWidgetSurfaces,
} from "@/features/apps/whatsapp-button/types";

type TabKey = "widget" | "automation" | "recovery";

const PREVIEW_SAMPLES = {
  ar: {
    customer_name: "أحمد بن علي",
    order_number: "#1042",
    total_price: "4,800 دج",
    product_name: "حذاء رياضي مريح",
    wilaya: "الجزائر (Alger)",
    tracking_url: "https://yalidine.app/track/DZ-1042",
    recovery_link: "https://wocart.dz/checkout?session=sess_94f8a1",
    store_name: "متجر الوكارت",
  },
  fr: {
    customer_name: "Ahmed Benali",
    order_number: "#1042",
    total_price: "4 800 DZD",
    product_name: "Chaussures Sport Confort",
    wilaya: "Alger",
    tracking_url: "https://yalidine.app/track/DZ-1042",
    recovery_link: "https://wocart.dz/checkout?session=sess_94f8a1",
    store_name: "Boutique Wocart",
  },
  en: {
    customer_name: "Ahmed Benali",
    order_number: "#1042",
    total_price: "4,800 DZD",
    product_name: "Comfort Sport Shoes",
    wilaya: "Algiers",
    tracking_url: "https://yalidine.app/track/DZ-1042",
    recovery_link: "https://wocart.dz/checkout?session=sess_94f8a1",
    store_name: "Wocart Store",
  },
};

function renderPreview(template: string, lang: "ar" | "fr" | "en") {
  let res = template || "";
  const samples = PREVIEW_SAMPLES[lang];
  for (const [key, val] of Object.entries(samples)) {
    res = res.replaceAll(`{{${key}}}`, val);
  }
  return res;
}

/** The WhatsApp button & Automation App: floating button, automated notifications, and cart recovery. */
export default function WhatsAppButtonApp({ canManage, onSaved }: AppBodyProps) {
  const t = useT("whatsapp");
  const common = useT("common");

  const [activeTab, setActiveTab] = useState<TabKey>("widget");

  // Widget state
  const [saved, setSaved] = useState<Pick<WhatsAppWidgetResponse, "config" | "avatarUrl"> | null>(null);
  const [capabilities, setCapabilities] = useState<WhatsAppWidgetCapabilities | null>(null);
  const [draft, setDraft] = useState<WhatsAppWidgetDraft | null>(null);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [saving, setSaving] = useState(false);
  const [revision, setRevision] = useState(0);

  // Automation & Recovery state
  const [autoSaved, setAutoSaved] = useState<WhatsAppAutomationConfig | null>(null);
  const [autoDraft, setAutoDraft] = useState<WhatsAppAutomationConfig | null>(null);
  const [savingAuto, setSavingAuto] = useState(false);
  const [templateLang, setTemplateLang] = useState<"ar" | "fr" | "en">("ar");

  // Test send state
  const [testPhone, setTestPhone] = useState("");
  const [testType, setTestType] = useState<"order_created" | "shipment_dispatched" | "abandoned_recovery">("order_created");
  const [testSending, setTestSending] = useState(false);

  // Avatar upload
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { upload: uploadAvatar, progress: uploadProgress } = useImageUpload("products");

  async function load() {
    setLoadError(null);
    try {
      const [widgetRes, autoRes] = await Promise.all([
        getWhatsAppButtonApp(),
        getWhatsAppAutomationApp().catch(() => null),
      ]);
      setSaved({ config: widgetRes.config, avatarUrl: widgetRes.avatarUrl });
      setCapabilities(widgetRes.capabilities);
      setDraft(toDraft(widgetRes.config, widgetRes.avatarUrl));
      if (autoRes) {
        setAutoSaved(autoRes);
        setAutoDraft(autoRes);
      }
    } catch (cause) {
      setLoadError(cause);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  if (loadError) {
    return (
      <Alert role="alert" tone="critical">
        <div className="flex-1">
          <p className="font-semibold">{t("load_failed")}</p>
          <button
            type="button"
            onClick={() => void load()}
            className="mt-3 text-xs font-semibold underline underline-offset-4"
          >
            {common("retry")}
          </button>
        </div>
      </Alert>
    );
  }

  if (!draft || !saved || !capabilities) {
    return (
      <div role="status" aria-busy="true" className="flex min-h-60 items-center justify-center">
        <Loader2 size={24} className="animate-spin text-primary" />
      </div>
    );
  }

  const max = (key: keyof WhatsAppWidgetCapabilities["textFields"]) => capabilities.textFields[key].max;
  const blockers: SaveBlocker[] = validateDraft(draft, capabilities);
  const dirty = isDirty(draft, saved.config);
  const phonePreview = getPhonePreview(draft.phone);

  const autoDirty = Boolean(autoDraft && autoSaved && JSON.stringify(autoDraft) !== JSON.stringify(autoSaved));

  function patch(next: Partial<WhatsAppWidgetDraft>) {
    setDraft((current) => (current ? { ...current, ...next } : current));
  }

  function patchSurface(surfaceKey: keyof WhatsAppWidgetSurfaces, value: boolean) {
    setDraft((current) => {
      if (!current) return current;
      return {
        ...current,
        surfaces: {
          ...current.surfaces,
          [surfaceKey]: value,
        },
      };
    });
  }

  function insertToken(field: "prefillGeneral" | "prefillProduct" | "prefillThankYou", token: string) {
    setDraft((current) => {
      if (!current) return current;
      const currentVal = current[field];
      const nextVal = currentVal ? `${currentVal} {${token}}` : `{${token}}`;
      return {
        ...current,
        [field]: nextVal,
      };
    });
  }

  function patchAuto(next: Partial<WhatsAppAutomationConfig>) {
    setAutoDraft((current) => (current ? { ...current, ...next } : current));
  }

  function patchTemplate(
    type: "order_created" | "shipment_dispatched" | "abandoned_recovery",
    lang: "ar" | "fr" | "en",
    value: string,
  ) {
    setAutoDraft((current) => {
      if (!current) return current;
      return {
        ...current,
        templates: {
          ...current.templates,
          [type]: {
            ...current.templates[type],
            [lang]: value,
          },
        },
      };
    });
  }

  function insertVar(
    type: "order_created" | "shipment_dispatched" | "abandoned_recovery",
    varName: string,
  ) {
    if (!autoDraft) return;
    const currentVal = autoDraft.templates[type][templateLang] || "";
    const nextVal = currentVal ? `${currentVal} {{${varName}}}` : `{{${varName}}}`;
    patchTemplate(type, templateLang, nextVal);
  }

  async function handleAvatarFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const uploaded = await uploadAvatar(file);
      patch({ avatar: { key: uploaded.key, url: uploaded.url } });
    } catch (cause) {
      notify.error(common(`feedback.${uploadFailure(cause)}`));
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSaveWidget() {
    if (!draft || blockers.length > 0) return;
    setSaving(true);
    try {
      const { config, avatarUrl, capabilities: caps } = await saveWhatsAppButtonApp(toPayload(draft) as unknown as Record<string, unknown>);
      setSaved({ config, avatarUrl });
      setCapabilities(caps);
      setDraft(toDraft(config, avatarUrl));
      setRevision((current) => current + 1);
      notify.success(t("saved_toast"));
      onSaved();
    } catch (cause: any) {
      notify.error(cause?.message || t("save_failed"));
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveAutomation() {
    if (!autoDraft) return;
    setSavingAuto(true);
    try {
      const updated = await saveWhatsAppAutomationApp(autoDraft);
      setAutoSaved(updated);
      setAutoDraft(updated);
      notify.success(t("saved_toast"));
      onSaved();
    } catch (cause: any) {
      notify.error(cause?.message || t("save_failed"));
    } finally {
      setSavingAuto(false);
    }
  }

  function handleResetAutomation() {
    if (autoSaved) {
      setAutoDraft(JSON.parse(JSON.stringify(autoSaved)));
    }
  }

  async function handleSendTest() {
    if (!testPhone.trim()) {
      notify.error(t("phone_required"));
      return;
    }
    setTestSending(true);
    try {
      await testWhatsAppMessageApp({
        toPhone: testPhone,
        notificationType: testType,
        language: templateLang,
      });
      notify.success(t("test_sent_success"));
    } catch (cause: any) {
      notify.error(cause?.message || "Failed to send test message");
    } finally {
      setTestSending(false);
    }
  }

  const allSurfacesOff = Object.values(draft.surfaces).every((on) => !on);

  const surfaceKeys: Array<{ key: keyof WhatsAppWidgetSurfaces; label: string; hint: string }> = [
    { key: "home", label: t("surface_home"), hint: t("surface_home_hint") },
    { key: "catalog", label: t("surface_catalog"), hint: t("surface_catalog_hint") },
    { key: "product", label: t("surface_product"), hint: t("surface_product_hint") },
    { key: "pages", label: t("surface_pages"), hint: t("surface_pages_hint") },
    { key: "thankYou", label: t("surface_thank_you"), hint: t("surface_thank_you_hint") },
    { key: "checkout", label: t("surface_checkout"), hint: t("surface_checkout_hint") },
    { key: "landing", label: t("surface_landing"), hint: t("surface_landing_hint") },
  ];

  const tabItems: TabItem<TabKey>[] = [
    { key: "widget", label: t("tab_widget"), icon: MessageSquare },
    { key: "automation", label: t("tab_automation"), icon: Bot },
    { key: "recovery", label: t("tab_recovery"), icon: ShoppingBag },
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-2">
        <Tabs
          label="WhatsApp Sections"
          items={tabItems}
          value={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {activeTab === "widget" && (
        <div className="space-y-4">
          <Card title={t("connect_title")} help={t("connect_subtitle")}>
            <div className="space-y-4">
              <SwitchField
                label={t("enable_label")}
                help={t("enable_description")}
                checked={draft.enabled}
                onChange={(enabled) => patch({ enabled })}
                disabled={!canManage}
              />
              <Field
                label={t("phone_label")}
                help={t("phone_hint")}
                error={draft.phone && !phonePreview.isValid ? t("phone_invalid_reason") : undefined}
              >
                <div className="relative">
                  <Input
                    type="tel"
                    dir="ltr"
                    disabled={!canManage}
                    value={draft.phone}
                    onChange={(e) => patch({ phone: e.target.value })}
                    placeholder={t("phone_placeholder")}
                    className="font-mono"
                  />
                  <Phone size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                </div>
                {phonePreview.isValid && phonePreview.e164 && (
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-tone-success-text">
                    <CircleCheck size={13} className="shrink-0" aria-hidden="true" />
                    <span>{t("phone_valid", { number: phonePreview.e164 })}</span>
                  </p>
                )}
              </Field>
            </div>
          </Card>

          <Card title={t("identity_title")} help={t("identity_subtitle")}>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {draft.avatar ? (
                  <div className="size-12 shrink-0 overflow-hidden rounded-full border border-border bg-muted">
                    <img src={draft.avatar.url} alt="" className="size-full object-cover" />
                  </div>
                ) : (
                  <div className="grid size-12 shrink-0 place-items-center rounded-full border border-dashed border-border bg-muted text-muted-foreground">
                    <ImageIcon size={18} aria-hidden="true" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                    {t("avatar_label")}
                    <InfoTip>{t("avatar_hint")}</InfoTip>
                  </span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={ACCEPTED_IMAGE_TYPES.join(",")}
                    className="hidden"
                    onChange={(e) => void handleAvatarFileSelect(e)}
                  />
                  <div className="mt-1.5 flex items-center gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={!canManage || uploadProgress !== null}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {uploadProgress !== null ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
                      {t("avatar_upload")}
                    </Button>
                    {draft.avatar && (
                      <Button type="button" variant="ghost" size="sm" disabled={!canManage} onClick={() => patch({ avatar: null })}>
                        <Trash2 size={13} />
                        {t("avatar_remove")}
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <LimitField label={t("agent_name_label")} help={t("agent_name_help")} length={draft.agentName.length} max={max("agentName")}>
                  <Input
                    disabled={!canManage}
                    value={draft.agentName}
                    maxLength={max("agentName")}
                    onChange={(e) => patch({ agentName: e.target.value })}
                    placeholder={t("agent_name_placeholder")}
                  />
                </LimitField>
                <LimitField label={t("caption_label")} help={t("caption_help")} length={draft.caption.length} max={max("caption")}>
                  <Input
                    disabled={!canManage}
                    value={draft.caption}
                    maxLength={max("caption")}
                    onChange={(e) => patch({ caption: e.target.value })}
                    placeholder={t("caption_placeholder")}
                  />
                </LimitField>
              </div>
            </div>
          </Card>

          <Card title={t("message_title")} help={t("message_subtitle")}>
            <div className="space-y-4">
              <LimitField label={t("welcome_label")} help={t("welcome_hint")} length={draft.welcomeMessage.length} max={max("welcomeMessage")}>
                <Textarea
                  rows={2}
                  disabled={!canManage}
                  value={draft.welcomeMessage}
                  maxLength={max("welcomeMessage")}
                  onChange={(e) => patch({ welcomeMessage: e.target.value })}
                  placeholder={t("welcome_placeholder")}
                />
              </LimitField>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <LimitField label={t("launcher_label")} help={t("launcher_help")} length={draft.launcherLabel.length} max={max("launcherLabel")}>
                  <Input
                    disabled={!canManage}
                    value={draft.launcherLabel}
                    maxLength={max("launcherLabel")}
                    onChange={(e) => patch({ launcherLabel: e.target.value })}
                    placeholder={t("launcher_placeholder")}
                  />
                </LimitField>
                <LimitField label={t("cta_label")} help={t("cta_help")} length={draft.ctaLabel.length} max={max("ctaLabel")}>
                  <Input
                    disabled={!canManage}
                    value={draft.ctaLabel}
                    maxLength={max("ctaLabel")}
                    onChange={(e) => patch({ ctaLabel: e.target.value })}
                    placeholder={t("cta_placeholder")}
                  />
                </LimitField>
              </div>

              <LimitField label={t("prefill_general_label")} help={<TemplateHelp text={t("prefill_general_help")} />} length={draft.prefillGeneral.length} max={max("prefillGeneral")}>
                <Textarea
                  rows={2}
                  disabled={!canManage}
                  value={draft.prefillGeneral}
                  maxLength={max("prefillGeneral")}
                  onChange={(e) => patch({ prefillGeneral: e.target.value })}
                  placeholder={t("prefill_general_placeholder")}
                />
                <TokenChips tokens={capabilities.prefillTokens} label={t("tokens_hint")} disabled={!canManage} onInsert={(token) => insertToken("prefillGeneral", token)} />
              </LimitField>

              <LimitField label={t("prefill_product_label")} help={<TemplateHelp text={t("prefill_product_help")} />} length={draft.prefillProduct.length} max={max("prefillProduct")}>
                <Textarea
                  rows={2}
                  disabled={!canManage}
                  value={draft.prefillProduct}
                  maxLength={max("prefillProduct")}
                  onChange={(e) => patch({ prefillProduct: e.target.value })}
                  placeholder={t("prefill_product_placeholder")}
                />
                <TokenChips tokens={capabilities.prefillTokens} label={t("tokens_hint")} disabled={!canManage} onInsert={(token) => insertToken("prefillProduct", token)} />
              </LimitField>
            </div>
          </Card>

          <Card title={t("thank_you_page_title")} help={t("thank_you_page_subtitle")}>
            <div className="space-y-4">
              <LimitField label={t("thank_you_button_label")} length={draft.thankYouButtonLabel.length} max={max("thankYouButtonLabel")}>
                <Input
                  disabled={!canManage}
                  value={draft.thankYouButtonLabel}
                  maxLength={max("thankYouButtonLabel")}
                  onChange={(e) => patch({ thankYouButtonLabel: e.target.value })}
                  placeholder={t("thank_you_button_placeholder")}
                />
              </LimitField>
              <LimitField label={t("prefill_thank_you_label")} help={<TemplateHelp text={t("prefill_thank_you_help")} />} length={draft.prefillThankYou.length} max={max("prefillThankYou")}>
                <Textarea
                  rows={2}
                  disabled={!canManage}
                  value={draft.prefillThankYou}
                  maxLength={max("prefillThankYou")}
                  onChange={(e) => patch({ prefillThankYou: e.target.value })}
                  placeholder={t("prefill_thank_you_placeholder")}
                />
                <TokenChips tokens={capabilities.prefillTokens} label={t("tokens_hint")} disabled={!canManage} onInsert={(token) => insertToken("prefillThankYou", token)} />
              </LimitField>
            </div>
          </Card>

          <TranslationsCard key={revision} resource="whatsappWidget" id="me" canEdit={canManage} subtitle={t("translations_subtitle")} />

          <Card title={t("surfaces_title")} help={t("surfaces_subtitle")}>
            <div className="space-y-3">
              {allSurfacesOff && (
                <Alert tone="warning">
                  <p className="text-xs">{t("surfaces_all_off_warning")}</p>
                </Alert>
              )}
              <div className="divide-y divide-border">
                {surfaceKeys.map(({ key, label, hint }) => (
                  <div key={key} className="py-2.5 first:pt-0 last:pb-0">
                    <SwitchField label={label} help={hint} checked={draft.surfaces[key]} onChange={(on) => patchSurface(key, on)} disabled={!canManage} />
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card title={t("look_title")} help={t("look_subtitle")}>
            <div className="space-y-4">
              <ChoiceGroup
                label={t("accent_label")}
                value={draft.accent}
                disabled={!canManage}
                onChange={(accent) => patch({ accent })}
                options={[
                  { value: "whatsapp", label: t("accent_whatsapp"), swatch: "bg-[#25D366]" },
                  { value: "primary", label: t("accent_primary"), swatch: "bg-primary" },
                ]}
              />
              <ChoiceGroup
                label={t("position_label")}
                value={draft.position}
                disabled={!canManage}
                onChange={(position) => patch({ position })}
                options={[
                  { value: "right", label: t("position_right") },
                  { value: "left", label: t("position_left") },
                ]}
              />
              <SwitchField label={t("attention_label")} help={t("attention_hint")} checked={draft.attention} onChange={(attention) => patch({ attention })} disabled={!canManage} />
            </div>
          </Card>

          {canManage && (
            <StickyFormActions
              info={
                blockers.length > 0 ? (
                  <div className="flex items-start gap-2 text-xs text-destructive">
                    <AlertCircle size={14} className="mt-px shrink-0" />
                    <ul className="space-y-0.5">
                      {blockers.map((b) => (
                        <li key={b.field}>{t(b.message as any)}</li>
                      ))}
                    </ul>
                  </div>
                ) : dirty ? (
                  <span className="flex items-center gap-2 text-xs">
                    <span className="size-2 rounded-full bg-warning" />
                    <span className="font-semibold text-foreground">{t("status_unsaved")}</span>
                    <InfoTip>{t("cache_notice")}</InfoTip>
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CircleCheck size={13} className="text-tone-success-text" />
                    {t("status_saved")}
                    <InfoTip>{t("cache_notice")}</InfoTip>
                  </span>
                )
              }
            >
              {dirty && (
                <Button type="button" variant="secondary" onClick={() => setDraft(toDraft(saved.config, saved.avatarUrl))} disabled={saving}>
                  {t("reset")}
                </Button>
              )}
              <Button type="button" onClick={() => void handleSaveWidget()} disabled={saving || !dirty || blockers.length > 0}>
                {saving && <Loader2 size={14} className="animate-spin" />}
                {t("save")}
              </Button>
            </StickyFormActions>
          )}
        </div>
      )}

      {activeTab === "automation" && autoDraft && (
        <div className="space-y-4">
          <Card title={t("automation_title")} help={t("automation_subtitle")}>
            <div className="space-y-4">
              <Field label={t("provider_label")}>
                <Select
                  value={autoDraft.provider}
                  onChange={(e) => patchAuto({ provider: e.target.value as WhatsAppProvider })}
                  disabled={!canManage}
                >
                  <option value="meta">{t("provider_meta")}</option>
                  <option value="green_api">{t("provider_green")}</option>
                  <option value="evolution">{t("provider_evolution")}</option>
                </Select>
              </Field>

              {autoDraft.provider === "meta" && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label={t("phone_number_id_label")}>
                    <Input
                      value={autoDraft.phoneNumberId || ""}
                      onChange={(e) => patchAuto({ phoneNumberId: e.target.value })}
                      placeholder="e.g. 104829104829104"
                      disabled={!canManage}
                    />
                  </Field>
                  <Field
                    label={t("access_token_label")}
                    hint={autoDraft.accessTokenMasked ? `Saved: ${autoDraft.accessTokenMasked}` : undefined}
                  >
                    <Input
                      type="password"
                      value={autoDraft.accessToken || ""}
                      onChange={(e) => patchAuto({ accessToken: e.target.value })}
                      placeholder={autoDraft.accessTokenMasked ? t("access_token_placeholder") : "EAAG..."}
                      disabled={!canManage}
                    />
                  </Field>
                </div>
              )}

              {autoDraft.provider === "green_api" && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label={t("instance_id_label")}>
                    <Input
                      value={autoDraft.instanceId || ""}
                      onChange={(e) => patchAuto({ instanceId: e.target.value })}
                      placeholder="e.g. 1101823920"
                      disabled={!canManage}
                    />
                  </Field>
                  <Field
                    label={t("access_token_label")}
                    hint={autoDraft.accessTokenMasked ? `Saved: ${autoDraft.accessTokenMasked}` : undefined}
                  >
                    <Input
                      type="password"
                      value={autoDraft.accessToken || ""}
                      onChange={(e) => patchAuto({ accessToken: e.target.value })}
                      placeholder={autoDraft.accessTokenMasked ? t("access_token_placeholder") : "apiTokenInstance"}
                      disabled={!canManage}
                    />
                  </Field>
                </div>
              )}

              {autoDraft.provider === "evolution" && (
                <div className="space-y-4">
                  <Field label={t("api_endpoint_label")}>
                    <Input
                      value={autoDraft.apiEndpoint || ""}
                      onChange={(e) => patchAuto({ apiEndpoint: e.target.value })}
                      placeholder={t("api_endpoint_placeholder")}
                      disabled={!canManage}
                    />
                  </Field>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field label={t("instance_id_label")}>
                      <Input
                        value={autoDraft.instanceId || ""}
                        onChange={(e) => patchAuto({ instanceId: e.target.value })}
                        placeholder="e.g. my-store-instance"
                        disabled={!canManage}
                      />
                    </Field>
                    <Field
                      label={t("access_token_label")}
                      hint={autoDraft.accessTokenMasked ? `Saved: ${autoDraft.accessTokenMasked}` : undefined}
                    >
                      <Input
                        type="password"
                        value={autoDraft.accessToken || ""}
                        onChange={(e) => patchAuto({ accessToken: e.target.value })}
                        placeholder={autoDraft.accessTokenMasked ? t("access_token_placeholder") : "API Key"}
                        disabled={!canManage}
                      />
                    </Field>
                  </div>
                </div>
              )}
            </div>
          </Card>

          <Card title="Triggers & Notifications" help="Choose which events automatically send a message to shoppers.">
            <div className="space-y-4">
              <SwitchField
                label={t("order_created_toggle")}
                help={t("order_created_desc")}
                checked={autoDraft.orderCreatedEnabled}
                onChange={(enabled) => patchAuto({ orderCreatedEnabled: enabled })}
                disabled={!canManage}
              />
              <SwitchField
                label={t("shipment_dispatched_toggle")}
                help={t("shipment_dispatched_desc")}
                checked={autoDraft.shipmentDispatchedEnabled}
                onChange={(enabled) => patchAuto({ shipmentDispatchedEnabled: enabled })}
                disabled={!canManage}
              />
            </div>
          </Card>

          <Card title="Notification Templates & Live Preview">
            <div className="space-y-5">
              <div className="flex items-center gap-2 border-b border-border pb-3">
                {(["ar", "fr", "en"] as const).map((lang) => (
                  <Button
                    key={lang}
                    type="button"
                    variant={templateLang === lang ? "primary" : "ghost"}
                    size="sm"
                    onClick={() => setTemplateLang(lang)}
                  >
                    {t(`template_lang_${lang}`)}
                  </Button>
                ))}
              </div>

              {/* Order Created Template */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-foreground">{t("template_order_created")}</span>
                </div>
                <div>
                  <span className="text-xs font-medium text-muted-foreground">{t("available_vars")}</span>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {["customer_name", "order_number", "total_price", "product_name", "wilaya", "store_name"].map((varName) => (
                      <button
                        key={varName}
                        type="button"
                        disabled={!canManage}
                        onClick={() => insertVar("order_created", varName)}
                        className="inline-flex h-6 items-center rounded-md bg-muted px-1.5 font-mono text-xs text-foreground transition-colors hover:bg-foreground/10 disabled:opacity-50"
                      >
                        {`{{${varName}}}`}
                      </button>
                    ))}
                  </div>
                </div>
                <Textarea
                  rows={4}
                  dir={templateLang === "ar" ? "rtl" : "ltr"}
                  value={autoDraft.templates.order_created[templateLang] || ""}
                  onChange={(e) => patchTemplate("order_created", templateLang, e.target.value)}
                  disabled={!canManage}
                />
                <WhatsAppBubblePreview
                  dir={templateLang === "ar" ? "rtl" : "ltr"}
                  message={renderPreview(autoDraft.templates.order_created[templateLang] || "", templateLang)}
                />
              </div>

              {/* Shipment Dispatched Template */}
              <div className="space-y-3 pt-4 border-t border-border">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-foreground">{t("template_shipment_dispatched")}</span>
                </div>
                <div>
                  <span className="text-xs font-medium text-muted-foreground">{t("available_vars")}</span>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {["customer_name", "order_number", "tracking_url", "product_name", "wilaya", "store_name"].map((varName) => (
                      <button
                        key={varName}
                        type="button"
                        disabled={!canManage}
                        onClick={() => insertVar("shipment_dispatched", varName)}
                        className="inline-flex h-6 items-center rounded-md bg-muted px-1.5 font-mono text-xs text-foreground transition-colors hover:bg-foreground/10 disabled:opacity-50"
                      >
                        {`{{${varName}}}`}
                      </button>
                    ))}
                  </div>
                </div>
                <Textarea
                  rows={4}
                  dir={templateLang === "ar" ? "rtl" : "ltr"}
                  value={autoDraft.templates.shipment_dispatched[templateLang] || ""}
                  onChange={(e) => patchTemplate("shipment_dispatched", templateLang, e.target.value)}
                  disabled={!canManage}
                />
                <WhatsAppBubblePreview
                  dir={templateLang === "ar" ? "rtl" : "ltr"}
                  message={renderPreview(autoDraft.templates.shipment_dispatched[templateLang] || "", templateLang)}
                />
              </div>
            </div>
          </Card>

          <Card title={t("test_send_title")} help={t("test_send_desc")}>
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label={t("test_phone_label")}>
                  <Input
                    type="tel"
                    dir="ltr"
                    value={testPhone}
                    onChange={(e) => setTestPhone(e.target.value)}
                    placeholder={t("test_phone_placeholder")}
                    className="font-mono"
                  />
                </Field>
                <Field label={t("test_type_label")}>
                  <Select
                    value={testType}
                    onChange={(e) => setTestType(e.target.value as any)}
                  >
                    <option value="order_created">{t("order_created_toggle")}</option>
                    <option value="shipment_dispatched">{t("shipment_dispatched_toggle")}</option>
                    <option value="abandoned_recovery">{t("recovery_enable_label")}</option>
                  </Select>
                </Field>
              </div>
              <div>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => void handleSendTest()}
                  disabled={testSending || !testPhone.trim()}
                >
                  {testSending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                  {testSending ? t("test_sending") : t("test_send_button")}
                </Button>
              </div>
            </div>
          </Card>

          {canManage && (
            <StickyFormActions
              info={
                autoDirty ? (
                  <span className="flex items-center gap-2 text-xs">
                    <span className="size-2 rounded-full bg-warning" />
                    <span className="font-semibold text-foreground">{t("status_unsaved")}</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CircleCheck size={13} className="text-tone-success-text" />
                    {t("status_saved")}
                  </span>
                )
              }
            >
              {autoDirty && (
                <Button type="button" variant="secondary" onClick={handleResetAutomation} disabled={savingAuto}>
                  {t("reset")}
                </Button>
              )}
              <Button type="button" onClick={() => void handleSaveAutomation()} disabled={savingAuto || !autoDirty}>
                {savingAuto && <Loader2 size={14} className="animate-spin" />}
                {t("save")}
              </Button>
            </StickyFormActions>
          )}
        </div>
      )}

      {activeTab === "recovery" && autoDraft && (
        <div className="space-y-4">
          <Card title={t("recovery_title")} help={t("recovery_subtitle")}>
            <div className="space-y-4">
              <SwitchField
                label={t("recovery_enable_label")}
                help={t("recovery_enable_desc")}
                checked={autoDraft.abandonedRecoveryEnabled}
                onChange={(enabled) => patchAuto({ abandonedRecoveryEnabled: enabled })}
                disabled={!canManage}
              />
              <Alert tone="info">
                <p className="text-xs">{t("recovery_cron_info")}</p>
              </Alert>
            </div>
          </Card>

          <Card title={t("template_abandoned_recovery")}>
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-border pb-3">
                {(["ar", "fr", "en"] as const).map((lang) => (
                  <Button
                    key={lang}
                    type="button"
                    variant={templateLang === lang ? "primary" : "ghost"}
                    size="sm"
                    onClick={() => setTemplateLang(lang)}
                  >
                    {t(`template_lang_${lang}`)}
                  </Button>
                ))}
              </div>

              <div>
                <span className="text-xs font-medium text-muted-foreground">{t("available_vars")}</span>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {["customer_name", "product_name", "recovery_link", "total_price", "store_name"].map((varName) => (
                    <button
                      key={varName}
                      type="button"
                      disabled={!canManage}
                      onClick={() => insertVar("abandoned_recovery", varName)}
                      className="inline-flex h-6 items-center rounded-md bg-muted px-1.5 font-mono text-xs text-foreground transition-colors hover:bg-foreground/10 disabled:opacity-50"
                    >
                      {`{{${varName}}}`}
                    </button>
                  ))}
                </div>
              </div>

              <Field label={t("template_abandoned_recovery")}>
                <Textarea
                  rows={5}
                  dir={templateLang === "ar" ? "rtl" : "ltr"}
                  value={autoDraft.templates.abandoned_recovery[templateLang] || ""}
                  onChange={(e) => patchTemplate("abandoned_recovery", templateLang, e.target.value)}
                  disabled={!canManage}
                />
              </Field>

              <WhatsAppBubblePreview
                dir={templateLang === "ar" ? "rtl" : "ltr"}
                message={renderPreview(autoDraft.templates.abandoned_recovery[templateLang] || "", templateLang)}
              />
            </div>
          </Card>

          {canManage && (
            <StickyFormActions
              info={
                autoDirty ? (
                  <span className="flex items-center gap-2 text-xs">
                    <span className="size-2 rounded-full bg-warning" />
                    <span className="font-semibold text-foreground">{t("status_unsaved")}</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CircleCheck size={13} className="text-tone-success-text" />
                    {t("status_saved")}
                  </span>
                )
              }
            >
              {autoDirty && (
                <Button type="button" variant="secondary" onClick={handleResetAutomation} disabled={savingAuto}>
                  {t("reset")}
                </Button>
              )}
              <Button type="button" onClick={() => void handleSaveAutomation()} disabled={savingAuto || !autoDirty}>
                {savingAuto && <Loader2 size={14} className="animate-spin" />}
                {t("save")}
              </Button>
            </StickyFormActions>
          )}
        </div>
      )}
    </div>
  );
}

function WhatsAppBubblePreview({ message, dir = "rtl" }: { message: string; dir?: "rtl" | "ltr" }) {
  return (
    <div className="rounded-xl border border-border bg-[#EFEAE2] p-4 dark:bg-zinc-900">
      <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
        <span className="font-medium">WhatsApp Preview</span>
        <span>12:00</span>
      </div>
      <div className={`flex ${dir === "rtl" ? "justify-end" : "justify-start"}`}>
        <div
          dir={dir}
          className="relative max-w-[85%] whitespace-pre-line rounded-lg bg-white px-3.5 py-2.5 text-sm text-foreground shadow-sm dark:bg-zinc-800"
        >
          {message}
          <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-muted-foreground">
            <span>12:01</span>
            <span className="text-[#34B7F1]">✓✓</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A field whose counter only shows when the merchant nears the limit, so it does not crowd every label. */
function LimitField({
  label,
  help,
  length,
  max,
  children,
}: {
  label: string;
  help?: React.ReactNode;
  length: number;
  max: number;
  children: React.ReactNode;
}) {
  const near = length >= Math.floor(max * 0.8);
  return (
    <Field
      label={label}
      help={help}
      hint={near ? <span className={length >= max ? "font-medium text-destructive" : ""}>{length}/{max}</span> : undefined}
    >
      {children}
    </Field>
  );
}

function TemplateHelp({ text }: { text: string }) {
  const t = useT("whatsapp");
  return (
    <>
      <span className="block">{text}</span>
      <span className="mt-1.5 block">{t("tokens_help")}</span>
    </>
  );
}

function TokenChips({
  tokens,
  label,
  disabled,
  onInsert,
}: {
  tokens: string[] | undefined;
  label: string;
  disabled: boolean;
  onInsert: (token: string) => void;
}) {
  return (
    <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      {(tokens && tokens.length > 0 ? tokens : ["product", "url", "order", "store"]).map((token) => (
        <button
          key={token}
          type="button"
          disabled={disabled}
          onClick={() => onInsert(token)}
          className="inline-flex h-6 items-center rounded-md bg-muted px-1.5 font-mono text-xs text-foreground transition-colors hover:bg-foreground/10 disabled:opacity-50 pointer-coarse:h-8 pointer-coarse:px-2"
        >
          {`{${token}}`}
        </button>
      ))}
    </span>
  );
}

function ChoiceGroup<T extends string>({
  label,
  value,
  options,
  disabled,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; swatch?: string }[];
  disabled: boolean;
  onChange: (value: T) => void;
}) {
  const id = useId();
  return (
    <div role="radiogroup" aria-labelledby={id} className="space-y-1">
      <span id={id} className="block text-sm font-medium text-foreground select-none">
        {label}
      </span>
      <div className="grid grid-cols-2 gap-2">
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={disabled}
              onClick={() => onChange(option.value)}
              className={`flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-center text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 ${
                selected ? "bg-accent font-medium text-foreground ring-1 ring-foreground/40" : "text-muted-foreground shadow-card hover:text-foreground"
              }`}
            >
              {option.swatch && <span className={`size-3 shrink-0 rounded-full ${option.swatch}`} aria-hidden="true" />}
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
