"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Flame, Sparkles, Volume2, VolumeX } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { hush, say, setSound, useSound } from "@/components/learning/lesson/sound";
import { banglaRecording } from "@/lib/bangla-voice";
import { cn } from "@/lib/utils";

// Parts shared by Word Guess, Vocabulary Match and Sentence Builder. Colours come from the game around them.

export const primary =
  "inline-flex h-13 items-center justify-center gap-2 rounded-full bg-highlight px-8 font-bold text-navy outline-none transition-transform hover:scale-[1.03] focus-visible:ring-4 focus-visible:ring-current active:scale-95 disabled:opacity-50";
export const quiet =
  "inline-flex h-11 items-center gap-2 rounded-full border border-current/25 px-4 text-sm font-semibold outline-none transition-colors hover:bg-current/10 focus-visible:ring-2 focus-visible:ring-current disabled:opacity-50";

/** Praise that grows with the answers in a row. */
export const praise = (row: number) => (row >= 10 ? "Unstoppable!" : row >= 6 ? "On fire!" : row >= 3 ? "Great!" : "Yes!");

/** True while someone types in another box, like the chat, or uses a shortcut. */
export const inOtherBox = (event: KeyboardEvent) =>
  event.ctrlKey || event.metaKey || event.altKey || (event.target instanceof Element && Boolean(event.target.closest("input, textarea, select, [contenteditable], [role=dialog]")));

/** Right answers in a row. A mistake or help starts again from 0. */
export function useRow() {
  const [row, setRow] = useState({ count: 0, best: 0 });
  const answer = (clean: boolean) =>
    setRow((old) => {
      const count = clean ? old.count + 1 : 0;
      return { count, best: Math.max(old.best, count) };
    });
  return { row: row.count, bestRow: row.best, answer, resetRow: () => setRow({ count: 0, best: 0 }) };
}

/** The line above the game: where the player is, answers in a row, XP and the sound button. */
export function PlayBar({ label, row, xp, accent }: { label: string; row: number; xp: number; accent: string }) {
  const still = useReducedMotion();
  const sound = useSound();
  return (
    <div className="flex min-h-10 items-center justify-between gap-3 text-sm font-semibold">
      <p>{label}</p>
      <div className="flex items-center gap-3">
        <AnimatePresence>
          {row > 1 && (
            <motion.p
              key={row}
              initial={still ? false : { scale: 1.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0 } }}
              transition={{ type: "spring", stiffness: 400, damping: 14 }}
              className={cn("inline-flex items-center gap-1", accent)}
            >
              <Flame aria-hidden="true" className="size-5 fill-current" />
              {row} in a row
            </motion.p>
          )}
        </AnimatePresence>
        <motion.p key={xp} initial={still || !xp ? false : { scale: 1.5 }} animate={{ scale: 1 }} className="inline-flex items-center gap-1 tabular-nums">
          <Sparkles aria-hidden="true" className={cn("size-4", accent)} />
          {xp} XP
        </motion.p>
        <button type="button" aria-pressed={sound} aria-label="Game sounds" title={sound ? "Turn sounds off" : "Turn sounds on"} onClick={() => setSound(!sound)} className="grid size-10 place-items-center rounded-full border border-current/20 outline-none hover:bg-current/10 focus-visible:ring-2 focus-visible:ring-current">
          {sound ? <Volume2 aria-hidden="true" className="size-4" /> : <VolumeX aria-hidden="true" className="size-4" />}
        </button>
      </div>
    </div>
  );
}

export function Listen({ text }: { text: string }) {
  return (
    <button type="button" onClick={() => say(text)} className={quiet}>
      <Volume2 aria-hidden="true" className="size-4" />
      Listen
    </button>
  );
}

/** The Bangla text of a question. A tap reads it aloud. */
export function Bangla({ text, className }: { text: string; className?: string }) {
  return (
    <button type="button" onClick={() => say(text)} className={cn("rounded-xl px-2 outline-none hover:bg-current/10 focus-visible:ring-2 focus-visible:ring-current", className)}>
      <span lang="bn">{text}</span>
      {banglaRecording(text) && <Volume2 aria-hidden="true" className="ml-2 inline size-5 opacity-80" />}
      <span className="sr-only">Listen</span>
    </button>
  );
}

export function Feedback({ children }: { children: ReactNode }) {
  return <p role="status" className="min-h-7 text-center text-lg font-semibold">{children}</p>;
}

/** Takes the focus, so Enter on the keyboard goes on. */
export function NextButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => button.current?.focus({ preventScroll: true }), []);
  return (
    <div className="flex justify-center">
      <button ref={button} type="button" onClick={onClick} className={primary}>
        {children}
        <ArrowRight aria-hidden="true" className="size-5" />
      </button>
    </div>
  );
}

/** Stops the reading voice when the player leaves the game. */
export function useQuietExit() {
  useEffect(() => hush, []);
}
