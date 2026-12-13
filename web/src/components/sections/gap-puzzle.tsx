"use client";

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { Plane } from "lucide-react";
import { cn } from "@/lib/utils";
import { gap } from "@/content/home";
import {
  CENTER,
  CONTENT,
  PIECES,
  RING,
  VIEW,
  piecePath,
} from "@/components/sections/puzzle-geometry";

const INK = "#101c3d";
const CENTER_DROP_DELAY = 1.1; // seconds after the puzzle scrolls into view
const CENTER_LIFT = -34; // the middle piece hovers this far above the gap, as if being placed
const CENTER_TILT = -3; // and is tilted a little
const AUTOPLAY_START_MS = 2200;
const AUTOPLAY_STEP_MS = 3500;
const LEAVE_DELAY_MS = 300; // grace time when the mouse moves from one piece to the next

// One caption per problem, plus the hint shown before the tour starts.
const captions = [
  ...gap.problems.map((p) => ({ id: p.id, title: p.title, text: p.solution })),
  { id: "hint", title: "", text: gap.hint },
];

// The big puzzle arc for large screens. Pieces slide in, the IELTS Shikhi AI piece hovers
// above the gap as if it is being placed, and the captions explain how we help with each problem.
export function GapPuzzle() {
  const uid = useId().replace(/:/g, "");
  const reduceMotion = useReducedMotion() ?? false;
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, { once: true, amount: 0.3 });

  const [pointed, setPointed] = useState<number | null>(null); // piece under the mouse or focus
  const [auto, setAuto] = useState(0); // piece chosen by the automatic tour
  const [ready, setReady] = useState(false); // the pieces have arrived
  const leaveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const point = useCallback((index: number) => {
    clearTimeout(leaveTimer.current);
    setPointed(index);
  }, []);

  // When the mouse leaves, wait a moment. If it enters another piece in time, nothing flickers.
  // The tour then continues from this piece, so the caption does not jump to another problem.
  const release = useCallback((index: number) => {
    clearTimeout(leaveTimer.current);
    leaveTimer.current = setTimeout(() => {
      setPointed(null);
      setAuto(index);
    }, LEAVE_DELAY_MS);
  }, []);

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
  const activeCaption = problem ? problem.id : "hint";

  const handlers = (index: number) => ({
    onMouseEnter: () => point(index),
    onMouseLeave: () => release(index),
    onFocus: () => point(index),
    onBlur: () => release(index),
    onClick: () => point(index),
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        point(index);
      }
    },
  });

  const slide = { duration: reduceMotion ? 0 : 0.6, ease: "easeOut" as const };
  const centerHidden = { opacity: 0, y: -190, rotate: -12 };
  const centerPlaced = { opacity: 1, y: CENTER_LIFT, rotate: CENTER_TILT };

  return (
    <div
      ref={wrapRef}
      className="relative left-1/2 mt-10 hidden w-[min(100vw,1360px)] -translate-x-1/2 lg:block"
    >
      <svg
        viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
        role="group"
        aria-label="Six common problems when learning English, and how IELTS Shikhi AI fills each gap"
        className="block h-auto w-full"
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
          <filter id={`${uid}-blur`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="18" />
          </filter>
        </defs>

        {/* The empty gap: a soft glow and a dashed outline that slowly moves */}
        <path
          d={piecePath(CENTER.half, CENTER.left, CENTER.right)}
          fill="#3158c8"
          opacity={0.22}
          filter={`url(#${uid}-blur)`}
        />
        <motion.path
          d={piecePath(CENTER.half, CENTER.left, CENTER.right)}
          fill="rgba(49,88,200,0.07)"
          stroke="#7895e8"
          strokeWidth={2}
          strokeDasharray="7 7"
          animate={reduceMotion ? undefined : { strokeDashoffset: [0, -28] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
        />

        {/* The six problem pieces. They never move once in place, so hovering is smooth. */}
        {PIECES.map((spec, i) => {
          const item = gap.problems[i];
          const Icon = item.icon;
          const active = shown === i;
          const fromEdge = Math.min(i, PIECES.length - 1 - i); // outer pieces arrive first
          const d = piecePath(spec.half, spec.left, spec.right);

          return (
            <g key={item.id} transform={`rotate(${spec.angle} ${RING.cx} ${RING.cy})`}>
              <motion.g
                initial={{ opacity: 0, y: -70 }}
                animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: -70 }}
                transition={{ ...slide, delay: reduceMotion ? 0 : fromEdge * 0.15 }}
              >
                <g
                  role="button"
                  tabIndex={0}
                  aria-label={`${item.title}. ${item.solution}`}
                  className="outline-none"
                  {...handlers(i)}
                >
                  <g filter={`url(#${uid}-soft)`}>
                    <path
                      d={d}
                      fill={`url(#${uid}-g${i})`}
                      stroke="#ffffff"
                      strokeWidth={3}
                      strokeLinejoin="round"
                    />
                  </g>
                  {/* A light deepening of the piece's own color shows which piece the caption is about */}
                  <path
                    d={d}
                    fill={item.colors[0]}
                    className="pointer-events-none transition-opacity duration-300 motion-reduce:transition-none"
                    style={{ opacity: active ? 0.3 : 0 }}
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
                </g>
              </motion.g>
            </g>
          );
        })}

        {/* The IELTS Shikhi AI piece: it drops in, then hovers just above the gap, as if being placed */}
        <motion.g
          initial={centerHidden}
          animate={inView ? centerPlaced : centerHidden}
          transition={
            reduceMotion
              ? { duration: 0 }
              : {
                  y: { type: "spring", stiffness: 120, damping: 14, delay: CENTER_DROP_DELAY },
                  rotate: { type: "spring", stiffness: 120, damping: 14, delay: CENTER_DROP_DELAY },
                  opacity: { duration: 0.25, delay: CENTER_DROP_DELAY },
                }
          }
        >
          {/* A gentle floating motion once it has arrived */}
          <motion.g
            animate={reduceMotion || !inView ? { y: 0 } : { y: [0, -8, 0] }}
            transition={{
              duration: 3.4,
              repeat: Infinity,
              ease: "easeInOut",
              delay: CENTER_DROP_DELAY + 1.4,
            }}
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
        </motion.g>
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

      {/* The caption inside the arc. All captions stay on the page and crossfade, so nothing flickers. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[4%] mx-auto w-[40%] text-center">
        <p className="sr-only" aria-live="polite">
          {problem ? `${problem.title}. ${problem.solution}` : ""}
        </p>
        <div aria-hidden="true" className="relative min-h-28">
          {captions.map((caption) => {
            const on = caption.id === activeCaption;
            return (
              <div
                key={caption.id}
                className={cn(
                  "absolute inset-x-0 top-0 ease-out motion-reduce:translate-y-0 motion-reduce:transition-none",
                  on
                    ? "translate-y-0 opacity-100 transition-[opacity,transform] delay-150 duration-300"
                    : "translate-y-2 opacity-0 transition-[opacity,transform] duration-150",
                )}
              >
                {caption.title && (
                  <p className="font-heading text-sm font-semibold text-primary">{caption.title}</p>
                )}
                <p
                  className={cn(
                    "font-accent text-xl font-medium tracking-wide md:text-2xl",
                    caption.title ? "mt-1.5 text-foreground" : "text-muted-foreground",
                  )}
                >
                  {caption.text}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}