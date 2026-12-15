"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";
import { List, Plane } from "lucide-react";
import { cn } from "@/lib/utils";
import { scrollToSection, type OutlineRow } from "./outline-rows";

// Layout of the line. Every row has the same height, so no measuring is needed.
const ROW = 36; // px per row
const X = { phase: 8, step: 24 }; // x position of the line for each row type
const BEND = ROW * 0.3; // how early the line starts to bend between levels

type OutlineTocProps = {
  title: string;
  rows: OutlineRow[];
  active: number;
};

// "On this page" list with a line that is solid up to the current row and dashed after it.
// A plane marks the current row and flies down as the reader scrolls.
export function OutlineToc({ title, rows, active }: OutlineTocProps) {
  const reduceMotion = useReducedMotion();
  const clipId = useId();

  const points = rows.map((row, i) => ({ x: X[row.kind], y: i * ROW + ROW / 2 }));
  const path = points
    .map((p, i) => {
      if (i === 0) return `M ${p.x} ${p.y}`;
      const prev = points[i - 1];
      if (prev.x === p.x) return `L ${p.x} ${p.y}`;
      return `L ${prev.x} ${prev.y + BEND} L ${p.x} ${p.y - BEND} L ${p.x} ${p.y}`;
    })
    .join(" ");

  const height = rows.length * ROW;
  const current = points[Math.min(active, points.length - 1)] ?? { x: X.phase, y: ROW / 2 };
  const transition = reduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 140, damping: 22 };

  return (
    <nav aria-label={title} className="text-sm">
      <p className="mb-4 flex items-center gap-2 font-medium text-white/70">
        <List className="size-4" aria-hidden />
        {title}
      </p>

      <div className="relative" style={{ height }}>
        <svg
          aria-hidden
          width={40}
          height={height}
          className="pointer-events-none absolute left-0 top-0 overflow-visible"
        >
          <defs>
            <clipPath id={clipId}>
              <motion.rect
                x={-10}
                y={0}
                width={60}
                initial={false}
                animate={{ height: current.y }}
                transition={transition}
              />
            </clipPath>
          </defs>

          {/* The whole route, dashed */}
          <path
            d={path}
            fill="none"
            strokeWidth={1.5}
            strokeDasharray="4 5"
            className="stroke-white/25"
          />
          {/* The part already travelled, solid */}
          <path
            d={path}
            fill="none"
            strokeWidth={1.5}
            clipPath={`url(#${clipId})`}
            className="stroke-white/80"
          />

          {points.map((p, i) =>
            i === active ? null : (
              <circle
                key={rows[i].id}
                cx={p.x}
                cy={p.y}
                r={3.5}
                strokeWidth={1.5}
                className={cn(
                  "transition-colors duration-300",
                  i < active ? "fill-white/80 stroke-white/80" : "fill-navy stroke-white/35",
                )}
              />
            ),
          )}
        </svg>

        {/* The plane, pointing down the route */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 grid size-6 place-items-center"
          initial={false}
          animate={{ x: current.x - 12, y: current.y - 12 }}
          transition={transition}
        >
          <Plane className="size-5 rotate-135 fill-white text-white drop-shadow-[0_0_8px_rgba(120,149,232,0.9)]" />
        </motion.div>

        <ol>
          {rows.map((row, i) => (
            <li key={row.id} style={{ height: ROW }}>
              <a
                href={`#${row.id}`}
                onClick={(event) => {
                  event.preventDefault();
                  scrollToSection(row.id);
                }}
                aria-current={i === active ? "location" : undefined}
                className={cn(
                  "flex h-full items-center truncate rounded-md pr-2 transition-colors duration-300",
                  "focus-visible:outline-2 focus-visible:outline-soft-blue",
                  row.kind === "phase" ? "pl-6" : "pl-10",
                  i === active
                    ? "font-semibold text-white"
                    : i < active
                      ? "text-white/70 hover:text-white"
                      : "text-white/45 hover:text-white/80",
                  row.kind === "phase" && i !== active && "font-medium",
                )}
              >
                {row.title}
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
