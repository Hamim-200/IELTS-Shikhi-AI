"use client";

import { motion, useReducedMotion } from "motion/react";
import { MotifArt, Patch } from "@/components/vocab-match/patch";
import { MOTIFS } from "@/lib/games/vocab-match/motifs";
import { cn } from "@/lib/utils";

/** The quilt being sewn: one square for each finished set. fresh: the last patch was just made, so it flies in. */
export function Quilt({ patches, fresh }: { patches: boolean[]; fresh?: boolean }) {
  const still = useReducedMotion();
  // A full quilt stays in view until the next patch starts a new one.
  const start = Math.floor(Math.max(patches.length - 1, 0) / MOTIFS.length) * MOTIFS.length;
  const sewn = patches.slice(start);
  return (
    <ol className={cn("grid grid-cols-4 gap-1.5 rounded-2xl bg-[#083537] p-2.5 text-white shadow-lift outline-2 -outline-offset-[7px] outline-dashed outline-[#ffc233]/70 sm:gap-2 sm:p-4", !fresh && "sm:grid-cols-6")}>
      {MOTIFS.map((motif, i) => {
        const has = i < sewn.length;
        const isNew = fresh && i === sewn.length - 1;
        return (
          <li key={motif.name} aria-label={`${motif.name}, ${!has ? "not sewn yet" : sewn[i] ? "sewn with gold thread" : "sewn"}`} className={isNew ? "z-10" : undefined}>
            {has ? (
              <motion.span
                className="block"
                initial={isNew && !still ? { scale: 3, rotate: -25, opacity: 0 } : false}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 180, damping: 15, delay: 0.4 }}
              >
                <Patch motif={motif} index={i} gold={sewn[i]} className={isNew ? "ring-4 ring-white" : undefined} />
              </motion.span>
            ) : (
              <span className={`grid aspect-square place-items-center rounded-lg border-2 border-dashed ${i === sewn.length ? "border-white/60 text-white/60" : "border-white/20 text-white/20"}`}>
                <MotifArt motif={motif} chalk className="size-[72%]" />
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
