import type { Transition, Variants } from "framer-motion";

export const COSMOS_VIEWPORT = {
  once: true,
  amount: "some" as const,
};

export const COSMOS_TRANSITION: Transition = {
  duration: 0.28,
  ease: [0.22, 1, 0.36, 1],
};

export function createCosmosCardVariants(reducedMotion: boolean): Variants {
  if (reducedMotion) {
    return {
      initial: { opacity: 1, y: 0 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 1, y: 0 },
    };
  }

  return {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0, transition: COSMOS_TRANSITION },
    exit: { opacity: 0, y: -8, transition: { duration: 0.18 } },
  };
}
