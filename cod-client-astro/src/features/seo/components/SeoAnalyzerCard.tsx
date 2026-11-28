import { useState } from "react";
import { Plus, Sparkles, Trash2 } from "lucide-react";
import { Badge, Button, Card, Field, Input, Textarea } from "@/components/ui";
import { useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import { computeSeoScore, type SeoFaqItem } from "../../../../../cod-shared/seo/analyzer";
import { aiGenerateSeo } from "@/features/seo/api";

export interface SeoAnalyzerCardProps {
  entityTitle: string;
  entityDescription?: string;
  priceDzd?: number;
  slug: string;
  imageAlt?: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords?: string;
  faqs: SeoFaqItem[];
  onChange: (patch: {
    seoTitle?: string;
    seoDescription?: string;
    seoKeywords?: string;
    slug?: string;
    faqs?: SeoFaqItem[];
  }) => void;
}

export function SeoAnalyzerCard({
  entityTitle,
  entityDescription,
  priceDzd,
  slug,
  imageAlt,
  seoTitle,
  seoDescription,
  seoKeywords = "",
  faqs,
  onChange,
}: SeoAnalyzerCardProps) {
  const t = useT("settings");
  const [generating, setGenerating] = useState(false);

  const effectiveTitle = seoTitle.trim() || entityTitle.trim();
  const effectiveDesc = seoDescription.trim() || entityDescription?.trim() || "";
  const analysis = computeSeoScore({
    title: effectiveTitle,
    description: effectiveDesc,
    slug,
    imageAlt: imageAlt || entityTitle,
    faqs,
  });

  const scoreTone =
    analysis.score >= 80 ? "success" : analysis.score >= 50 ? "warning" : "critical";

  async function handleAiGenerate() {
    if (!entityTitle.trim()) return;
    setGenerating(true);
    try {
      const res = await aiGenerateSeo({
        title: entityTitle,
        description: entityDescription,
        priceDzd,
      });
      onChange({
        seoTitle: res.seoTitle,
        seoDescription: res.seoDescription,
        seoKeywords: res.seoKeywords,
        slug: slug || res.slug,
        faqs: res.faqs,
      });
      notify.success(t("seo_engine.ai_generated"));
    } catch {
      notify.error(t("seo_engine.ai_error"));
    } finally {
      setGenerating(false);
    }
  }

  return (
    <Card>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold">{t("seo_engine.panel_title")}</h3>
            <Badge tone={scoreTone}>{`${analysis.score} / 100`}</Badge>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => void handleAiGenerate()}
            disabled={generating || !entityTitle.trim()}
          >
            <Sparkles size={14} />
            <span>{t("seo_engine.ai_btn")}</span>
          </Button>
        </div>

        {/* Live Mobile Google SERP Preview */}
        <div className="rounded-xl border border-border bg-muted/20 p-4 space-y-1">
          <p className="text-[11px] font-semibold text-muted-foreground">
            {t("seo_engine.serp_preview")}
          </p>
          <p className="text-xs text-emerald-700" dir="ltr">
            {`google.dz › p › ${slug || "product"}`}
          </p>
          <p className="text-base font-medium text-blue-700 truncate">
            {effectiveTitle || t("seo_engine.untitled")}
          </p>
          <p className="text-xs text-muted-foreground line-clamp-2">
            {effectiveDesc || t("seo_engine.no_desc")}
          </p>
          {priceDzd && priceDzd > 0 ? (
            <p className="text-xs font-semibold text-foreground" dir="ltr">
              {`★★★★★ · ${priceDzd} DZD · InStock`}
            </p>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-4">
          <Field label={t("seo_engine.meta_title")}>
            <Input
              value={seoTitle}
              maxLength={120}
              onChange={(e) => onChange({ seoTitle: e.currentTarget.value })}
            />
          </Field>
          <Field label={t("seo_engine.meta_description")}>
            <Textarea
              rows={3}
              value={seoDescription}
              maxLength={320}
              onChange={(e) => onChange({ seoDescription: e.currentTarget.value })}
            />
          </Field>
          <Field label={t("seo_engine.keywords")}>
            <Input
              value={seoKeywords}
              onChange={(e) => onChange({ seoKeywords: e.currentTarget.value })}
            />
          </Field>
        </div>

        {/* FAQ AEO Editor */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">{t("seo_engine.faq_title")}</span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChange({ faqs: [...faqs, { question: "", answer: "" }] })}
            >
              <Plus size={14} />
              <span>{t("seo_engine.add_faq")}</span>
            </Button>
          </div>
          {faqs.map((faq, idx) => (
            <div key={idx} className="grid grid-cols-1 gap-2 rounded-lg border border-border p-3">
              <div className="flex items-center gap-2">
                <Input
                  value={faq.question}
                  placeholder={t("seo_engine.faq_q_placeholder")}
                  onChange={(e) => {
                    const next = [...faqs];
                    next[idx] = { ...faq, question: e.currentTarget.value };
                    onChange({ faqs: next });
                  }}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onChange({ faqs: faqs.filter((_, i) => i !== idx) })}
                >
                  <Trash2 size={14} />
                </Button>
              </div>
              <Textarea
                rows={2}
                value={faq.answer}
                placeholder={t("seo_engine.faq_a_placeholder")}
                onChange={(e) => {
                  const next = [...faqs];
                  next[idx] = { ...faq, answer: e.currentTarget.value };
                  onChange({ faqs: next });
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
