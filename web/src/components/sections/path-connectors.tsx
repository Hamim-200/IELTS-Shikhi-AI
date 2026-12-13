"use client";

import { useId } from "react";
import { motion } from "motion/react";
import type { TrackId } from "@/content/home";

export type Point = { x: number; y: number };

// Where things are on the page, measured in pixels from the top-left of the diagram.
export type Geometry = {
  width: number;
  height: number;
  startBottom: Point;
  foundationTop: Point;
  foundationBottom: Point;
  tracksTop: Record<TrackId, Point>;
  tracksBottom: Record<TrackId, Point>;
  goalTop: Point;
};

// When each part appears, in seconds after the diagram scrolls into view.
export const TIMING = {
  desktop: {
    stem1: { delay: 0.2, duration: 0.5 },
    foundation: 0.5,
    stem2: { delay: 1.1, duration: 0.3 },
    split: { delay: 1.35, duration: 0.8 },
    tracks: [1.7, 1.85],
    merge: { delay: 2.4, duration: 0.8 },
    goal: 3.0,
    pulsesAt: 3.6,
  },
  // On small screens there are no drawn lines, so everything appears sooner.
  compact: { foundation: 0.3, tracks: [0.6, 0.75], goal: 1.0 },
} as const;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

// Builds the SVG path strings for every line in the diagram.
export function buildPaths(geo: Geometry) {
  const { startBottom, foundationTop, foundationBottom: fb, tracksTop, tracksBottom, goalTop } = geo;

  const splitGap = tracksTop.basic.y - fb.y;
  const r1 = clamp(splitGap / 2 - 4, 6, 22);
  const mid1 = fb.y + splitGap / 2;

  const mergeGap = goalTop.y - tracksBottom.basic.y;
  const r2 = clamp(mergeGap / 2 - 4, 6, 22);
  const mid2 = tracksBottom.basic.y + mergeGap / 2;

  // dir: -1 = branch goes left, 1 = branch goes right
  const splitBody = (to: Point, dir: 1 | -1) =>
    `Q ${fb.x} ${mid1} ${fb.x + dir * r1} ${mid1} H ${to.x - dir * r1} Q ${to.x} ${mid1} ${to.x} ${mid1 + r1} V ${to.y}`;
  const merge = (from: Point, dir: 1 | -1) =>
    `M ${from.x} ${from.y} V ${mid2 - r2} Q ${from.x} ${mid2} ${from.x + dir * r2} ${mid2} H ${goalTop.x - dir * r2} Q ${goalTop.x} ${mid2} ${goalTop.x} ${mid2 + r2} V ${goalTop.y}`;

  const branchStart = `M ${fb.x} ${mid1 - r1}`;
  const flowStart = `M ${fb.x} ${fb.y} V ${mid1 - r1}`;

  return {
    stem1: `M ${startBottom.x} ${startBottom.y} V ${foundationTop.y}`,
    stem2: `${flowStart}`,
    split: {
      basic: `${branchStart} ${splitBody(tracksTop.basic, -1)}`,
      ielts: `${branchStart} ${splitBody(tracksTop.ielts, 1)}`,
    },
    merge: { basic: merge(tracksBottom.basic, 1), ielts: merge(tracksBottom.ielts, -1) },
    // Full paths that the glowing dots travel along.
    flow: {
      basic: `${flowStart} ${splitBody(tracksTop.basic, -1)}`,
      ielts: `${flowStart} ${splitBody(tracksTop.ielts, 1)}`,
    },
  };
}

const COLORS = {
  stem: ["#7895e8", "#818cf8"],
  basic: ["#818cf8", "#2dd4bf"],
  ielts: ["#818cf8", "#60a5fa"],
  mergeBasic: ["#2dd4bf", "#f5a524"],
  mergeIelts: ["#60a5fa", "#f5a524"],
} as const;

type LineProps = {
  d: string;
  gradient: string;
  show: boolean;
  delay: number;
  duration: number;
  /** The line is faded because another line is highlighted. */
  dim?: boolean;
  /** The line is highlighted. */
  glow?: boolean;
};

// One line that draws itself, with a soft glow underneath.
function Line({ d, gradient, show, delay, duration, dim = false, glow = false }: LineProps) {
  const transition = { duration, delay, ease: "easeInOut" as const };
  const animate = { pathLength: show ? 1 : 0 };

  return (
    <g className="transition-opacity duration-300" style={{ opacity: dim ? 0.25 : 1 }}>
      <motion.path
        d={d}
        fill="none"
        stroke={`url(#${gradient})`}
        strokeWidth={7}
        initial={{ pathLength: 0 }}
        animate={animate}
        transition={transition}
        className="transition-opacity duration-300"
        style={{ filter: "blur(5px)", opacity: glow ? 0.55 : 0.14 }}
      />
      <motion.path
        d={d}
        fill="none"
        stroke={`url(#${gradient})`}
        initial={{ pathLength: 0 }}
        animate={animate}
        transition={transition}
        className="transition-[stroke-width] duration-300"
        style={{ strokeWidth: glow ? 2.5 : 1.75 }}
      />
    </g>
  );
}

