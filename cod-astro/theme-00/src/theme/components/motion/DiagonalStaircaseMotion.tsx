import { motion, useReducedMotion } from "framer-motion";
import React from "react";

export const DiagonalStaircaseMotion = ({ children }: { children: React.ReactNode }) => {
  const reduceMotion = Boolean(useReducedMotion());
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 32, rotate: -2 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
};
