"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Volume2, X } from "lucide-react";
import { say } from "@/components/learning/lesson/sound";
import { dayWords } from "@/content/word-of-the-day";
import { cn } from "@/lib/utils";
import {
  dayNumber,
  emptyProgress,
  forgot,
  nextTurn,
  readBefore,
  remembered,
  seenCount,
  skip,
  startDay,
  STEPS,
  understood,
  type WordProgress,
} from "@/lib/word-of-day/progress";
import { updateProgress, useWordProgress } from "@/lib/word-of-day/store";

const button = "h-12 rounded-full px-3 text-sm font-bold outline-none transition active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-ring/60";
const strong = cn(button, "bg-primary text-primary-foreground hover:brightness-110");
const soft = cn(button, "border border-border bg-secondary text-secondary-foreground hover:bg-accent");

const titles = { daily: "Word of the day", new: "New word", review: "Do you remember this one?", finished: "Word of the day" };

export function WordCard({ onClose }: { onClose: () => void }) {
  const still = useReducedMotion();
  const saved = useWordProgress() ?? emptyProgress;
  const card = useRef<HTMLDivElement>(null);
  const [day, setDay] = useState(() => dayNumber(new Date()));
  // The review word whose meaning is on show.
  const [shown, setShown] = useState("");

  useEffect(() => {
    updateProgress((old) => startDay(old, dayWords, day));
  }, [day]);

  useEffect(() => {
    card.current?.focus({ preventScroll: true });
  }, []);

  const progress = startDay(saved, dayWords, day);
  const turn = nextTurn(progress, dayWords, day);
  const total = seenCount(progress);

  function answer(change: (old: WordProgress, word: string, day: number) => WordProgress) {
    if (turn.kind === "finished") return;
    const now = dayNumber(new Date());
    updateProgress((old) => change(startDay(old, dayWords, now), turn.word.word, now));
    setDay(now);
    setShown("");
  }

  const asking = turn.kind === "review" && shown !== turn.word.word;

  return (
    <div
      ref={card}
      role="dialog"
      aria-label="Word of the day"
      tabIndex={-1}
      className="max-h-[calc(100dvh-6.5rem)] overflow-y-auto overscroll-contain rounded-3xl bg-card pb-3 text-foreground shadow-lift outline-none ring-1 ring-border"
    >
      <div className="flex items-center gap-3 pl-6 pr-3 pt-3">
        <p className="flex-1 text-sm font-semibold text-muted-foreground">{titles[turn.kind]}</p>
        {turn.kind === "review" && (
          <span role="img" aria-label={`Step ${turn.step} of ${STEPS}`} className="flex gap-1">
            {Array.from({ length: STEPS }, (_, index) => (
              <span key={index} className={cn("h-1.5 w-4 rounded-full", index < turn.step ? "bg-highlight" : "bg-muted")} />
            ))}
          </span>
        )}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close the word of the day"
          className="grid size-10 place-items-center rounded-full text-muted-foreground outline-none transition hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      {turn.kind === "finished" ? (
        <div className="px-6 pb-3 pt-2">
          <p className="font-heading text-2xl font-bold">You know all {dayWords.length} words</p>
          <p className="mt-2 text-muted-foreground">Words you learned come back here when it is time to review them. You can also start from the beginning.</p>
          <button type="button" onClick={() => updateProgress(() => startDay(emptyProgress, dayWords, day))} className={cn(strong, "mt-5 w-full")}>
            Start again
          </button>
        </div>
      ) : (
        <>
          <div aria-live="polite" className="min-h-[13.5rem] overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={turn.word.word}
                initial={still ? { opacity: 0 } : { opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={still ? { opacity: 0 } : { opacity: 0, x: -24 }}
                transition={{ duration: 0.16 }}
                className="pt-2"
              >
                {/* The highlighter stroke from the phone widget: it comes in from the edge and holds the word. */}
                <p className="relative inline-block py-1 pl-6 pr-6 font-heading text-[1.375rem] font-bold leading-tight text-navy">
                  <motion.span
                    aria-hidden="true"
                    initial={still ? false : { scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.38, delay: 0.08, ease: [0.2, 0.7, 0.2, 1] }}
                    className="absolute inset-0 origin-left bg-highlight [clip-path:polygon(0_0,100%_0,calc(100%-0.55rem)_100%,0_100%)]"
                  />
                  <span lang="en" className="relative">{turn.word.word}</span>
                </p>
                <div className="px-6 pt-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    {turn.word.kind}
                    <button
                      type="button"
                      onClick={() => say(turn.word.word)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 font-semibold text-primary outline-none transition hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Volume2 className="size-4" aria-hidden="true" />
                      Listen
                    </button>
                  </div>
                  {asking ? (
                    <p className="mt-2 text-muted-foreground">Say the meaning to yourself, then check it.</p>
                  ) : (
                    <>
                      <p className="mt-1 text-lg font-semibold leading-snug">{turn.word.meaning}</p>
                      <p lang="bn" className="text-lg font-semibold text-primary">{turn.word.meaningBn}</p>
                    </>
                  )}
                  <p className="mt-2 text-[15px] leading-snug text-muted-foreground">{turn.word.example}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="grid grid-cols-2 gap-2 px-4 pt-3">
            {turn.kind !== "review" ? (
              <>
                <button type="button" onClick={() => answer(readBefore)} className={soft}>I read it before</button>
                <button type="button" onClick={() => answer(understood)} className={strong}>I understood it</button>
              </>
            ) : asking ? (
              <button type="button" onClick={() => setShown(turn.word.word)} className={cn(strong, "col-span-2")}>Show the meaning</button>
            ) : (
              <>
                <button type="button" onClick={() => answer(forgot)} className={soft}>Not yet</button>
                <button type="button" onClick={() => answer(remembered)} className={strong}>I remember it</button>
              </>
            )}
          </div>
          <div className="flex items-center justify-between pl-6 pr-4 pt-1 text-sm text-muted-foreground">
            <p>{total === 1 ? "1 word done" : `${total} words done`}</p>
            <button
              type="button"
              onClick={() => answer(skip)}
              className="h-11 rounded-full px-4 font-semibold outline-none transition hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              Skip
            </button>
          </div>
        </>
      )}
    </div>
  );
}
