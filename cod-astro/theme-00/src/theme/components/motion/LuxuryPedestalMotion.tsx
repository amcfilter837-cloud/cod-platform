import { motion } from "framer-motion";
import React from "react";
export const LuxuryPedestalMotion = ({ children }: { children: React.ReactNode }) => (
  <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }}>{children}</motion.div>
);
