"use client";

import { motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import type { DailyWord } from "@/lib/word-of-day/day";

/** Today's word, its Bangla meaning and one sentence. A click anywhere on the card closes it. */
export function WordCard({ word, onClose }: { word: DailyWord; onClose: () => void }) {
  const still = useReducedMotion();
  return (
    <div role="dialog" aria-label="Word of the day" onClick={onClose} className="relative cursor-pointer overflow-hidden rounded-3xl bg-card pb-6 pt-7 text-foreground shadow-lift ring-1 ring-border">
      {/* The highlighter stroke: it comes in from the edge and holds the word. */}
      <p className="relative inline-block py-1 pl-6 pr-6 font-heading text-[1.375rem] font-bold leading-tight text-navy">
        <motion.span
          aria-hidden="true"
          initial={still ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.38, delay: 0.15, ease: [0.2, 0.7, 0.2, 1] }}
          className="absolute inset-0 origin-left bg-highlight [clip-path:polygon(0_0,100%_0,calc(100%-0.55rem)_100%,0_100%)]"
        />
        <span lang="en" className="relative">{word.word}</span>
      </p>
      <p lang="bn" className="px-6 pt-3 text-lg font-semibold text-primary">{word.meaningBn}</p>
      <p lang="en" className="px-6 pt-1 text-[15px] leading-snug text-muted-foreground">{word.example}</p>
      <button
        type="button"
        aria-label="Close the word of the day"
        className="absolute right-3 top-3 grid size-10 place-items-center rounded-full text-muted-foreground outline-none transition hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X className="size-5" aria-hidden="true" />
      </button>
    </div>
  );
}
