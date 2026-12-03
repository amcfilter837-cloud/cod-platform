import { motion } from "framer-motion";
import React from "react";
export const PerfumeAtelierMotion = ({ children }: { children: React.ReactNode }) => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{children}</motion.div>
);
