"use client";

import type { Ref } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, CircleCheck, Flag, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import type { FoundationStep, Track, TrackId } from "@/content/home";

type RevealOptions = { show: boolean; delay: number; reduce: boolean };

// Fade-and-rise animation that plays when `show` becomes true.
export function reveal({ show, delay, reduce }: RevealOptions) {
  const hidden = { opacity: 0, y: reduce ? 0 : 24 };
  return {
    initial: hidden,
    animate: show ? { opacity: 1, y: 0 } : hidden,
    transition: { duration: reduce ? 0 : 0.6, delay: reduce ? 0 : delay, ease: "easeOut" as const },
  };
}

type CardProps = RevealOptions & { ref?: Ref<HTMLDivElement> };

// Where the start button at the top of the diagram goes: the level check page.
const START_HREF = "/level-check";

// The start button at the top of the diagram.
export function StartNode({ label, ref, ...options }: CardProps & { label: string }) {
  return (
    <motion.div ref={ref} {...reveal(options)} className="relative">
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 rounded-lg bg-soft-blue/40 blur-xl motion-safe:animate-pulse"
      />
      <Link
        href={START_HREF}
        className="relative inline-flex items-center gap-2.5 rounded-lg border border-white/20 bg-linear-to-r from-primary to-royal px-7 py-3.5 font-heading text-base font-semibold text-white shadow-lift outline-none transition-transform hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-soft-blue focus-visible:ring-offset-2 focus-visible:ring-offset-navy sm:text-lg"
      >
        <Flag className="size-4" aria-hidden="true" />
        {label}
      </Link>
    </motion.div>
  );
}

// The shared first stages (1 to 4).
export function FoundationCard({
  title,
  badge,
  steps,
  ref,
  ...options
}: CardProps & { title: string; badge: string; steps: FoundationStep[] }) {
  return (
    <motion.div
      ref={ref}
      {...reveal(options)}
      className="relative rounded-3xl border border-indigo-400/25 bg-linear-to-br from-indigo-500/20 via-indigo-500/[0.07] to-transparent p-5 backdrop-blur-sm sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-heading text-xl font-semibold">{title}</h3>
        <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/80">
          {badge}
        </span>
      </div>
      <ul className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 lg:grid-cols-4">
        {steps.map(({ label, icon: Icon }) => (
          <li key={label} className="flex items-center gap-3 bg-navy px-4 py-4 text-sm font-medium">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-indigo-400/15 text-indigo-300">
              <Icon className="size-4" aria-hidden="true" />
            </span>
            {label}
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

// Colors for each track. Full class names are written out so Tailwind can find them.
const accents: Record<
  TrackId,
  { card: string; tile: string; badge: string; marker: string }
> = {
  basic: {
    card: "border-teal-400/25 bg-linear-to-br from-teal-500/20 via-teal-500/[0.06] to-transparent hover:border-teal-300/60 hover:shadow-[0_0_70px_-24px_rgba(45,212,191,0.65)]",
    tile: "bg-teal-300 text-navy",
    badge: "text-teal-200",
    marker: "text-white/35 group-hover:text-teal-300",
  },
  ielts: {
    card: "border-blue-400/25 bg-linear-to-br from-blue-500/20 via-blue-500/[0.06] to-transparent hover:border-blue-300/60 hover:shadow-[0_0_70px_-24px_rgba(96,165,250,0.65)]",
    tile: "bg-blue-300 text-navy",
    badge: "text-blue-200",
    marker: "text-white/35 group-hover:text-blue-300",
  },
};

// One track: a title, a link, and its list of topics.
export function TrackCard({
  track,
  onActiveChange,
  ref,
  ...options
}: CardProps & { track: Track; onActiveChange: (id: TrackId | null) => void }) {
  const { icon: Icon } = track;
  const accent = accents[track.id];

  return (
    <motion.div
      ref={ref}
      {...reveal(options)}
      onMouseEnter={() => onActiveChange(track.id)}
      onMouseLeave={() => onActiveChange(null)}
      onFocus={() => onActiveChange(track.id)}
      onBlur={() => onActiveChange(null)}
      className={cn(
        "group relative flex h-full flex-col rounded-3xl border p-5 backdrop-blur-sm transition-[border-color,box-shadow] duration-300 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-soft-blue sm:p-6",
        accent.card,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", accent.tile)}>
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-heading text-lg font-semibold sm:text-xl">
              {/* The ::after makes the whole card clickable. */}
              <Link href={track.href} className="outline-none after:absolute after:inset-0 after:rounded-3xl">
                {track.title}
              </Link>
            </h3>
            <p className={cn("mt-0.5 text-xs font-medium", accent.badge)}>{track.badge}</p>
          </div>
        </div>
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-full border border-white/15 text-white/70 transition-all duration-300 group-hover:border-white group-hover:bg-white group-hover:text-navy motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
        >
          <ArrowUpRight className="size-4" />
        </span>
      </div>

      <ul className="mt-5 flex-1 divide-y divide-white/10 rounded-2xl border border-white/10 bg-black/20 px-4">
        {track.items.map((item, index) => (
          <li key={item.text} className="flex items-center gap-3 py-2.5 text-sm text-white/85 sm:text-[15px]">
            <span className="grid w-5 shrink-0 place-items-center">
              {item.stage ? (
                <span
                  className={cn("font-heading text-xs font-semibold tabular-nums transition-colors duration-300", accent.marker)}
                  style={{ transitionDelay: `${index * 40}ms` }}
                >
                  {item.stage}
                </span>
              ) : (
                <CircleCheck
                  className={cn("size-4 transition-colors duration-300", accent.marker)}
                  style={{ transitionDelay: `${index * 40}ms` }}
                  aria-hidden="true"
                />
              )}
            </span>
            <span>
              {item.text}
              {item.soon && (
                <span className="ml-2 inline-block rounded-full bg-highlight px-2 py-0.5 align-middle text-[11px] font-semibold text-highlight-foreground">
                  Coming soon
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

// The final goal at the bottom of the diagram.
export function GoalNode({
  title,
  text,
  ref,
  ...options
}: CardProps & { title: string; text: string }) {
  return (
    <motion.div ref={ref} {...reveal(options)} className="relative">
      <div className="inline-flex items-center gap-3 rounded-2xl border border-amber-300/30 bg-linear-to-r from-amber-400/20 to-amber-300/5 px-5 py-3.5 text-left backdrop-blur-sm">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-highlight text-highlight-foreground">
          <Trophy className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-heading font-semibold">{title}</p>
          <p className="text-sm text-white/65">{text}</p>
        </div>
      </div>
    </motion.div>
  );
}