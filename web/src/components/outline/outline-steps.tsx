"use client";

import Link from "next/link";
import { ArrowRight, Check, Flag, Plane } from "lucide-react";
import type { OutlineTrack } from "@/content/outline";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

type OutlineStepsProps = {
  track: OutlineTrack;
  /** Row index (phases and steps in page order) of each id. */
  indexOf: Map<string, number>;
  active: number;
  lastIndex: number;
  continueLabel: string;
  startLabel: string;
  /** Called by the button on the Basic English finish card. */
  onContinue: () => void;
};

type RowState = "done" | "active" | "next";

function stateOf(index: number, active: number): RowState {
  if (index < active) return "done";
  if (index === active) return "active";
  return "next";
}

// The line under a node: solid once the reader has passed it, dashed ahead.
function RailLine({ solid }: { solid: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "absolute top-11 -bottom-1 left-1/2 -translate-x-1/2 border-l-2 transition-colors duration-500",
        solid ? "border-solid border-soft-blue/70" : "border-dashed border-white/15",
      )}
    />
  );
}

// The step-by-step list for one track, with a timeline on the left.
export function OutlineSteps({
  track,
  indexOf,
  active,
  lastIndex,
  continueLabel,
  startLabel,
  onContinue,
}: OutlineStepsProps) {
  return (
    <div>
      {track.phases.map((phase, phaseNumber) => {
        const phaseIndex = indexOf.get(phase.id) ?? 0;
        const phaseState = stateOf(phaseIndex, active);

        return (
          <section key={phase.id} aria-labelledby={`${phase.id}-title`}>
            {/* Phase heading */}
            <div id={phase.id} className="relative grid grid-cols-[2.5rem_1fr] gap-4 pb-8 sm:gap-6">
              <div className="relative">
                <span
                  aria-hidden
                  className={cn(
                    "relative z-10 grid size-10 place-items-center rounded-xl font-heading text-sm font-bold ring-1 transition-all duration-500",
                    phaseState === "next"
                      ? "bg-navy text-white/50 ring-white/20"
                      : "bg-linear-to-br from-primary to-royal text-white ring-white/25 shadow-lift",
                  )}
                >
                  {phaseNumber + 1}
                </span>
                <RailLine solid={phaseIndex < active} />
              </div>
              <div className="pt-1">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-soft-blue">
                  {phase.label}
                </p>
                <h3
                  id={`${phase.id}-title`}
                  className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
                >
                  {phase.title}
                </h3>
                <p className="mt-1 font-accent text-lg font-medium tracking-wide text-white/65 md:text-xl">
                  {phase.text}
                </p>
              </div>
            </div>

            {/* Steps of this phase */}
            <ol>
              {phase.steps.map((step) => {
                const index = indexOf.get(step.id) ?? 0;
                const state = stateOf(index, active);
                const number = step.label.replace(/\D/g, "");

                return (
                  <li
                    key={step.id}
                    id={step.id}
                    className="relative grid grid-cols-[2.5rem_1fr] gap-4 pb-10 sm:gap-6"
                  >
                    <div className="relative">
                      <span
                        aria-hidden
                        className={cn(
                          "relative z-10 grid size-10 place-items-center rounded-full text-sm font-semibold ring-1 transition-all duration-500",
                          state === "done" && "bg-soft-blue/20 text-soft-blue ring-soft-blue/50",
                          state === "active" &&
                            "bg-linear-to-br from-primary to-indigo-500 text-white ring-white/40 shadow-[0_0_0_6px_rgba(120,149,232,0.15),0_0_24px_rgba(120,149,232,0.55)]",
                          state === "next" && "bg-navy text-white/45 ring-white/15",
                        )}
                      >
                        {state === "done" ? (
                          <Check className="size-4" />
                        ) : state === "active" ? (
                          <>
                            {/* On small screens there is no side list, so the plane flies here */}
                            <Plane className="size-4 rotate-135 fill-white lg:hidden" />
                            <span className="hidden lg:inline">{number}</span>
                          </>
                        ) : (
                          number
                        )}
                      </span>
                      <RailLine solid={index < active} />
                    </div>

                    <div
                      className={cn(
                        "pt-1 transition-opacity duration-500",
                        state === "next" ? "opacity-70" : "opacity-100",
                      )}
                    >
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
                        {step.label}
                      </p>
                      <h4 className="mt-1 text-lg font-bold text-white sm:text-xl">{step.title}</h4>
                      <p className="mt-1 text-white/70">{step.summary}</p>

                      <ul className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                        {step.points.map((point) => (
                          <li key={point} className="flex gap-2.5 text-sm text-white/80">
                            <Check className="mt-0.5 size-4 shrink-0 text-soft-blue" aria-hidden />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>

                      {step.tags && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {step.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs font-medium text-white/75"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}

      {/* Finish card */}
      <div className="grid grid-cols-[2.5rem_1fr] gap-4 sm:gap-6">
        <span
          aria-hidden
          className={cn(
            "grid size-10 place-items-center rounded-full ring-1 transition-all duration-500",
            active === lastIndex
              ? "bg-highlight text-highlight-foreground ring-highlight/60 shadow-[0_0_24px_rgba(245,165,36,0.45)]"
              : "bg-navy text-highlight ring-highlight/40",
          )}
        >
          <Flag className="size-4" />
        </span>
        <div className="glass p-6 sm:p-8">
          <h3 className="text-2xl font-extrabold tracking-tight text-white">{track.finish.title}</h3>
          <p className="mt-2 max-w-xl text-white/75">{track.finish.text}</p>
          {track.id === "basic" ? (
            <button
              type="button"
              onClick={onContinue}
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-base font-semibold text-navy transition-colors hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-blue"
            >
              {continueLabel}
              <ArrowRight className="size-4" aria-hidden />
            </button>
          ) : (
            <Link
              href={siteConfig.auth.register.href}
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-base font-semibold text-navy transition-colors hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-blue"
            >
              {startLabel}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
