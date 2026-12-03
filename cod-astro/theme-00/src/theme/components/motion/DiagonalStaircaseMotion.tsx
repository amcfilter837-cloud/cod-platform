import { motion } from "framer-motion";
import React from "react";
export const DiagonalStaircaseMotion = ({ children }: { children: React.ReactNode }) => (
  <motion.div initial={{ y: 50, rotate: -5 }} animate={{ y: 0, rotate: 0 }}>{children}</motion.div>
);
