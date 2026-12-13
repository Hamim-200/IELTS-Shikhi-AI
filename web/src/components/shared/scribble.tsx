"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

// A hand-drawn underline that draws itself when it scrolls into view.
// Set its color with a text color class, for example "text-indigo-500".
export function Scribble({ className }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduceMotion = useReducedMotion() ?? false;

  const draw = (delay: number) => ({
    animate: { pathLength: inView ? 1 : 0, opacity: inView ? 1 : 0 },
    transition: {
      pathLength: { duration: reduceMotion ? 0 : 0.7, delay: reduceMotion ? 0 : delay, ease: "easeInOut" as const },
      opacity: { duration: 0.01, delay: reduceMotion ? 0 : delay },
    },
  });

  return (
    <svg
      ref={ref}
      aria-hidden="true"
      viewBox="0 0 300 18"
      fill="none"
      preserveAspectRatio="none"
      className={className}
    >
      <motion.path
        d="M4 11 C 60 3, 120 15, 180 8 S 262 10, 296 5"
        stroke="currentColor"
        strokeWidth={3.5}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0, opacity: 0 }}
        {...draw(0.5)}
      />
      <motion.path
        d="M40 15 C 110 10, 170 16, 240 11"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0, opacity: 0 }}
        {...draw(1.1)}
      />
    </svg>
  );
}