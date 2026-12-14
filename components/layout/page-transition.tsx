"use client";

import { LazyMotion, MotionConfig, m } from "motion/react";

const loadFeatures = () => import("motion/react").then((mod) => mod.domAnimation);

export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadFeatures} strict>
        <m.div initial={{ y: 14 }} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 420, damping: 36 }}>
          {children}
        </m.div>
      </LazyMotion>
    </MotionConfig>
  );
}