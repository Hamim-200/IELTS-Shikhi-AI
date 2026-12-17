"use client";

import { motion, useReducedMotion } from "motion/react";
import { BadgeCheck, Layers, PenLine, Plane } from "lucide-react";
import { authHero } from "@/content/auth";

// Left side of the login and register pages (1024px and up):
// a plain headline, a short text and a small picture of the app.
// The picture hides on short laptop screens, so the page never needs to scroll.
export function AuthShowcase() {
  const { title, highlight, text, tagline, chips } = authHero;
  const reduceMotion = useReducedMotion();

  const float = (delay: number) =>
    reduceMotion
      ? {}
      : {
          animate: { y: [0, -6, 0] },
          transition: { duration: 4, repeat: Infinity, ease: "easeInOut" as const, delay },
        };

  return (
    <aside aria-label="About IELTS Shikhi AI" className="hidden flex-col justify-center px-8 py-6 text-white lg:flex">
      <h2 className="font-heading text-4xl font-extrabold leading-[1.1] tracking-tight xl:text-5xl">
        {title} <span className="text-highlight">{highlight}</span>
      </h2>
      <p className="mt-5 max-w-lg leading-relaxed text-white/60">{text}</p>
      <p className="mt-5 font-semibold">{tagline}</p>

      {/* Picture of the app. Hidden when the screen is too short for it. */}
      <div
        aria-hidden="true"
        className="relative mt-8 h-64 max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] [@media(max-height:780px)]:hidden"
      >
        <div className="absolute left-1/2 top-1/2 size-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/30 blur-3xl" />

        <motion.div
          {...float(0)}
          className="absolute left-1/2 top-8 h-72 w-40 -translate-x-1/2 rounded-[1.75rem] border border-white/20 bg-white/[0.08] p-2 backdrop-blur-md"
        >
          <div className="flex h-full flex-col rounded-[1.35rem] bg-white px-3 pt-4 text-navy">
            <div className="mx-auto h-1 w-8 rounded-full bg-[#dde3f0]" />
            <div className="mx-auto mt-4 flex size-11 items-center justify-center rounded-full bg-linear-to-br from-[#3158c8] to-royal text-white">
              <Plane className="size-5" />
            </div>
            <div className="mx-auto mt-2.5 h-1.5 w-16 rounded-full bg-navy/80" />
            <div className="mx-auto mt-1 h-1 w-10 rounded-full bg-[#dde3f0]" />
            <div className="mt-4 space-y-2">
              {[0, 1, 2].map((row) => (
                <div key={row} className="flex items-center gap-1.5 rounded-md border border-[#dde3f0] px-2 py-1.5">
                  <span className="size-2.5 rounded-full bg-[#e8eefc]" />
                  <span className="h-1 flex-1 rounded-full bg-[#eef2fb]" />
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.div
          {...float(0.6)}
          className="absolute left-[8%] top-10 flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-navy shadow-lift"
        >
          <BadgeCheck className="size-4 text-[#15803d]" />
          {chips.approved}
        </motion.div>
        <motion.div
          {...float(1.2)}
          className="absolute right-[8%] top-24 flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-medium backdrop-blur-md"
        >
          <Layers className="size-4 text-sky-300" />
          {chips.stage}
        </motion.div>
        <motion.div
          {...float(1.8)}
          className="absolute bottom-8 left-[12%] flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-medium backdrop-blur-md"
        >
          <PenLine className="size-4 text-highlight" />
          {chips.skill}
        </motion.div>
      </div>
    </aside>
  );
}