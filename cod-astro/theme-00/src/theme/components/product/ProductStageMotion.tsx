import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { ProductStagePreset } from "@/theme/utils/theme-stage";

interface ProductStageMotionProps {
  stagePreset: ProductStagePreset;
  children: React.ReactNode;
  className?: string;
}

export default function ProductStageMotion({
  stagePreset,
  children,
  className = "",
}: ProductStageMotionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [tilt, setTilt] = useState<{ rotateX: number; rotateY: number }>({
    rotateX: 0,
    rotateY: 0,
  });

  const isOrbit3D = stagePreset === "orbit-3d" && !prefersReducedMotion;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isOrbit3D) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-py * 8).toFixed(2)),
      rotateY: Number((px * 10).toFixed(2)),
    });
  };

  const handlePointerLeave = () => {
    if (!isOrbit3D) return;
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  return (
    <motion.div
      className={`product-stage-motion ${className}`.trim()}
      data-stage-preset={stagePreset}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
      }
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ perspective: isOrbit3D ? 1100 : undefined }}
    >
      <motion.div
        className="product-stage-motion-inner"
        animate={
          isOrbit3D
            ? { rotateX: tilt.rotateX, rotateY: tilt.rotateY }
            : { rotateX: 0, rotateY: 0 }
        }
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { type: "spring", stiffness: 220, damping: 22 }
        }
        style={{ transformStyle: isOrbit3D ? "preserve-3d" : undefined }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
