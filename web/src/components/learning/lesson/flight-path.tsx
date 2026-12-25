"use client";

import { motion, useReducedMotion } from "motion/react";
import { Plane } from "lucide-react";

type Props = {
  current: number;
  total: number;
  /** The furthest step reached. The learner can go back to any step up to here. */
  reached: number;
  onGo: (step: number) => void;
};

/** Lesson progress as a flight: one waypoint per step, with the plane at the current one. */
export function FlightPath({ current, total, reached, onGo }: Props) {
  const still = useReducedMotion();
  const place = (step: number) => (step / (total - 1)) * 100;
  return (
    <nav aria-label="Lesson steps" className="px-3 sm:px-4">
      <div className="relative h-8">
        <div className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-white/20" />
        <motion.div className="absolute left-0 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-linear-to-r from-soft-blue to-highlight" initial={false} animate={{ width: `${place(current)}%` }} transition={still ? { duration: 0 } : { type: "spring", stiffness: 90, damping: 18 }} />
        {Array.from({ length: total }, (_, step) => (
          <button
            key={step}
            type="button"
            disabled={step > reached || step === current}
            onClick={() => onGo(step)}
            aria-label={`Step ${step + 1} of ${total}`}
            aria-current={step === current ? "step" : undefined}
            style={{ left: `${place(step)}%` }}
            className="group absolute top-0 grid h-8 w-5 -translate-x-1/2 place-items-center outline-none"
          >
            <span className={`block rounded-full transition-all group-focus-visible:ring-2 group-focus-visible:ring-white ${step <= reached ? "size-2.5 bg-highlight group-enabled:group-hover:size-3.5" : "size-2 bg-white/30"}`} />
          </button>
        ))}
        <motion.span aria-hidden="true" className="pointer-events-none absolute top-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-navy shadow-lift" initial={false} animate={{ left: `${place(current)}%` }} transition={still ? { duration: 0 } : { type: "spring", stiffness: 90, damping: 14 }}>
          <Plane className="size-4 rotate-45" />
        </motion.span>
      </div>
    </nav>
  );
}
