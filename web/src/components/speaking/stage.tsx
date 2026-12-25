"use client";

import { useEffect, useState, type ReactNode, type Ref } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Plane } from "lucide-react";
import { chooseMicrophone, chosenMicrophone, listMicrophones } from "@/lib/speaking/recorder";
import { cn } from "@/lib/utils";

/** The dark sky behind the speaking partner. */
export function Stage({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <section aria-label={label} className={cn("relative isolate overflow-hidden rounded-3xl bg-navy text-white shadow-lift", className)}>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(70%_50%_at_50%_0%,rgba(49,88,200,0.5),transparent_70%),radial-gradient(50%_40%_at_85%_100%,rgba(120,149,232,0.22),transparent_70%)]" />
      {children}
    </section>
  );
}

export type Mood = "idle" | "listening" | "thinking" | "speaking";

/**
 * Buddy: a glowing plane that listens, thinks and talks.
 * While listening, the rings grow with the learner's voice: the page sets --level (0 to 1) on this element.
 */
export function Orb({ mood, ref, small }: { mood: Mood; ref?: Ref<HTMLDivElement>; small?: boolean }) {
  const still = useReducedMotion();
  const size = small ? "size-20 sm:size-24" : "size-36 sm:size-40";
  return (
    <div ref={ref} aria-hidden="true" className={cn("relative grid shrink-0 place-items-center", size)} style={{ "--level": 0 } as React.CSSProperties}>
      {[1.55, 1.28].map((scale, i) => (
        <span
          key={scale}
          className={cn("absolute inset-3 rounded-full transition-transform duration-100", mood === "listening" ? "bg-highlight/25" : "bg-soft-blue/20", mood === "speaking" && "animate-pulse")}
          style={{ transform: mood === "listening" ? `scale(calc(1 + var(--level) * ${scale - 0.6}))` : `scale(${mood === "speaking" ? 1.12 + i * 0.1 : 1.06})` }}
        />
      ))}
      {mood === "thinking" && <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-highlight" />}
      <motion.span
        className={cn("relative grid size-[70%] place-items-center rounded-full bg-gradient-to-br shadow-lift ring-1 ring-white/25", mood === "listening" ? "from-highlight to-[#e07b12] text-navy" : "from-primary to-royal text-white")}
        animate={still ? undefined : mood === "speaking" ? { scale: [1, 1.06, 1] } : { y: [0, -5, 0] }}
        transition={{ duration: mood === "speaking" ? 0.7 : 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <Plane className={small ? "size-7" : "size-11"} />
      </motion.span>
    </div>
  );
}

/** Computers often listen to the wrong microphone, so learners can pick another one. */
export function MicPicker() {
  const [list, setList] = useState<{ id: string; name: string }[]>([]);
  const [chosen, setChosen] = useState(chosenMicrophone);
  useEffect(() => {
    void listMicrophones().then(setList);
  }, []);
  if (!list.length) return null;
  return (
    <label className="flex w-full flex-wrap items-center gap-x-2 gap-y-1 text-left font-semibold">
      Microphone
      <select value={list.some((item) => item.id === chosen) ? chosen : list[0].id} onChange={(event) => { chooseMicrophone(event.target.value); setChosen(event.target.value); }} className="h-10 min-w-0 flex-1 basis-48 rounded-xl border border-white/25 bg-navy px-3 font-normal text-white outline-none focus-visible:ring-2 focus-visible:ring-white">
        {list.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
    </label>
  );
}

export const NO_SOUND = "Your microphone sent no sound. Check that it isn't muted, or pick another one here.";
export const NO_VOICE_YET = "I can't hear you yet. Speak a little louder.";

export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
/** Bangla or English, for the lang attribute (it picks the line height and the screen reader's voice). */
export const langOf = (text: string) => (/[\u0980-\u09ff]/.test(text) ? "bn" : "en");

export const bigButton =
  "inline-flex h-14 items-center justify-center gap-2.5 rounded-full px-7 text-base font-bold outline-none transition-[transform,filter] hover:brightness-105 focus-visible:ring-4 focus-visible:ring-white/60 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60";
export const quietButton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/20 px-4 text-sm font-semibold outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50";
