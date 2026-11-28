import { useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Wand2,
  Zap,
} from "lucide-react";
import { Button, Dialog, Field, Input } from "@/components/ui";
import { useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import { aiGenerateLandingPage } from "@/features/landing-pages/api";
import type {
  Dialect,
  GeneratedLandingPageDocument,
} from "@/features/landing-pages/types";

interface AiLandingPageGeneratorModalProps {
  open: boolean;
  onClose: () => void;
  initialProductName?: string;
  initialPriceDzd?: number | string;
  onApply: (generated: GeneratedLandingPageDocument) => void | Promise<void>;
}

export function AiLandingPageGeneratorModal({
  open,
  onClose,
  initialProductName = "",
  initialPriceDzd = "",
  onApply,
}: AiLandingPageGeneratorModalProps) {
  const t = useT("landing-pages");
  const common = useT("common");

  const [productName, setProductName] = useState(initialProductName);
  const [priceDzd, setPriceDzd] = useState<string | number>(initialPriceDzd);
  const [targetAudience, setTargetAudience] = useState("");
  const [keyBenefits, setKeyBenefits] = useState("");
  const [dialect, setDialect] = useState<Dialect>("dz_darija");

  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedDoc, setGeneratedDoc] = useState<GeneratedLandingPageDocument | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Sync initial values when modal opens
  const handleOpen = () => {
    if (initialProductName && !productName) setProductName(initialProductName);
    if (initialPriceDzd && !priceDzd) setPriceDzd(initialPriceDzd);
  };

  const handleGenerate = async () => {
    if (!productName.trim()) {
      setError(t("ai.product_name") + " " + t("tracking.required"));
      return;
    }

    setGenerating(true);
    setError(null);
    try {
      const data = await aiGenerateLandingPage({
        productName: productName.trim(),
        priceDzd: priceDzd ? Number(priceDzd) || priceDzd : undefined,
        targetAudience: targetAudience.trim() || undefined,
        keyBenefits: keyBenefits.trim() || undefined,
        dialect,
      });
      setGeneratedDoc(data);
      notify.success(t("ai.applied_success"));
    } catch (cause: any) {
      const message = cause?.message || t("error_generic");
      setError(message);
      notify.error(message);
    } finally {
      setGenerating(false);
    }
  };

  const handleApply = async () => {
    if (!generatedDoc) return;
    try {
      await onApply(generatedDoc);
      notify.success(t("ai.applied_success"));
      onClose();
    } catch (cause: any) {
      notify.error(cause?.message || t("error_generic"));
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    void navigator.clipboard?.writeText(text).then(() => {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
      notify.success(common("feedback.copied"));
    });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
            <Sparkles size={18} />
          </div>
          <span className="text-base font-bold">{t("ai.modal_title")}</span>
        </div>
      }
      description={t("ai.modal_desc")}
      className="max-w-3xl"
    >
      <div className="space-y-5" onLoad={handleOpen}>
        {error && (
          <div className="flex items-center gap-2 rounded-xl bg-destructive/10 p-3 text-xs font-semibold text-destructive">
            <AlertCircle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!generatedDoc ? (
          /* Step 1: Input Prompt Form */
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <Field label={`${t("ai.product_name")} *`}>
                  <Input
                    type="text"
                    value={productName}
                    onChange={(e) => setProductName(e.currentTarget.value)}
                    placeholder={t("ai.product_name_placeholder")}
                    autoFocus
                  />
                </Field>
              </div>
              <div>
                <Field label={t("ai.price_dzd")}>
                  <Input
                    type="number"
                    value={priceDzd}
                    onChange={(e) => setPriceDzd(e.currentTarget.value)}
                    placeholder={t("ai.price_dzd_placeholder")}
                  />
                </Field>
              </div>
            </div>

            <div>
              <Field label={t("ai.dialect_label")}>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {/* Darija */}
                  <button
                    type="button"
                    onClick={() => setDialect("dz_darija")}
                    className={`flex flex-col rounded-xl border p-3 text-start transition-all ${
                      dialect === "dz_darija"
                        ? "border-brand bg-brand/5 ring-2 ring-brand/20 shadow-xs"
                        : "border-border bg-card hover:border-brand/40"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs">{t("ai.dialect_dz")}</span>
                      {dialect === "dz_darija" && <Check size={14} className="text-brand" />}
                    </div>
                    <span className="mt-1 text-[11px] text-muted-foreground leading-relaxed">
                      {t("ai.dialect_dz_desc")}
                    </span>
                  </button>

                  {/* Fusha */}
                  <button
                    type="button"
                    onClick={() => setDialect("ar_fusha")}
                    className={`flex flex-col rounded-xl border p-3 text-start transition-all ${
                      dialect === "ar_fusha"
                        ? "border-brand bg-brand/5 ring-2 ring-brand/20 shadow-xs"
                        : "border-border bg-card hover:border-brand/40"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs">{t("ai.dialect_fusha")}</span>
                      {dialect === "ar_fusha" && <Check size={14} className="text-brand" />}
                    </div>
                    <span className="mt-1 text-[11px] text-muted-foreground leading-relaxed">
                      {t("ai.dialect_fusha_desc")}
                    </span>
                  </button>

                  {/* French */}
                  <button
                    type="button"
                    onClick={() => setDialect("fr")}
                    className={`flex flex-col rounded-xl border p-3 text-start transition-all ${
                      dialect === "fr"
                        ? "border-brand bg-brand/5 ring-2 ring-brand/20 shadow-xs"
                        : "border-border bg-card hover:border-brand/40"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs">{t("ai.dialect_fr")}</span>
                      {dialect === "fr" && <Check size={14} className="text-brand" />}
                    </div>
                    <span className="mt-1 text-[11px] text-muted-foreground leading-relaxed">
                      {t("ai.dialect_fr_desc")}
                    </span>
                  </button>
                </div>
              </Field>
            </div>

            <div>
              <Field label={t("ai.target_audience")}>
                <textarea
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.currentTarget.value)}
                  placeholder={t("ai.target_audience_placeholder")}
                  rows={2}
                  className="w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </Field>
            </div>

            <div>
              <Field label={t("ai.key_benefits")}>
                <textarea
                  value={keyBenefits}
                  onChange={(e) => setKeyBenefits(e.currentTarget.value)}
                  placeholder={t("ai.key_benefits_placeholder")}
                  rows={2}
                  className="w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </Field>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={onClose} disabled={generating}>
                {common("cancel")}
              </Button>
              <Button
                variant="primary"
                onClick={() => void handleGenerate()}
                disabled={generating || !productName.trim()}
                className="gap-2 bg-brand text-brand-foreground hover:bg-brand/90"
              >
                {generating ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>{t("ai.generating")}</span>
                  </>
                ) : (
                  <>
                    <Wand2 size={16} />
                    <span>{t("ai.btn_submit")}</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        ) : (
          /* Step 2: Generated Results Preview & One-Click Insert */
          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-card p-4 space-y-4">
              {/* Headline & Subheadline */}
              <div className="border-b border-border/60 pb-3">
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                  <span className="font-semibold">{t("ai.preview_headline")}</span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(generatedDoc.headline, "headline")}
                    className="flex items-center gap-1 hover:text-foreground"
                  >
                    {copiedKey === "headline" ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                    <span>{common("confirm_copy")}</span>
                  </button>
                </div>
                <h3 className="text-base font-bold text-foreground leading-snug">
                  {generatedDoc.headline}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  {generatedDoc.subheadline}
                </p>
              </div>

              {/* Urgency & Offer */}
              <div className="rounded-lg bg-amber-500/10 p-3 border border-amber-500/20">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400">
                  <Zap size={14} />
                  <span>{generatedDoc.urgencyOffer.badge}</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {generatedDoc.urgencyOffer.title}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {generatedDoc.urgencyOffer.discountNote} · {generatedDoc.urgencyOffer.timerText}
                </p>
              </div>

              {/* 4 Benefits Grid */}
              <div>
                <span className="text-xs font-semibold text-muted-foreground block mb-2">
                  {t("ai.preview_benefits")}
                </span>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {generatedDoc.benefits.map((b, i) => (
                    <div key={i} className="flex items-start gap-2 rounded-lg bg-muted/40 p-2.5">
                      <ShieldCheck size={16} className="text-brand shrink-0 mt-0.5" />
                      <div>
                        <span className="block text-xs font-bold text-foreground">{b.title}</span>
                        <span className="text-[11px] text-muted-foreground leading-relaxed">
                          {b.description}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Testimonials Preview */}
              <div>
                <span className="text-xs font-semibold text-muted-foreground block mb-2">
                  {t("ai.preview_testimonials")}
                </span>
                <div className="space-y-1.5">
                  {generatedDoc.testimonials.slice(0, 2).map((item, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs rounded-lg border border-border/60 p-2">
                      <MessageSquare size={14} className="text-muted-foreground shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-foreground">{item.name} ({item.location})</span>
                          <span className="text-amber-500">★★★★★</span>
                        </div>
                        <p className="text-muted-foreground text-[11px] mt-0.5">{item.comment}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* SEO Tags */}
              <div className="rounded-lg bg-muted/30 p-2.5 text-xs text-muted-foreground space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-foreground">
                  <span>SEO:</span>
                  <span className="truncate">{generatedDoc.seo.metaTitle}</span>
                </div>
                <p className="line-clamp-2 text-[11px]">{generatedDoc.seo.metaDescription}</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setGeneratedDoc(null)}
                disabled={generating}
              >
                {t("ai.btn_regenerate")}
              </Button>

              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={onClose}>
                  {common("cancel")}
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => void handleApply()}
                  className="gap-2 bg-brand text-brand-foreground"
                >
                  <CheckCircle2 size={16} />
                  <span>{t("ai.btn_apply")}</span>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Dialog>
  );
}
