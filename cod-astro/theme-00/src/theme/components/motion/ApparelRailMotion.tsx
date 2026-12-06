import { motion, useReducedMotion } from "framer-motion";
import React from "react";

export const ApparelRailMotion = ({ children }: { children: React.ReactNode }) => {
  const reduceMotion = Boolean(useReducedMotion());
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, x: -48 }}
      animate={{ opacity: 1, x: 0 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
};
