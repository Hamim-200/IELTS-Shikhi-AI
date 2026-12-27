"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Floor, FLOOR_HEIGHT, Roof } from "@/components/sentence-builder/building-art";
import type { Building } from "@/lib/games/sentence-builder/town";
import { FLOORS } from "@/lib/games/sentence-builder/types";

const GROUND = 186;
const MIDDLE = 200;
const ARM = 14;

/** The building site: the crane puts one floor on the building for every sentence. */
export function Site({ type, floors }: { type: Building; floors: number }) {
  const still = useReducedMotion();
  const top = GROUND - floors * FLOOR_HEIGHT;
  const spring = still ? { duration: 0 } : { type: "spring" as const, stiffness: 90, damping: 15 };
  return (
    <svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMax meet" role="img" aria-label={`${type.name}: ${floors} of ${FLOORS} floors built`} className="block h-44 w-full sm:h-60">
      <circle cx="318" cy="52" r="20" fill="#ffd45e" />
      <motion.g fill="#fff" initial={false} animate={still ? undefined : { x: [0, 26, 0] }} transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}>
        <path d="M34 66a12 12 0 0 1 12-12a16 16 0 0 1 30-3a12 12 0 0 1 12 15Z" />
        <path d="M262 92a9 9 0 0 1 9-9a12 12 0 0 1 22-2a9 9 0 0 1 9 11Z" opacity="0.85" />
      </motion.g>
      {/* The town behind the site. */}
      <path d={`M-200 ${GROUND}V150h26v-24h30v16h34v-36h28v44h40v-22h38V${GROUND}ZM404 ${GROUND}V140h-30v-22h-34v30h-26v-14h-26V${GROUND}ZM404 ${GROUND}V120h36v26h30v-40h34v30h40V${GROUND}Z`} fill="#c9b8e6" opacity="0.55" />

      {/* The crane: its hook goes down with every new floor and comes up again. */}
      <g stroke="#e0851a" strokeWidth="3" fill="none">
        <path d={`M104 ${GROUND}V${ARM - 8}M112 ${GROUND}V${ARM - 8}M66 ${ARM}H${MIDDLE + 56}M108 ${ARM - 12}L66 ${ARM}M108 ${ARM - 12}L${MIDDLE + 40} ${ARM}`} />
        <path d={Array.from({ length: 10 }, (_, i) => `M104 ${ARM + 4 + i * 17}l8 17`).join("")} strokeWidth="1.6" />
      </g>
      <rect x="60" y={ARM} width="16" height="13" rx="2" fill="#101c3d" />
      <motion.g key={floors} initial={floors && !still ? { y: 0 } : false} animate={{ y: floors && !still ? [0, Math.max(top - ARM - 24, 0), Math.max(top - ARM - 24, 0), 0] : 0 }} transition={{ duration: 1.5, times: [0, 0.4, 0.55, 1] }}>
        <path d={`M${MIDDLE} -200V${ARM + 16}`} stroke="#101c3d" strokeWidth="1.6" />
        <path d={`M${MIDDLE} ${ARM + 14}v4a4 4 0 1 1 -4 4`} stroke="#101c3d" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      </motion.g>
      <path d={`M${MIDDLE - 9} ${ARM - 4}h18v7h-18Z`} fill="#101c3d" />

      <g transform={`translate(${MIDDLE} ${GROUND})`}>
        {/* Where the next floor goes. */}
        {floors < FLOORS && <rect x={-type.width / 2} y={-(floors + 1) * FLOOR_HEIGHT} width={type.width} height={FLOOR_HEIGHT} fill="#fff" fillOpacity="0.45" stroke="#101c3d" strokeOpacity="0.6" strokeWidth="1.6" strokeDasharray="5 5" />}
        <AnimatePresence initial={false}>
          {Array.from({ length: floors }, (_, floor) => (
            <motion.g key={floor} initial={still ? false : { y: -190 }} animate={{ y: 0 }} transition={spring}>
              <Floor type={type} floor={floor} lit />
            </motion.g>
          ))}
          {floors === FLOORS && (
            <motion.g key="roof" initial={still ? false : { y: -FLOORS * FLOOR_HEIGHT - 90 }} animate={{ y: -FLOORS * FLOOR_HEIGHT }} transition={{ ...spring, ...(!still && { delay: 0.5 }) }}>
              <Roof type={type} flag={false} />
            </motion.g>
          )}
        </AnimatePresence>
      </g>
      <rect x="-300" y={GROUND} width="1000" height="20" fill="#7cc576" />
    </svg>
  );
}
