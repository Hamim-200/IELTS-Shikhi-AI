"use client";

import { motion, useReducedMotion } from "motion/react";
import { FLOOR_HEIGHT, WholeBuilding } from "@/components/sentence-builder/building-art";
import { BUILDINGS } from "@/lib/games/sentence-builder/town";
import { FLOORS } from "@/lib/games/sentence-builder/types";

/** Buildings in one block. Two blocks make a street on phones, three on wider screens. */
const PER_BLOCK = 2;
const PLOT = 132;
const HEIGHT = 208;
const GROUND = 188;

/** The player's town. Empty plots show what comes next. fresh: the last building was just finished, so it rises. */
export function Town({ town, fresh }: { town: boolean[]; fresh?: boolean }) {
  const still = useReducedMotion();
  // A full town stays in view until the next building starts a new one.
  const start = Math.floor(Math.max(town.length - 1, 0) / BUILDINGS.length) * BUILDINGS.length;
  const built = town.slice(start);
  const newest = fresh ? built.length - 1 : -1;
  const blocks = Array.from({ length: BUILDINGS.length / PER_BLOCK }, (_, i) => BUILDINGS.slice(i * PER_BLOCK, (i + 1) * PER_BLOCK));
  return (
    <div className="overflow-hidden rounded-3xl bg-[linear-gradient(#bfe2ff,#ffe3ea)] shadow-lift">
      <div className="grid grid-cols-2 sm:grid-cols-3">
        {blocks.map((block, s) => (
          <svg key={s} viewBox={`0 0 ${PLOT * PER_BLOCK} ${HEIGHT}`} role="img" aria-label={`${block.map((type, i) => `${type.name}, ${s * PER_BLOCK + i < built.length ? "built" : "not built yet"}`).join("; ")}`} className="block w-full">
            {block.map((type, i) => {
              const number = s * PER_BLOCK + i;
              const at = { x: PLOT * (i + 0.5), y: GROUND - 6 };
              if (number >= built.length) {
                const next = number === built.length;
                return (
                  <g key={type.name} transform={`translate(${at.x} ${at.y})`} fill={next ? "#fff" : "none"} fillOpacity="0.5" stroke="#101c3d" strokeOpacity={next ? 0.75 : 0.25} strokeWidth="2" strokeDasharray="6 6">
                    <rect x={-type.width / 2} y={-FLOORS * FLOOR_HEIGHT} width={type.width} height={FLOORS * FLOOR_HEIGHT} rx="3" />
                    {next && <text y={-FLOORS * FLOOR_HEIGHT * 0.5} textAnchor="middle" fontSize="15" fontWeight="700" fill="#101c3d" fillOpacity="1" stroke="none">Next</text>}
                  </g>
                );
              }
              return (
                <g key={type.name} transform={`translate(${at.x} ${at.y})`}>
                  <motion.g initial={number === newest && !still ? { y: 190 } : false} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 60, damping: 11, delay: 0.4 }}>
                    <WholeBuilding type={type} flag={built[number]} />
                  </motion.g>
                </g>
              );
            })}
            {/* In front of the buildings, so a new one comes up from behind the grass. */}
            <rect y={GROUND - 7} width="100%" height="7" fill="#7cc576" />
            <rect y={GROUND} width="100%" height={HEIGHT - GROUND} fill="#48506e" />
            <path d={`M0 ${GROUND + 10}H${PLOT * PER_BLOCK}`} stroke="#fff" strokeWidth="2" strokeDasharray="12 12" />
          </svg>
        ))}
      </div>
    </div>
  );
}
