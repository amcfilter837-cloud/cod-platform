import type { Transition, Variants } from "framer-motion";

export const COSMOS_FOOTWEAR_VIEWPORT = {
  once: true,
  amount: "some" as const,
};

export const COSMOS_FOOTWEAR_SPRING: Transition = {
  type: "spring",
  stiffness: 300,
  damping: 28,
  mass: 0.9,
};

export function createCosmosFootwearVariants(reducedMotion: boolean): Variants {
  if (reducedMotion) {
    return {
      initial: { opacity: 1 },
      animate: { opacity: 1 },
      exit: { opacity: 1 },
    };
  }

  return {
    initial: { opacity: 0, scale: 0.985, y: 8 },
    animate: { opacity: 1, scale: 1, y: 0, transition: COSMOS_FOOTWEAR_SPRING },
    exit: { opacity: 0, scale: 0.985, y: -6, transition: { duration: 0.18 } },
  };
}
