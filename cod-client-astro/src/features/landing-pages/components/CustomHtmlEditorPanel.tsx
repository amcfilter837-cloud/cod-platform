import { useEffect, useMemo, useState } from "react";
import { Code2, Monitor, Palette, Pencil, Smartphone } from "lucide-react";
import { Field, Input, Select } from "@/components/ui";
import { useT } from "@/i18n/react";
import {
  ARABIC_FONTS,
  type ArabicFontFamily,
  type CustomHtmlEditableSlot,
  type CustomHtmlTemplatePayload,
  type LandingBuilderDocument,
} from "../../../../../cod-shared/landing-pages/builder";

function applySlotsToHtml(
  html: string,
  slots: CustomHtmlEditableSlot[],
  orderPlaceholderHtml: string,
): string {
  let out = html;
  for (const slot of slots) {
    const escapedId = slot.id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (slot.type === "image") {
      const imgRe = new RegExp(
        `(<img\\b[^>]*\\bsrc=["'])([^"']*)(["'][^>]*data-lp-slot=["']${escapedId}["'][^>]*>)`,
        "gi",
      );
      out = out.replace(imgRe, `$1${slot.value}$3`);
    } else {
      const elRe = new RegExp(
        `(<([a-z0-9]+)\\b[^>]*data-lp-slot=["']${escapedId}["'][^>]*>)([\\s\\S]*?)(</\\2>)`,
        "gi",
      );
      out = out.replace(elRe, `$1${slot.value}$4`);
    }
  }
  return out.replace(/\{\{COD_ORDER_FORM\}\}/g, orderPlaceholderHtml);
}

