import { outlineTracks } from "@/content/outline";

/** All steps of both tracks, in order. */
export const steps = outlineTracks.flatMap((track) => track.phases.flatMap((phase) => phase.steps.map((step) => ({ id: step.id, label: `${track.shortLabel} · ${step.label}`, title: step.title }))));
export const getStep = (id: string) => steps.find((step) => step.id === id);
