import type { Transition, Variants } from "framer-motion";

export const NARS_SINGLE_VIEWPORT = {
  once: true,
  amount: "some" as const,
};

export const NARS_SINGLE_SPRING: Transition = {
  type: "spring",
  stiffness: 320,
  damping: 32,
  mass: 0.85,
};

export function createNarsSingleStageVariants(reducedMotion: boolean): Variants {
  if (reducedMotion) {
    return {
      initial: { opacity: 1 },
      animate: { opacity: 1 },
      exit: { opacity: 1 },
    };
  }

  return {
    initial: { opacity: 0, scale: 0.985, y: 10 },
    animate: { opacity: 1, scale: 1, y: 0, transition: NARS_SINGLE_SPRING },
    exit: { opacity: 0, scale: 0.99, y: -6, transition: { duration: 0.18 } },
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
    animate: { opacity: 1, x: 0, transition: NARS_SINGLE_SPRING },
    exit: { opacity: 0, x: offset, transition: { duration: 0.18 } },
  };
}
