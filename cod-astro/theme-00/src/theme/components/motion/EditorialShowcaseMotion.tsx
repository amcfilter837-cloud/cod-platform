import { motion } from "framer-motion";
import React from "react";
export const EditorialShowcaseMotion = ({ children }: { children: React.ReactNode }) => (
  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>{children}</motion.div>
);
