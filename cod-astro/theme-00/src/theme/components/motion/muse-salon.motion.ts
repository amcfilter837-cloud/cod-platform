import type { Transition, Variants } from "framer-motion";

export const MUSE_VIEWPORT = {
  once: true,
  amount: "some" as const,
};

export const MUSE_SPRING_TRANSITION: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 26,
  mass: 0.9,
};

export function createMuseStageVariants(reducedMotion: boolean): Variants {
  if (reducedMotion) {
    return {
      initial: { opacity: 1 },
      animate: { opacity: 1 },
      exit: { opacity: 1 },
    };
  }

  return {
    initial: { opacity: 0, scale: 0.985, y: 10 },
    animate: { opacity: 1, scale: 1, y: 0, transition: MUSE_SPRING_TRANSITION },
    exit: { opacity: 0, scale: 0.985, y: -8, transition: { duration: 0.2 } },
  };
}
