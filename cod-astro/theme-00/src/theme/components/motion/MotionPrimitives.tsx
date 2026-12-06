import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import React from "react";

export const EDITORIAL_SPRING = {
  type: "spring",
  stiffness: 320,
  damping: 28,
  mass: 0.85,
} as const;

export const MICRO_SPRING = {
  type: "spring",
  stiffness: 420,
  damping: 26,
  mass: 0.7,
} as const;

export const VIEWPORT_CONFIG = {
  once: true,
  amount: "some",
} as const;

interface AmbientAuraGlowProps {
  colorHex?: string | null;
  className?: string;
}

export const AmbientAuraGlow: React.FC<AmbientAuraGlowProps> = ({
  colorHex,
  className = "",
}) => {
  const reduceMotion = Boolean(useReducedMotion());
  const auraColor = colorHex || "var(--clr-primary)";

  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-4 rounded-full blur-3xl will-change-transform ${className}`}
      style={{
        background: `radial-gradient(circle at center, color-mix(in srgb, ${auraColor} 28%, transparent) 0%, transparent 72%)`,
      }}
      animate={
        reduceMotion
          ? { opacity: 0.65, scale: 1 }
          : { opacity: [0.55, 0.85, 0.55], scale: [0.96, 1.05, 0.96] }
      }
      transition={
        reduceMotion
          ? { duration: 0 }
          : { duration: 5.5, repeat: Infinity, ease: "easeInOut" }
      }
    />
  );
};

interface StaggerRevealGroupProps {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}

export const StaggerRevealGroup: React.FC<StaggerRevealGroupProps> = ({
  children,
  className = "",
  staggerDelay = 0.06,
}) => {
  const reduceMotion = Boolean(useReducedMotion());

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? "visible" : "hidden"}
      whileInView="visible"
      viewport={VIEWPORT_CONFIG}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: reduceMotion ? 0 : staggerDelay,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
};

interface StaggerRevealItemProps {
  children: React.ReactNode;
  className?: string;
}

export const StaggerRevealItem: React.FC<StaggerRevealItemProps> = ({
  children,
  className = "",
}) => {
  const reduceMotion = Boolean(useReducedMotion());

  return (
    <motion.div
      className={className}
      variants={{
        hidden: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 },
        visible: {
          opacity: 1,
          y: 0,
          transition: reduceMotion ? { duration: 0 } : EDITORIAL_SPRING,
        },
      }}
    >
      {children}
    </motion.div>
  );
};

export interface TactileCtaButtonProps extends HTMLMotionProps<"button"> {
  children: React.ReactNode;
}

export const TactileCtaButton: React.FC<TactileCtaButtonProps> = ({
  children,
  className = "",
  ...rest
}) => {
  const reduceMotion = Boolean(useReducedMotion());

  return (
    <motion.button
      whileHover={reduceMotion ? undefined : { scale: 1.015, y: -1 }}
      whileTap={reduceMotion ? undefined : { scale: 0.975 }}
      transition={MICRO_SPRING}
      className={className}
      {...rest}
    >
      {children}
    </motion.button>
  );
};
