import { MotionConfig, motion } from "framer-motion";

export interface PerfumeEditorialSplitProps {
  storyKicker: string;
  storyTitle: string;
  storyBody: string;
  storyCta: string;
  storyHref: string;
  giftKicker: string;
  giftTitle: string;
  giftBody: string;
  giftCta: string;
  giftHref: string;
  isRTL?: boolean;
}

export default function PerfumeEditorialSplit({
  storyKicker,
  storyTitle,
  storyBody,
  storyCta,
  storyHref,
  giftKicker,
  giftTitle,
  giftBody,
  giftCta,
  giftHref,
  isRTL = false,
}: PerfumeEditorialSplitProps) {
  return (
    <MotionConfig reducedMotion="user">
      <section
        className="perfume-editorial-split frame"
        dir={isRTL ? "rtl" : "ltr"}
        aria-label={storyTitle}
      >
        <div className="perfume-editorial-grid">
          <motion.article
            className="perfume-editorial-card is-story"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="perfume-editorial-kicker">{storyKicker}</span>
            <h2 className="perfume-editorial-heading">{storyTitle}</h2>
            <p className="perfume-editorial-body">{storyBody}</p>
            <a href={storyHref} className="btn-secondary perfume-editorial-btn">
              {storyCta}
            </a>
          </motion.article>

          <motion.article
            className="perfume-editorial-card is-gifting"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="perfume-editorial-kicker">{giftKicker}</span>
            <h2 className="perfume-editorial-heading">{giftTitle}</h2>
            <p className="perfume-editorial-body">{giftBody}</p>
            <a href={giftHref} className="btn-primary perfume-editorial-btn">
              {giftCta}
            </a>
          </motion.article>
        </div>
      </section>
    </MotionConfig>
  );
}
