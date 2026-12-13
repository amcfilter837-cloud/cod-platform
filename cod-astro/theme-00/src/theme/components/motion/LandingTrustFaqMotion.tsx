import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "framer-motion";
import { useCallback, useState } from "react";
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Layers,
  MapPin,
  PhoneCall,
  RefreshCw,
  ShoppingCart,
  Zap,
} from "lucide-react";
import { formatAmount } from "@/theme/utils/money";
import type { StoreFrontContent } from "@/theme/content/types";
import {
  EDITORIAL_SPRING,
  MICRO_SPRING,
  StaggerRevealGroup,
  StaggerRevealItem,
  TactileCtaButton,
} from "./MotionPrimitives";

export interface LandingTrustFaqMotionProps {
  content: StoreFrontContent;
  isRTL?: boolean;
  mode: "story" | "trust-faq";
  productName?: string;
  basePrice?: number | null;
  comparePrice?: number | null;
  currency?: string;
  policyHref?: string;
}

export default function LandingTrustFaqMotion({
  content,
  isRTL = true,
  mode,
  productName,
  basePrice = null,
  comparePrice = null,
  currency = "DZD",
  policyHref,
}: LandingTrustFaqMotionProps) {
  const reduceMotion = Boolean(useReducedMotion());
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const scrollToOrder = useCallback(() => {
    const target =
      document.getElementById("order-section") ??
      document.getElementById("order-section-wrapper");
    if (!target) return;
    target.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
    window.setTimeout(
      () => document.getElementById("f-name")?.focus(),
      reduceMotion ? 0 : 380,
    );
  }, [reduceMotion]);

  const hasDiscount =
    typeof basePrice === "number" &&
    typeof comparePrice === "number" &&
    comparePrice > basePrice;
  const saveAmount =
    hasDiscount && basePrice !== null && comparePrice !== null
      ? comparePrice - basePrice
      : 0;

  const benefits = [
    { icon: Zap, title: content.lpBenefit1Title, desc: content.lpBenefit1Desc },
    { icon: Layers, title: content.lpBenefit2Title, desc: content.lpBenefit2Desc },
    { icon: MapPin, title: content.lpBenefit3Title, desc: content.lpBenefit3Desc },
  ];

  const guarantees = [
    {
      icon: Banknote,
      title: content.lpGuaranteeCodTitle,
      desc: content.lpGuaranteeCodDesc,
      linkLabel: null,
      linkHref: null,
    },
    {
      icon: PhoneCall,
      title: content.lpGuaranteeCallTitle,
      desc: content.lpGuaranteeCallDesc,
      linkLabel: null,
      linkHref: null,
    },
    {
      icon: RefreshCw,
      title: content.lpGuaranteePolicyTitle,
      desc: content.lpGuaranteePolicyDesc,
      linkLabel: policyHref ? content.lpGuaranteePolicyLink : null,
      linkHref: policyHref ?? null,
    },
  ];

  const faqs = [
    { q: content.lpFaqCodQ, a: content.lpFaqCodA },
    { q: content.lpFaqDeliveryQ, a: content.lpFaqDeliveryA },
    { q: content.lpFaqConfirmQ, a: content.lpFaqConfirmA },
    { q: content.lpFaqPolicyQ, a: content.lpFaqPolicyA },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <section
        dir={isRTL ? "rtl" : "ltr"}
        className="lp-motion-band mx-auto w-full max-w-5xl px-3.5 py-5 sm:px-4 sm:py-7"
        data-lp-band={mode}
      >
        {mode === "story" ? (
          <div className="lp-band-panel border p-4 shadow-sm sm:p-6">
            {typeof basePrice === "number" && basePrice > 0 && (
              <div className="lp-quick-hook mb-6 flex flex-col gap-3 border-b pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  {productName && (
                    <p className="lp-band-title font-extrabold">{productName}</p>
                  )}
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span dir="ltr" className="lp-quick-price num font-black">
                      {formatAmount(basePrice)} {currency}
                    </span>
                    {hasDiscount && comparePrice !== null && (
                      <span dir="ltr" className="lp-quick-compare num line-through">
                        {formatAmount(comparePrice)} {currency}
                      </span>
                    )}
                    {saveAmount > 0 && (
                      <span className="lp-save-chip inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold">
                        <span>{content.lpSavePrefix}</span>
                        <span dir="ltr" className="num">
                          {formatAmount(saveAmount)} {currency}
                        </span>
                      </span>
                    )}
                  </div>
                </div>

                <TactileCtaButton
                  type="button"
                  onClick={scrollToOrder}
                  className="lp-band-cta inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 px-5 py-3 text-sm font-extrabold shadow-sm sm:w-auto"
                >
                  <ShoppingCart size={18} className="shrink-0" />
                  <span>{content.lpHeroOrderCta}</span>
                </TactileCtaButton>
              </div>
            )}

            <div className="mb-4 space-y-1">
              <span className="lp-band-eyebrow inline-block text-xs font-bold uppercase tracking-wider">
                {content.lpStoryEyebrow}
              </span>
              <h2 className="lp-band-heading font-extrabold">{content.lpStoryTitle}</h2>
            </div>

            <StaggerRevealGroup className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              <StaggerRevealItem className="lp-band-card border p-4">
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold opacity-80">
                  <AlertCircle size={13} />
                  <span>{content.lpStoryProblemBadge}</span>
                </div>
                <h3 className="text-sm font-extrabold sm:text-base">
                  {content.lpStoryProblemTitle}
                </h3>
                <p className="lp-band-muted mt-1.5 text-xs leading-relaxed sm:text-sm">
                  {content.lpStoryProblemDesc}
                </p>
              </StaggerRevealItem>

              <StaggerRevealItem className="lp-band-card lp-band-card-accent border p-4">
                <div className="lp-save-chip mb-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold">
                  <CheckCircle2 size={13} />
                  <span>{content.lpStorySolutionBadge}</span>
                </div>
                <h3 className="text-sm font-extrabold sm:text-base">
                  {content.lpStorySolutionTitle}
                </h3>
                <p className="lp-band-muted mt-1.5 text-xs leading-relaxed sm:text-sm">
                  {content.lpStorySolutionDesc}
                </p>
              </StaggerRevealItem>
            </StaggerRevealGroup>

            <StaggerRevealGroup className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {benefits.map((item) => {
                const IconComp = item.icon;
                return (
                  <StaggerRevealItem key={item.title} className="lp-band-card border p-4">
                    <IconComp size={18} className="lp-band-accent mb-2" />
                    <h3 className="text-sm font-bold">{item.title}</h3>
                    <p className="lp-band-muted mt-1 text-xs leading-relaxed">{item.desc}</p>
                  </StaggerRevealItem>
                );
              })}
            </StaggerRevealGroup>
          </div>
        ) : (
          <div className="lp-band-panel border p-4 shadow-sm sm:p-6" data-lp-trust-faq>
            <div className="mb-5 space-y-1 text-center">
              <h2 className="lp-band-heading font-extrabold">{content.lpGuaranteeTitle}</h2>
              <p className="lp-band-muted text-xs sm:text-sm">{content.lpGuaranteeSubtitle}</p>
            </div>

            <StaggerRevealGroup className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {guarantees.map((g) => {
                const IconComp = g.icon;
                return (
                  <StaggerRevealItem key={g.title} className="lp-band-card flex flex-col justify-between border p-4">
                    <div>
                      <div className="lp-icon-pill mb-2.5 inline-flex h-10 w-10 items-center justify-center border">
                        <IconComp size={18} className="lp-band-accent" />
                      </div>
                      <h3 className="text-sm font-extrabold">{g.title}</h3>
                      <p className="lp-band-muted mt-1 text-xs leading-relaxed">{g.desc}</p>
                    </div>
                    {g.linkHref && g.linkLabel && (
                      <a
                        href={g.linkHref}
                        className="lp-band-link mt-3 inline-flex min-h-11 items-center gap-1.5 text-xs font-bold underline"
                      >
                        <span>{g.linkLabel}</span>
                        <ExternalLink size={12} className="shrink-0" />
                      </a>
                    )}
                  </StaggerRevealItem>
                );
              })}
            </StaggerRevealGroup>

            <div className="lp-faq-divider mt-7 border-t pt-6">
              <h3 className="lp-band-subheading mb-3.5 font-extrabold">
                {content.lpObjectionFaqTitle}
              </h3>

              <StaggerRevealGroup className="space-y-2.5">
                {faqs.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <StaggerRevealItem key={faq.q} className="lp-band-card overflow-hidden border">
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-start text-sm font-bold"
                      >
                        <span>{faq.q}</span>
                        <motion.span
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={MICRO_SPRING}
                          className="shrink-0"
                        >
                          <ChevronDown size={16} />
                        </motion.span>
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={reduceMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                            transition={EDITORIAL_SPRING}
                            className="overflow-hidden"
                          >
                            <div className="lp-faq-answer border-t px-4 py-3 text-xs leading-relaxed sm:text-sm">
                              <p>{faq.a}</p>
                              {idx === 3 && policyHref && (
                                <a
                                  href={policyHref}
                                  className="lp-band-link mt-2 inline-flex min-h-11 items-center gap-1.5 text-xs font-bold underline"
                                >
                                  <span>{content.lpGuaranteePolicyLink}</span>
                                  <ExternalLink size={12} className="shrink-0" />
                                </a>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </StaggerRevealItem>
                  );
                })}
              </StaggerRevealGroup>

              <div className="mt-5 flex justify-center">
                <TactileCtaButton
                  type="button"
                  onClick={scrollToOrder}
                  className="lp-band-cta inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 px-6 py-3.5 text-sm font-extrabold shadow-sm sm:w-auto"
                >
                  <ShoppingCart size={18} className="shrink-0" />
                  <span>{content.lpHeroOrderCta}</span>
                </TactileCtaButton>
              </div>
            </div>
          </div>
        )}

        <style>{`
          .lp-band-panel {
            background: var(--niche-surface, var(--clr-surface));
            border-color: var(--niche-border, var(--clr-border));
            border-radius: var(--niche-radius, var(--radius-panel));
            color: var(--niche-ink, var(--clr-ink));
          }
          .lp-quick-hook,
          .lp-faq-divider,
          .lp-faq-answer {
            border-color: var(--niche-border, var(--clr-border));
          }
          .lp-faq-answer,
          .lp-band-muted {
            color: var(--niche-muted, var(--clr-text));
          }
          .lp-band-card {
            background: var(--niche-bg, var(--clr-plate));
            border-color: var(--niche-border, var(--clr-border));
            border-radius: var(--niche-radius, var(--radius-input));
          }
          .lp-band-card-accent {
            border-color: var(--niche-accent, var(--clr-primary));
          }
          .lp-icon-pill {
            background: var(--niche-surface, var(--clr-surface));
            border-color: var(--niche-border, var(--clr-border));
            border-radius: var(--niche-radius, var(--radius-input));
          }
          .lp-band-cta {
            background: var(--niche-accent, var(--clr-primary));
            color: var(--niche-accent-fg, var(--clr-on-primary));
            border-radius: var(--niche-radius, var(--radius-btn));
          }
          .lp-save-chip {
            background: var(--clr-success-bg);
            color: var(--clr-success);
          }
          .lp-band-accent,
          .lp-band-eyebrow,
          .lp-band-link {
            color: var(--niche-accent, var(--clr-primary));
          }
          .lp-band-title {
            font-family: var(--font-heading);
            font-size: var(--text-lg);
          }
          .lp-band-heading {
            font-family: var(--font-heading);
            font-size: clamp(var(--text-lg), 3vw, var(--text-2xl));
          }
          .lp-band-subheading {
            font-family: var(--font-heading);
            font-size: var(--text-lg);
          }
          .lp-quick-price {
            font-family: var(--font-heading);
            font-size: var(--text-2xl);
            color: var(--niche-ink, var(--clr-ink));
          }
          .lp-quick-compare {
            font-size: var(--text-base);
            color: var(--niche-muted, var(--clr-muted));
          }
        `}</style>
      </section>
    </MotionConfig>
  );
}
