import type { OutlinePhase, OutlineStep, OutlineTrack } from "@/content/outline";

// One row per phase heading and per step, in page order.
// The timeline line and the "On this page" list both use this.
export type OutlineRow =
  | { kind: "phase"; id: string; title: string; phase: OutlinePhase }
  | { kind: "step"; id: string; title: string; step: OutlineStep };

export function getOutlineRows(track: OutlineTrack): OutlineRow[] {
  return track.phases.flatMap((phase): OutlineRow[] => [
    { kind: "phase", id: phase.id, title: phase.title, phase },
    ...phase.steps.map((step): OutlineRow => ({ kind: "step", id: step.id, title: step.title, step })),
  ]);
}

/** Scrolls smoothly to a section, or jumps if the user prefers less motion. */
export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  history.replaceState(null, "", `#${id}`);
}
