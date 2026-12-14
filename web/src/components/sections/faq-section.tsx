"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Plus } from "lucide-react";
import { Section } from "@/components/shared/section";
import { faq } from "@/content/home";
import { cn } from "@/lib/utils";

// Soft glows and a dot grid behind the dark section.
function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute -left-32 top-10 size-[30rem] rounded-full bg-indigo-500/15 blur-3xl" />
      <div className="absolute -right-32 bottom-10 size-[30rem] rounded-full bg-teal-500/10 blur-3xl" />
      <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(70%_70%_at_50%_40%,black,transparent)]" />
    </div>
  );
}

export function FaqSection() {
  const uid = useId();
  const reduceMotion = useReducedMotion() ?? false;
  const [open, setOpen] = useState<number | null>(0);

  return (
    <Section id="faq" tone="dark" className="relative isolate overflow-hidden">
      <Backdrop />
      <div className="grid gap-12 lg:grid-cols-[minmax(0,360px)_1fr] lg:gap-16">
        {/* Left: heading and a decorative question mark */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="inline-flex items-center gap-2 rounded-full border border-soft-blue/30 bg-soft-blue/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-soft-blue">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-soft-blue motion-safe:animate-pulse" />
            {faq.eyebrow}
          </p>
          <h2 className="mt-5 bg-linear-to-r from-indigo-300 via-sky-300 to-teal-300 bg-clip-text pb-1 font-heading text-4xl font-extrabold leading-[1.1] tracking-tight text-transparent sm:text-5xl">
            {faq.title}
          </h2>
          <p className="mt-5 font-accent text-xl font-medium tracking-wide text-white/70">{faq.text}</p>

          <div aria-hidden="true" className="relative mt-10 hidden size-40 lg:block">
            <div className="absolute inset-0 rounded-full border border-white/10" />
            <div className="absolute inset-4 rounded-full border border-dashed border-soft-blue/30 motion-safe:animate-[spin_30s_linear_infinite]" />
            <div className="absolute inset-0 grid place-items-center font-heading text-7xl font-extrabold text-white/90">
              <span className="bg-linear-to-br from-white to-soft-blue bg-clip-text text-transparent">?</span>
            </div>
          </div>
        </div>

        {/* Right: the questions */}
        <ul className="space-y-3">
          {faq.items.map((item, index) => {
            const isOpen = open === index;
            const buttonId = `${uid}-q${index}`;
            const panelId = `${uid}-a${index}`;
            return (
              <li
                key={item.q}
                className={cn(
                  "relative overflow-hidden rounded-2xl border transition-colors duration-300",
                  isOpen
                    ? "border-soft-blue/40 bg-white/[0.07]"
                    : "border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.05]",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute left-0 top-0 h-full w-1 origin-top bg-linear-to-b from-indigo-300 via-sky-300 to-teal-300 transition-transform duration-300",
                    isOpen ? "scale-y-100" : "scale-y-0",
                  )}
                />
                <h3>
                  <button
                    type="button"
                    id={buttonId}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : index)}
                    className="flex w-full items-center gap-4 px-5 py-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-soft-blue sm:px-6 sm:py-5"
                  >
                    <span
                      className={cn(
                        "w-7 shrink-0 font-heading text-sm font-bold tabular-nums transition-colors duration-300",
                        isOpen ? "text-sky-300" : "text-white/30",
                      )}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1 font-heading text-base font-semibold text-white sm:text-lg">
                      {item.q}
                    </span>
                    <span
                      className={cn(
                        "grid size-8 shrink-0 place-items-center rounded-full border transition-all duration-300",
                        isOpen
                          ? "rotate-45 border-sky-300/60 bg-sky-300/15 text-sky-200"
                          : "border-white/15 text-white/60",
                      )}
                    >
                      <Plus className="size-4" aria-hidden="true" />
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: reduceMotion ? 0 : 0.3, ease: "easeOut" }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-5 pl-[3.75rem] leading-relaxed text-white/70 sm:px-6 sm:pb-6 sm:pl-[4.25rem]">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}