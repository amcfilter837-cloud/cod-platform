import type { Transition, Variants } from "framer-motion";

export const BRUME_VIEWPORT = {
  once: true,
  amount: "some" as const,
};

export const BRUME_TRANSITION: Transition = {
  duration: 0.34,
  ease: [0.22, 1, 0.36, 1],
};

export function createBrumeHeroVariants(reducedMotion: boolean): Variants {
  if (reducedMotion) {
    return {
      initial: { opacity: 1, scale: 1 },
      animate: { opacity: 1, scale: 1 },
      exit: { opacity: 1, scale: 1 },
    };
  }

  return {
    initial: { opacity: 0, scale: 0.97 },
    animate: { opacity: 1, scale: 1, transition: BRUME_TRANSITION },
    exit: { opacity: 0, scale: 0.97, transition: { duration: 0.2 } },
  };
}
