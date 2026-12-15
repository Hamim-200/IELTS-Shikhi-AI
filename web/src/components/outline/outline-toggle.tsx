"use client";

import { motion, useReducedMotion } from "motion/react";
import type { OutlineTrack, OutlineTrackId } from "@/content/outline";
import { cn } from "@/lib/utils";

type OutlineToggleProps = {
  tracks: OutlineTrack[];
  value: OutlineTrackId;
  onChange: (id: OutlineTrackId) => void;
  label: string;
};

// Two-part pill that switches between the tracks. The gradient slides to the chosen side.
export function OutlineToggle({ tracks, value, onChange, label }: OutlineToggleProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative mx-auto w-fit">
      {/* Soft glow under the pill */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-10 -bottom-6 top-6 rounded-full bg-primary/40 blur-2xl"
      />
      <div
        role="group"
        aria-label={label}
        className="relative flex rounded-full bg-white/[0.08] p-1.5 ring-1 ring-white/15 backdrop-blur-md"
      >
        {tracks.map((track) => {
          const selected = track.id === value;
          return (
            <button
              key={track.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(track.id)}
              className={cn(
                "relative isolate h-11 rounded-full px-4 text-sm font-semibold transition-colors sm:h-12 sm:px-7 sm:text-base",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-blue",
                selected ? "text-white" : "text-white/70 hover:text-white",
              )}
            >
              {selected && (
                <motion.span
                  layoutId="outline-toggle-pill"
                  aria-hidden
                  transition={
                    reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }
                  }
                  className="absolute inset-0 -z-10 rounded-full bg-linear-to-r from-royal via-primary to-indigo-500 shadow-lift ring-1 ring-white/20"
                />
              )}
              <span className="sm:hidden">{track.shortLabel}</span>
              <span className="hidden sm:inline">{track.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
