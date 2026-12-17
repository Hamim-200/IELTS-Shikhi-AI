"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BadgeCheck, ChevronLeft, ChevronRight, Layers, PenLine, Plane } from "lucide-react";
import { authShowcase } from "@/content/auth";
import { cn } from "@/lib/utils";

const SLIDE_MS = 5000;

// The picture panel: a phone with a mini profile form, small floating cards,
// and a slideshow of short points (arrows and dots, like the reference design).
export function AuthShowcase() {
  const { slides, chips } = authShowcase;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (paused || reduceMotion) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % slides.length), SLIDE_MS);
    return () => window.clearTimeout(timer);
  }, [index, paused, reduceMotion, slides.length]);

  const go = (step: number) => setIndex((i) => (i + step + slides.length) % slides.length);
  const slide = slides[index];

  const float = (delay: number) =>
    reduceMotion
      ? {}
      : {
          animate: { y: [0, -8, 0] },
          transition: { duration: 4, repeat: Infinity, ease: "easeInOut" as const, delay },
        };

  return (
    <aside
      aria-label="About IELTS Shikhi AI"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative hidden flex-col justify-center gap-12 overflow-hidden bg-navy px-10 py-12 text-white lg:flex"
      style={{
        backgroundImage:
          "radial-gradient(90% 60% at 100% 0%, rgba(49,88,200,0.55), transparent 60%), radial-gradient(80% 60% at 0% 100%, rgba(45,212,191,0.18), transparent 60%)",
      }}
    >
      {/* Faint dotted grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.15] [background-image:radial-gradient(rgba(255,255,255,0.6)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(70%_60%_at_50%_40%,black,transparent)]"
      />

      {/* Picture */}
      <div aria-hidden="true" className="relative mx-auto h-[380px] w-full max-w-sm">
        {/* Glow behind the phone */}
        <div className="absolute left-1/2 top-1/2 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/40 blur-3xl" />

        {/* Phone */}
        <motion.div
          {...float(0)}
          className="absolute left-1/2 top-0 h-[370px] w-48 -translate-x-1/2 rounded-[2rem] border border-white/20 bg-white/[0.08] p-2.5 shadow-lift backdrop-blur-md"
        >
          <div className="flex h-full flex-col rounded-[1.5rem] bg-white px-3.5 pb-4 pt-5 text-navy">
            <div className="mx-auto h-1 w-10 rounded-full bg-border" />
            <div className="mx-auto mt-5 flex size-14 items-center justify-center rounded-full bg-linear-to-br from-primary to-royal text-white">
              <Plane className="size-6" />
            </div>
            <div className="mx-auto mt-3 h-2 w-20 rounded-full bg-navy/80" />
            <div className="mx-auto mt-1.5 h-1.5 w-14 rounded-full bg-border" />
            <div className="mt-5 space-y-2.5">
              {[0, 1, 2].map((row) => (
                <div key={row} className="flex items-center gap-2 rounded-lg border border-border px-2 py-2">
                  <span className="size-3 rounded-full bg-secondary" />
                  <span className="h-1.5 flex-1 rounded-full bg-muted" />
                </div>
              ))}
            </div>
            <div className="mt-auto h-8 rounded-lg bg-linear-to-r from-primary to-royal" />
          </div>
        </motion.div>

        {/* Floating cards */}
        <motion.div
          {...float(0.6)}
          className="absolute -left-4 top-12 flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-navy shadow-lift"
        >
          <BadgeCheck className="size-4 text-success" />
          {chips.approved}
        </motion.div>
        <motion.div
          {...float(1.2)}
          className="absolute -right-4 top-36 flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-medium text-white shadow-lift backdrop-blur-md"
        >
          <Layers className="size-4 text-sky-300" />
          {chips.stage}
        </motion.div>
        <motion.div
          {...float(1.8)}
          className="absolute -left-2 bottom-14 flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-medium text-white shadow-lift backdrop-blur-md"
        >
          <PenLine className="size-4 text-highlight" />
          {chips.skill}
        </motion.div>
      </div>

      {/* Slides */}
      <div className="relative text-center">
        <div aria-live="polite" className="min-h-28">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={index}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <h2 className="font-heading text-2xl font-bold">{slide.title}</h2>
              <p className="mx-auto mt-3 max-w-sm font-accent text-lg leading-snug tracking-wide text-white/70">
                {slide.text}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous"
            className="inline-flex size-9 items-center justify-center rounded-full border border-white/20 bg-white/10 outline-none transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-soft-blue"
          >
            <ChevronLeft className="size-4" />
          </button>
          <div className="flex items-center gap-2">
            {slides.map((item, i) => (
              <button
                key={item.title}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show slide ${i + 1}: ${item.title}`}
                aria-current={i === index ? "true" : undefined}
                className={cn(
                  "h-2 rounded-full outline-none transition-all focus-visible:ring-2 focus-visible:ring-soft-blue",
                  i === index ? "w-6 bg-white" : "w-2 bg-white/35 hover:bg-white/60",
                )}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next"
            className="inline-flex size-9 items-center justify-center rounded-full border border-white/20 bg-white/10 outline-none transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-soft-blue"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}