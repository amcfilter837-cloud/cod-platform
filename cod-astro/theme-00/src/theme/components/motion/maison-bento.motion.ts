import type { Transition, Variants } from "framer-motion";

export const MAISON_VIEWPORT = {
  once: true,
  amount: "some" as const,
};

export const MAISON_SPRING: Transition = {
  type: "spring",
  stiffness: 310,
  damping: 30,
  mass: 0.9,
};

export function createMaisonAngleVariants(reducedMotion: boolean): Variants {
  if (reducedMotion) {
    return {
      initial: { opacity: 1 },
      animate: { opacity: 1 },
      exit: { opacity: 1 },
    };
  }

  return {
    initial: { opacity: 0, scale: 0.985, y: 8 },
    animate: { opacity: 1, scale: 1, y: 0, transition: MAISON_SPRING },
    exit: { opacity: 0, scale: 0.985, y: -6, transition: { duration: 0.18 } },
  };
}