export function CustomHtmlEditorPanel({
  value,
  onChange,
  productName,
  productPrice,
}: {
  value: LandingBuilderDocument;
  onChange: (next: LandingBuilderDocument) => void;
  productName: string;
  productPrice: number;
}) {
  const t = useT("landing-pages");
  const payload: CustomHtmlTemplatePayload = value.customHtml ?? {
    html: "",
    css: "",
    editableSlots: [],
    overrides: {},
  };

  const [viewport, setViewport] = useState<"mobile" | "desktop">("mobile");
  const [tab, setTab] = useState<"slots" | "design" | "code">("slots");
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(
    payload.editableSlots[0]?.id ?? null,
  );

  useEffect(() => {
    const onMsg = (event: MessageEvent) => {
      if (event.data && event.data.type === "lp-slot-click" && typeof event.data.slotId === "string") {
        setSelectedSlotId(event.data.slotId);
        setTab("slots");
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, []);

  const updatePayload = (patch: Partial<CustomHtmlTemplatePayload>) => {
    onChange({
      ...value,
      mode: "custom_html",
      customHtml: { ...payload, ...patch },
    });
  };

  const updateSlot = (slotId: string, patch: Partial<CustomHtmlEditableSlot>) => {
    updatePayload({
      editableSlots: payload.editableSlots.map((s) =>
        s.id === slotId ? { ...s, ...patch } : s,
      ),
    });
  };

  const overrides = payload.overrides ?? {};

  const srcDoc = useMemo(() => {
    const orderMock = `
      <div style="margin:24px auto;max-width:440px;padding:20px;border-radius:16px;border:2px dashed #16a34a;background:#f0fdf4;text-align:center;font-family:sans-serif;">
        <div style="font-weight:800;font-size:15px;color:#166534;">${productName} — ${productPrice} DZD</div>
        <div style="margin-top:6px;font-size:12px;color:#15803d;">COD Order Form (Wilaya + Commune + Offers + Pixels)</div>
      </div>
    `;
    const renderedHtml = applySlotsToHtml(payload.html, payload.editableSlots, orderMock);
    const font = overrides.fontFamilyAr ?? "IBM Plex Sans Arabic";
    const primary = overrides.primaryButton ?? "";
    const bg = overrides.background ?? "";
    const text = overrides.textPrimary ?? "";

    return `<!doctype html>
<html dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <style>
    :root {
      --lp-font: "${font}", sans-serif;
      ${primary ? `--lp-primary: ${primary};` : ""}
      ${bg ? `--lp-bg: ${bg};` : ""}
      ${text ? `--lp-text: ${text};` : ""}
    }
    body {
      margin: 0;
      font-family: var(--lp-font);
      ${bg ? `background-color: ${bg} !important;` : ""}
      ${text ? `color: ${text} !important;` : ""}
    }
    [data-lp-slot] { cursor: pointer; transition: outline 0.12s ease; }
    [data-lp-slot]:hover { outline: 2px dashed #3b82f6; outline-offset: 2px; }
    ${payload.css}
  </style>
</head>
<body>
  ${renderedHtml}
  <script>
    document.addEventListener('click', function(e) {
      var el = e.target && e.target.closest ? e.target.closest('[data-lp-slot]') : null;
      if (el) {
        e.preventDefault();
        window.parent.postMessage({ type: 'lp-slot-click', slotId: el.getAttribute('data-lp-slot') }, '*');
      }
    });
  </script>
</body>
</html>`;
  }, [payload, overrides, productName, productPrice]);

  return (
    <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-3 lg:p-4">
      <div className="flex items-center justify-between rounded-xl border border-border bg-card px-3 py-2">
        <span className="text-xs font-semibold text-foreground">
          {t("builder.custom_html_mode_badge")}
        </span>
        <div className="flex items-center gap-1 rounded-lg bg-muted p-0.5">
          <button
            type="button"
            onClick={() => setViewport("mobile")}
            className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
              viewport === "mobile" ? "bg-card text-foreground shadow-2xs" : "text-muted-foreground"
            }`}
          >
            <Smartphone size={14} />
            375px
          </button>
          <button
            type="button"
            onClick={() => setViewport("desktop")}
            className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
              viewport === "desktop" ? "bg-card text-foreground shadow-2xs" : "text-muted-foreground"
            }`}
          >
            <Monitor size={14} />
            100%
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex justify-center overflow-x-auto rounded-xl border border-border bg-muted/30 p-4 lg:col-span-7">
          <iframe
            title={t("studio.preview_title")}
            srcDoc={srcDoc}
            sandbox="allow-scripts"
            className="min-h-[600px] w-full rounded-xl border border-border bg-white transition-all"
            style={{ maxWidth: viewport === "mobile" ? "375px" : "100%" }}
          />
        </div>

        <div className="space-y-4 rounded-xl border border-border bg-card p-3 lg:col-span-5">
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1">
            <button
              type="button"
              onClick={() => setTab("slots")}
              className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-xs font-semibold ${
                tab === "slots" ? "bg-card text-foreground shadow-2xs" : "text-muted-foreground"
              }`}
            >
              <Pencil size={12} />
              <span>{t("builder.tab_content")}</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("design")}
              className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-xs font-semibold ${
                tab === "design" ? "bg-card text-foreground shadow-2xs" : "text-muted-foreground"
              }`}
            >
              <Palette size={12} />
              <span>{t("builder.custom_html_colors_fonts")}</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("code")}
              className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-xs font-semibold ${
                tab === "code" ? "bg-card text-foreground shadow-2xs" : "text-muted-foreground"
              }`}
            >
              <Code2 size={12} />
              <span>{t("builder.custom_html_advanced")}</span>
            </button>
          </div>

          {tab === "slots" && (
            <div className="max-h-[540px] space-y-3 overflow-y-auto pe-1">
              {payload.editableSlots.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted-foreground">
                  {t("builder.custom_html_no_slots")}
                </p>
              ) : (
                payload.editableSlots.map((slot) => (
                  <div
                    key={slot.id}
                    className={`space-y-2 rounded-lg border p-2.5 ${
                      selectedSlotId === slot.id
                        ? "border-primary bg-primary/5"
                        : "border-border"
                    }`}
                  >
                    <Field label={slot.label}>
                      <Input
                        value={slot.value}
                        onChange={(e) =>
                          updateSlot(slot.id, { value: e.currentTarget.value })
                        }
                      />
                    </Field>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "design" && (
            <div className="space-y-3">
              <Field label={t("builder.font_ar")}>
                <Select
                  value={overrides.fontFamilyAr ?? "IBM Plex Sans Arabic"}
                  onChange={(e) =>
                    updatePayload({
                      overrides: {
                        ...overrides,
                        fontFamilyAr: e.currentTarget.value as ArabicFontFamily,
                      },
                    })
                  }
                >
                  {ARABIC_FONTS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </Select>
              </Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label={t("builder.color_page_bg")}>
                  <Input
                    type="color"
                    value={overrides.background || "#FFFFFF"}
                    onChange={(e) =>
                      updatePayload({
                        overrides: { ...overrides, background: e.currentTarget.value },
                      })
                    }
                  />
                </Field>
                <Field label={t("builder.color_btn")}>
                  <Input
                    type="color"
                    value={overrides.primaryButton || "#111827"}
                    onChange={(e) =>
                      updatePayload({
                        overrides: { ...overrides, primaryButton: e.currentTarget.value },
                      })
                    }
                  />
                </Field>
                <Field label={t("builder.color_text")}>
                  <Input
                    type="color"
                    value={overrides.textPrimary || "#111827"}
                    onChange={(e) =>
                      updatePayload({
                        overrides: { ...overrides, textPrimary: e.currentTarget.value },
                      })
                    }
                  />
                </Field>
              </div>
            </div>
          )}

          {tab === "code" && (
            <div className="space-y-3">
              <Field label="HTML">
                <textarea
                  rows={8}
                  dir="ltr"
                  value={payload.html}
                  onChange={(e) => updatePayload({ html: e.currentTarget.value })}
                  className="w-full rounded-lg border border-border bg-background p-2 font-mono text-xs"
                />
              </Field>
              <Field label="CSS">
                <textarea
                  rows={6}
                  dir="ltr"
                  value={payload.css}
                  onChange={(e) => updatePayload({ css: e.currentTarget.value })}
                  className="w-full rounded-lg border border-border bg-background p-2 font-mono text-xs"
                />
              </Field>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
