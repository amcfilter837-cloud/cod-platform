import type { Transition, Variants } from "framer-motion";

export const SOLE_VIEWPORT = {
  once: true,
  amount: "some" as const,
};

export const SOLE_TRANSITION: Transition = {
  duration: 0.32,
  ease: [0.22, 1, 0.36, 1],
};

export function createSoleStageVariants(reducedMotion: boolean): Variants {
  if (reducedMotion) {
    return {
      initial: { opacity: 1 },
      animate: { opacity: 1 },
      exit: { opacity: 1 },
    };
  }

  return {
    initial: { opacity: 0, scale: 0.985, y: 8 },
    animate: { opacity: 1, scale: 1, y: 0, transition: SOLE_TRANSITION },
    exit: { opacity: 0, scale: 0.985, y: -6, transition: { duration: 0.2 } },
  };
}
