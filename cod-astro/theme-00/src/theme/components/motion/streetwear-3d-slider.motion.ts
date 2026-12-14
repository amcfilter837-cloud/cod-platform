import type { Transition, Variants } from "framer-motion";

export const STREETWEAR_VIEWPORT = {
  once: true,
  amount: "some" as const,
};

export const STREETWEAR_SPRING: Transition = {
  type: "spring",
  stiffness: 320,
  damping: 30,
  mass: 0.9,
};

export function createStreetwearSlideVariants(reducedMotion: boolean): Variants {
  if (reducedMotion) {
    return {
      initial: { opacity: 1, scale: 1, x: 0 },
      animate: { opacity: 1, scale: 1, x: 0 },
      exit: { opacity: 1, scale: 1, x: 0 },
    };
  }

  return {
    initial: { opacity: 0.45, scale: 0.9, x: 36 },
    animate: { opacity: 1, scale: 1, x: 0, transition: STREETWEAR_SPRING },
    exit: { opacity: 0.35, scale: 0.9, x: -36, transition: { duration: 0.2 } },
  };
}
