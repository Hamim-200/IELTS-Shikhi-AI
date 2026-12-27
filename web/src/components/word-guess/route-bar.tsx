"use client";

import { Plane } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { flightRoute } from "@/lib/games/word-guess/route";

/** The flight of this session: one stop for each word, with the plane as far as the player got. */
export function RouteBar({ flight, stops, progress }: { flight: number; stops: number; progress: number }) {
  const still = useReducedMotion();
  const { from, to } = flightRoute(flight);
  const move = still ? { duration: 0 } : { type: "spring" as const, stiffness: 70, damping: 16 };
  return (
    <div className="flex items-center gap-4 sm:gap-6">
      <Place name={from.name} code={from.code} />
      <div aria-hidden="true" className="relative mx-3 h-10 flex-1">
        <div className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-white/25" />
        <motion.div className="absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-linear-to-r from-soft-blue to-highlight" initial={false} animate={{ width: `${progress * 100}%` }} transition={move} />
        {Array.from({ length: stops }, (_, i) => (
          <span key={i} style={{ left: `${((i + 1) / stops) * 100}%` }} className={`absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors ${progress >= (i + 1) / stops ? "bg-highlight" : "bg-[#3a4a7a]"}`} />
        ))}
        <motion.span className="absolute top-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-navy shadow-lift" initial={false} animate={{ left: `${progress * 100}%` }} transition={move}>
          <Plane className="size-5 rotate-45" />
        </motion.span>
      </div>
      <Place name={to.name} code={to.code} end />
    </div>
  );
}

function Place({ name, code, end }: { name: string; code: string; end?: boolean }) {
  return (
    <p className={end ? "text-right" : undefined}>
      <span className="sr-only">{end ? "To " : "From "}</span>
      <span aria-hidden="true" className="block font-accent text-2xl font-bold leading-none sm:text-3xl">{code}</span>
      <span className="text-xs text-white/70 sm:text-sm">{name}</span>
    </p>
  );
}