// A small glowing dot that travels along a path again and again.
function Pulse({ d, color, dur, begin }: { d: string; color: string; dur: string; begin: string }) {
  return (
    <circle r="3.5" fill="#ffffff" opacity="0" style={{ filter: `drop-shadow(0 0 6px ${color})` }}>
      <animateMotion dur={dur} begin={begin} repeatCount="indefinite" path={d} />
      <animate
        attributeName="opacity"
        values="0;1;1;0"
        keyTimes="0;0.12;0.85;1"
        dur={dur}
        begin={begin}
        repeatCount="indefinite"
      />
    </circle>
  );
}

type Props = {
  geo: Geometry;
  /** True once the diagram has scrolled into view. */
  show: boolean;
  /** True when the traveling dots should run. */
  pulsing: boolean;
  /** The track the visitor is pointing at, if any. */
  active: TrackId | null;
};

// The animated lines between the cards. Only used on large screens.
export function PathConnectors({ geo, show, pulsing, active }: Props) {
  const uid = useId().replace(/:/g, "");
  const paths = buildPaths(geo);
  const t = TIMING.desktop;
  const { foundationBottom: fb, startBottom, tracksTop, goalTop } = geo;

  const grad = (name: string) => `${uid}-${name}`;
  const dimmed = (id: TrackId) => active !== null && active !== id;

  const gradients: { name: string; colors: readonly [string, string]; from: Point; to: Point }[] = [
    { name: "stem", colors: COLORS.stem, from: startBottom, to: { x: startBottom.x, y: geo.foundationTop.y } },
    { name: "stem2", colors: COLORS.stem, from: fb, to: { x: fb.x, y: fb.y + 40 } },
    { name: "basic", colors: COLORS.basic, from: fb, to: tracksTop.basic },
    { name: "ielts", colors: COLORS.ielts, from: fb, to: tracksTop.ielts },
    { name: "mbasic", colors: COLORS.mergeBasic, from: geo.tracksBottom.basic, to: goalTop },
    { name: "mielts", colors: COLORS.mergeIelts, from: geo.tracksBottom.ielts, to: goalTop },
  ];

  return (
    <svg
      aria-hidden="true"
      width={geo.width}
      height={geo.height}
      className="pointer-events-none absolute left-0 top-0 hidden overflow-visible lg:block"
    >
      <defs>
        {gradients.map((g) => (
          <linearGradient
            key={g.name}
            id={grad(g.name)}
            gradientUnits="userSpaceOnUse"
            x1={g.from.x}
            y1={g.from.y}
            x2={g.to.x}
            y2={g.to.y + 0.001}
          >
            <stop offset="0" stopColor={g.colors[0]} />
            <stop offset="1" stopColor={g.colors[1]} />
          </linearGradient>
        ))}
      </defs>

      <Line d={paths.stem1} gradient={grad("stem")} show={show} {...t.stem1} />
      <Line d={paths.stem2} gradient={grad("stem2")} show={show} {...t.stem2} />
      <Line
        d={paths.split.basic}
        gradient={grad("basic")}
        show={show}
        {...t.split}
        dim={dimmed("basic")}
        glow={active === "basic"}
      />
      <Line
        d={paths.split.ielts}
        gradient={grad("ielts")}
        show={show}
        {...t.split}
        dim={dimmed("ielts")}
        glow={active === "ielts"}
      />
      <Line
        d={paths.merge.basic}
        gradient={grad("mbasic")}
        show={show}
        {...t.merge}
        dim={dimmed("basic")}
        glow={active === "basic"}
      />
      <Line
        d={paths.merge.ielts}
        gradient={grad("mielts")}
        show={show}
        {...t.merge}
        dim={dimmed("ielts")}
        glow={active === "ielts"}
      />

      {/* End dots */}
      {[
        { key: "start", at: startBottom, color: "#ffffff", delay: 0.2 },
        { key: "basic", at: tracksTop.basic, color: "#2dd4bf", delay: t.split.delay + t.split.duration },
        { key: "ielts", at: tracksTop.ielts, color: "#60a5fa", delay: t.split.delay + t.split.duration },
        { key: "goal", at: goalTop, color: "#f5a524", delay: t.merge.delay + t.merge.duration },
      ].map((dot) => (
        <motion.circle
          key={dot.key}
          cx={dot.at.x}
          cy={dot.at.y}
          r={4}
          fill={dot.color}
          initial={{ opacity: 0 }}
          animate={{ opacity: show ? 1 : 0 }}
          transition={{ duration: 0.3, delay: dot.delay }}
        />
      ))}

      {pulsing && (
        <>
          <Pulse d={paths.stem1} color="#7895e8" dur="1.8s" begin="0s" />
          <Pulse d={paths.flow.basic} color="#2dd4bf" dur={active === "basic" ? "1.6s" : "3s"} begin="0s" />
          <Pulse d={paths.flow.ielts} color="#60a5fa" dur={active === "ielts" ? "1.6s" : "3s"} begin="0.9s" />
          <Pulse d={paths.merge.basic} color="#f5a524" dur={active === "basic" ? "1.6s" : "3s"} begin="0.4s" />
          <Pulse d={paths.merge.ielts} color="#f5a524" dur={active === "ielts" ? "1.6s" : "3s"} begin="1.3s" />
        </>
      )}
    </svg>
  );
}