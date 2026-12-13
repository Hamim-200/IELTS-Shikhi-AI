"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Plane } from "lucide-react";
import { gap } from "@/content/home";
import {
  CENTER,
  CONTENT,
  PIECES,
  RING,
  SLOT,
  VIEW,
  piecePath,
} from "@/components/sections/puzzle-geometry";

const INK = "#101c3d";
const CENTER_DROP_DELAY = 1.1; // seconds after the puzzle scrolls into view
const AUTOPLAY_START_MS = 2600;
const AUTOPLAY_STEP_MS = 3500;

// The big puzzle arc for large screens. Pieces slide in, the IELTS Shikhi AI piece drops into
// the gap, and the captions below cycle through how we help with each problem.
export function GapPuzzle() {
  const uid = useId().replace(/:/g, "");
  const reduceMotion = useReducedMotion() ?? false;
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, { once: true, amount: 0.3 });

  const [pointed, setPointed] = useState<number | null>(null); // piece under the mouse or focus
  const [auto, setAuto] = useState(0); // piece chosen by the automatic tour
  const [ready, setReady] = useState(false); // the center piece has landed

  useEffect(() => {
    if (!inView) return;
    const timer = setTimeout(() => setReady(true), AUTOPLAY_START_MS);
    return () => clearTimeout(timer);
  }, [inView]);

  // Automatic tour: show each problem in turn, unless the visitor is pointing at one.
  useEffect(() => {
    if (!ready || reduceMotion || pointed !== null) return;
    const timer = setInterval(() => setAuto((i) => (i + 1) % gap.problems.length), AUTOPLAY_STEP_MS);
    return () => clearInterval(timer);
  }, [ready, reduceMotion, pointed]);

  const shown = pointed ?? (ready && !reduceMotion ? auto : null);
  const problem = shown === null ? null : gap.problems[shown];

  const select = (index: number) => ({
    onMouseEnter: () => setPointed(index),
    onMouseLeave: () => setPointed(null),
    onFocus: () => setPointed(index),
    onBlur: () => setPointed(null),
    onClick: () => setPointed(index),
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setPointed(index);
      }
    },
  });

  const slide = { duration: reduceMotion ? 0 : 0.6, ease: "easeOut" as const };

  return (
    <div
      ref={wrapRef}
      className="relative left-1/2 mt-10 hidden w-[min(100vw,1360px)] -translate-x-1/2 lg:block"
    >
      <svg
        viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
        role="group"
        aria-label="Six common problems when learning English, and how IELTS Shikhi AI fills each gap"
        className="block h-auto w-full overflow-visible"
      >
        <defs>
          {gap.problems.map((p, i) => (
            <linearGradient key={p.id} id={`${uid}-g${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={p.colors[1]} />
              <stop offset="1" stopColor={p.colors[0]} />
            </linearGradient>
          ))}
          <linearGradient id={`${uid}-center`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#4a6fe3" />
            <stop offset="1" stopColor="#2449a5" />
          </linearGradient>
          <filter id={`${uid}-soft`} x="-20%" y="-20%" width="140%" height="150%">
            <feDropShadow dx="0" dy="8" stdDeviation="9" floodColor="#101c3d" floodOpacity="0.14" />
          </filter>
          <filter id={`${uid}-glow`} x="-30%" y="-30%" width="160%" height="170%">
            <feDropShadow dx="0" dy="12" stdDeviation="14" floodColor="#3158c8" floodOpacity="0.5" />
          </filter>
        </defs>

        {/* The empty gap, shown until the middle piece lands */}
        <path
          d={piecePath(CENTER.half, CENTER.left, CENTER.right)}
          fill="rgba(49,88,200,0.05)"
          stroke="#7895e8"
          strokeWidth={2}
          strokeDasharray="7 7"
        />

        {/* The six problem pieces */}
        {PIECES.map((spec, i) => {
          const item = gap.problems[i];
          const Icon = item.icon;
          const active = shown === i;
          const fromEdge = Math.min(i, PIECES.length - 1 - i); // outer pieces arrive first

          return (
            <g key={item.id} transform={`rotate(${spec.angle} ${RING.cx} ${RING.cy})`}>
              <motion.g
                initial={{ opacity: 0, y: -70 }}
                animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: -70 }}
                transition={{ ...slide, delay: reduceMotion ? 0 : fromEdge * 0.15 }}
              >
                <motion.g
                  role="button"
                  tabIndex={0}
                  aria-label={`${item.title}. ${item.solution}`}
                  animate={{ y: active ? -14 : 0 }}
                  transition={{ type: "spring", stiffness: 320, damping: 22 }}
                  className="cursor-pointer outline-none"
                  filter={`url(#${uid}-soft)`}
                  {...select(i)}
                >
                  <path
                    d={piecePath(spec.half, spec.left, spec.right)}
                    fill={`url(#${uid}-g${i})`}
                    stroke={active ? "#7895e8" : "#ffffff"}
                    strokeWidth={active ? 4 : 3}
                    strokeLinejoin="round"
                    className="transition-[stroke,stroke-width] duration-200"
                  />
                  <Icon
                    x={RING.cx - CONTENT.iconSize / 2}
                    y={CONTENT.iconTop}
                    width={CONTENT.iconSize}
                    height={CONTENT.iconSize}
                    stroke={INK}
                    strokeWidth={1.7}
                  />
                  {item.lines.map((line, lineIndex) => (
                    <text
                      key={line}
                      x={RING.cx}
                      y={CONTENT.textTop + lineIndex * CONTENT.lineHeight}
                      textAnchor="middle"
                      fontSize={19}
                      fontWeight={700}
                      fill={INK}
                      className="font-heading"
                    >
                      {line}
                    </text>
                  ))}
                </motion.g>
              </motion.g>
            </g>
          );
        })}

        {/* The IELTS Shikhi AI piece drops into the gap */}
        <motion.g
          initial={{ opacity: 0, y: -190, rotate: -12 }}
          animate={inView ? { opacity: 1, y: 0, rotate: 0 } : { opacity: 0, y: -190, rotate: -12 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : {
                  y: { type: "spring", stiffness: 140, damping: 13, delay: CENTER_DROP_DELAY },
                  rotate: { type: "spring", stiffness: 140, damping: 13, delay: CENTER_DROP_DELAY },
                  opacity: { duration: 0.25, delay: CENTER_DROP_DELAY },
                }
          }
          filter={`url(#${uid}-glow)`}
        >
          <path
            d={piecePath(CENTER.half, CENTER.left, CENTER.right)}
            fill={`url(#${uid}-center)`}
            stroke="#ffffff"
            strokeWidth={3}
            strokeLinejoin="round"
          />
          <Plane
            x={RING.cx - 18}
            y={CONTENT.iconTop - 6}
            width={36}
            height={36}
            stroke="#ffffff"
            strokeWidth={1.8}
          />
          <text
            x={RING.cx}
            y={CONTENT.textTop + 14}
            textAnchor="middle"
            fontSize={36}
            fontWeight={800}
            fill="#ffffff"
            className="font-heading"
          >
            {gap.bridge.title}
          </text>
          <text
            x={RING.cx}
            y={CONTENT.textTop + 46}
            textAnchor="middle"
            fontSize={23}
            fontWeight={700}
            fill="#dbe4ff"
            className="font-heading"
          >
            {gap.bridge.subtitle}
          </text>
        </motion.g>

        {/* A ripple when the piece clicks into place */}
        {!reduceMotion && (
          <motion.circle
            cx={SLOT.x}
            cy={SLOT.y}
            fill="none"
            stroke="#3158c8"
            strokeWidth={2}
            initial={{ r: 30, opacity: 0 }}
            animate={inView ? { r: [30, 280], opacity: [0.55, 0] } : { r: 30, opacity: 0 }}
            transition={{ duration: 1.2, delay: CENTER_DROP_DELAY + 0.75, ease: "easeOut" }}
          />
        )}
      </svg>

      {/* Soft fades so the arc melts into the page at the edges and bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-linear-to-r from-card to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-linear-to-l from-card to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-card to-transparent"
      />

      {/* The caption inside the arc: how we help with the problem that is in focus */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[4%] mx-auto w-[40%] text-center">
        <div aria-live="polite" className="min-h-28">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={problem ? problem.id : "hint"}
              initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduceMotion ? 0 : -10 }}
              transition={{ duration: reduceMotion ? 0 : 0.25 }}
            >
              {problem ? (
                <>
                  <p className="font-heading text-sm font-semibold text-primary">{problem.title}</p>
                  <p className="mt-1.5 font-accent text-xl font-medium tracking-wide text-foreground md:text-2xl">
                    {problem.solution}
                  </p>
                </>
              ) : (
                <p className="font-accent text-xl font-medium tracking-wide text-muted-foreground">
                  {gap.hint}
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}