import type { Transition, Variants } from "framer-motion";

export const ATELIER_VIEWPORT = {
  once: true,
  amount: "some" as const,
};

export const ATELIER_TRANSITION: Transition = {
  duration: 0.42,
  ease: [0.22, 1, 0.36, 1],
};

export function createAtelierStageVariants(reducedMotion: boolean): Variants {
  if (reducedMotion) {
    return {
      initial: { opacity: 1 },
      animate: { opacity: 1 },
      exit: { opacity: 1 },
    };
  }

  return {
    initial: { opacity: 0, scale: 0.99, y: 10 },
    animate: { opacity: 1, scale: 1, y: 0, transition: ATELIER_TRANSITION },
    exit: { opacity: 0, scale: 0.99, y: -8, transition: { duration: 0.24 } },
  };
}
