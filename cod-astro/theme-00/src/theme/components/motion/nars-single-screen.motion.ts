import type { Transition, Variants } from "framer-motion";

export const NARS_VIEWPORT = {
  once: true,
  amount: "some" as const,
};

export const NARS_IOS_SPRING: Transition = {
  type: "spring",
  stiffness: 380,
  damping: 32,
  mass: 0.85,
};

export function createNarsStageVariants(reducedMotion: boolean): Variants {
  if (reducedMotion) {
    return {
      initial: { opacity: 1 },
      animate: { opacity: 1 },
      exit: { opacity: 1 },
    };
  }

  return {
    initial: { opacity: 0, scale: 0.98, y: 8 },
    animate: { opacity: 1, scale: 1, y: 0, transition: NARS_IOS_SPRING },
    exit: { opacity: 0, scale: 0.98, y: -6, transition: { duration: 0.18 } },
  };
}

export function createNarsSingleDrawerVariants(reducedMotion: boolean, isRTL: boolean): Variants {
  if (reducedMotion) {
    return {
      initial: { opacity: 1 },
      animate: { opacity: 1 },
      exit: { opacity: 1 },
    };
  }

  const offset = isRTL ? -36 : 36;
  return {
    initial: { opacity: 0, x: offset },
    animate: { opacity: 1, x: 0, transition: NARS_IOS_SPRING },
    exit: { opacity: 0, x: offset, transition: { duration: 0.18 } },
  };
}
