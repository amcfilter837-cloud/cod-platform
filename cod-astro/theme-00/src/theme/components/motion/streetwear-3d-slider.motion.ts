import type { Transition, Variants } from "framer-motion";

export const STREETWEAR_SLIDER_VIEWPORT = {
  once: true,
  amount: "some" as const,
};

export const STREETWEAR_SLIDER_SPRING: Transition = {
  type: "spring",
  stiffness: 290,
  damping: 28,
  mass: 0.9,
};

export function createStreetwearSliderVariants(reducedMotion: boolean): Variants {
  if (reducedMotion) {
    return {
      initial: { opacity: 1 },
      animate: { opacity: 1 },
      exit: { opacity: 1 },
    };
  }

  return {
    initial: { opacity: 0, scale: 0.96, y: 10 },
    animate: { opacity: 1, scale: 1, y: 0, transition: STREETWEAR_SLIDER_SPRING },
    exit: { opacity: 0, scale: 0.96, y: -8, transition: { duration: 0.2 } },
  };
}
