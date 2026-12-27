"use client";

import { useEffect, useRef } from "react";
import { Flame, Plane, Sparkles, Volume2 } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Confetti, CountUp } from "@/components/learning/lesson/finish-step";
import { chime, say } from "@/components/learning/lesson/sound";
import { RewardChips } from "@/components/word-guess/reward-chips";
import { Stamp } from "@/components/word-guess/stamp";
import type { LessonView } from "@/lib/db/word-lessons";
import { flightRoute } from "@/lib/games/word-guess/route";

type Props = { lesson: LessonView; bestRow: number; pending: boolean; onMore: () => void };

/** The end of a session: the stamp of the new city, the words, and the next flight. */
export function Landing({ lesson, bestRow, pending, onMore }: Props) {
  const still = useReducedMotion();
  const next = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    chime("done");
    // Enter starts the next flight. The page goes to the top, so the stamp is in view.
    next.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, []);
  const { to } = flightRoute(lesson.flight);
  const onward = flightRoute(lesson.flight + 1);
  const rewards = lesson.items.flatMap((item) => item.reward ?? []);
  const level = rewards.filter((reward) => reward.leveledUp).at(-1)?.level ?? null;
  const first = lesson.items.filter((item) => item.misses === 0).length;
  return (
    <section aria-label="Session finished" className="relative isolate overflow-hidden rounded-3xl bg-[linear-gradient(#1b2f6b,#3a4c94_45%,#b0627a_80%,#f0a35a)] p-5 text-white shadow-lift sm:p-10">
      <Confetti />
      <div className="grid items-center gap-6 sm:grid-cols-[13rem_1fr] sm:gap-10">
        <motion.div
          initial={still ? false : { scale: 2.6, opacity: 0, rotate: 8 }}
          animate={{ scale: 1, opacity: 1, rotate: -12 }}
          transition={{ type: "spring", stiffness: 260, damping: 17, delay: 0.25 }}
          className="mx-auto w-40 sm:w-52"
        >
          <Stamp city={to} className="bg-white/95 text-royal shadow-lift" />
        </motion.div>
        <div className="text-center sm:text-left">
          <h2 className="font-heading text-3xl font-extrabold leading-tight sm:text-5xl">You landed in {to.name}!</h2>
          <p className="mt-2 text-lg text-white/90">
            {lesson.items.length} new words. You spelled {first} of them right the first time.
          </p>
          <ul className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2 text-lg font-bold sm:justify-start">
            <li className="inline-flex items-center gap-2"><Sparkles aria-hidden="true" className="size-5 text-[#ffc861]" /><span>+<CountUp to={rewards.reduce((sum, reward) => sum + reward.xp, 0)} /> XP</span></li>
            {bestRow > 1 && <li className="inline-flex items-center gap-2"><Flame aria-hidden="true" className="size-5 text-[#ffc861]" />{bestRow} right in a row</li>}
          </ul>
        </div>
      </div>

      <div className="mt-4 flex justify-center sm:justify-start"><RewardChips level={level} badges={rewards.flatMap((reward) => reward.newBadges)} /></div>

      <div className="mt-6 flex justify-center">
        <button
          type="button"
          ref={next}
          onClick={onMore}
          disabled={pending}
          className="group inline-flex min-h-14 items-center gap-3 rounded-full bg-white px-7 py-2 text-base font-bold text-navy shadow-lift outline-none transition-transform hover:scale-[1.03] focus-visible:ring-4 focus-visible:ring-navy active:scale-95 disabled:opacity-60 sm:text-lg"
        >
          <Plane aria-hidden="true" className="size-5 rotate-45 transition-transform group-hover:translate-x-1" />
          {pending ? "Taking off…" : `Next flight: ${onward.from.name} to ${onward.to.name}`}
        </button>
      </div>

      <ul className="mt-6 grid gap-2 sm:grid-cols-2">
        {lesson.items.map(({ word }) => (
          <li key={word.word}>
            <button type="button" onClick={() => say(word.word, word.meaningBn)} className="flex h-full w-full items-center justify-between gap-3 rounded-2xl bg-navy/70 px-4 py-3 text-left outline-none transition-colors hover:bg-navy/90 focus-visible:ring-2 focus-visible:ring-white">
              <span className="min-w-0">
                <span className="text-lg font-bold">{word.word}</span> <span lang="bn" className="text-white/80">{word.meaningBn}</span>
                {word.synonym && <span className="block text-sm text-white/80">Synonym: {word.synonym}</span>}
              </span>
              <Volume2 aria-hidden="true" className="size-5 shrink-0" />
              <span className="sr-only">Listen</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
