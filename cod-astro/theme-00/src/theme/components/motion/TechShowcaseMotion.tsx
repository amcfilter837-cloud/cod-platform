import { motion } from "framer-motion";
import React from "react";
export const TechShowcaseMotion = ({ children }: { children: React.ReactNode }) => (
  <motion.div initial={{ x: 100 }} animate={{ x: 0 }}>{children}</motion.div>
);
