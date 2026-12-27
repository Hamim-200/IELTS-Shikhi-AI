"use client";

import { useEffect, useRef } from "react";
import { Flame, Sparkles, Volume2 } from "lucide-react";
import { Confetti, CountUp } from "@/components/learning/lesson/finish-step";
import { chime, say } from "@/components/learning/lesson/sound";
import { primary } from "@/components/games/play-kit";
import { Quilt } from "@/components/vocab-match/quilt";
import { RewardChips } from "@/components/word-guess/reward-chips";
import type { MatchSet } from "@/lib/db/match-sets";
import { motifAt } from "@/lib/games/vocab-match/motifs";

type Props = { set: MatchSet; bestRow: number; pending: boolean; onMore: () => void };

/** The end of a set: the new patch lands on the quilt. */
export function SetDone({ set, bestRow, pending, onMore }: Props) {
  const next = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    chime("done");
    // Enter starts the next patch. The page goes to the top, so the quilt is in view.
    next.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, []);
  const rewards = set.rewards.flatMap((reward) => reward ?? []);
  const gold = set.misses === 0;
  return (
    <section aria-label="Patch finished" className="relative isolate overflow-hidden rounded-3xl bg-[#0b5154] p-5 shadow-lift sm:p-10">
      <Confetti />
      <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.2fr] lg:gap-10">
        <div className="text-center lg:text-left">
          <h2 className="font-heading text-3xl font-extrabold leading-tight sm:text-5xl">You sewed the {motifAt(set.quilt.length).name.toLowerCase()} patch!</h2>
          <p className="mt-2 text-lg text-white/90">{gold ? "No mistakes, so it has a gold edge." : "Finish a set with no mistakes to get a gold edge."}</p>
          <ul className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2 text-lg font-bold lg:justify-start">
            <li className="inline-flex items-center gap-2"><Sparkles aria-hidden="true" className="size-5 text-[#ffc233]" /><span>+<CountUp to={rewards.reduce((sum, reward) => sum + reward.xp, 0)} /> XP</span></li>
            {bestRow > 1 && <li className="inline-flex items-center gap-2"><Flame aria-hidden="true" className="size-5 text-[#ffc233]" />{bestRow} right in a row</li>}
          </ul>
          <div className="mt-4 flex justify-center lg:justify-start"><RewardChips level={rewards.filter((reward) => reward.leveledUp).at(-1)?.level ?? null} badges={rewards.flatMap((reward) => reward.newBadges)} /></div>
          <button ref={next} type="button" onClick={onMore} disabled={pending} className={`${primary} mt-5 min-h-14`}>
            {pending ? "Getting the thread…" : `Next patch: ${motifAt(set.quilt.length + 1).name}`}
          </button>
        </div>
        <Quilt patches={[...set.quilt, gold]} fresh />
      </div>

      <ul className="mt-6 grid gap-2 sm:grid-cols-2">
        {set.words.map((word) => (
          <li key={word.word}>
            <button type="button" onClick={() => say(`${word.word}. ${word.synonym}. ${word.example}`, word.meaningBn)} className="flex h-full w-full items-center justify-between gap-3 rounded-2xl bg-black/25 px-4 py-3 text-left outline-none transition-colors hover:bg-black/40 focus-visible:ring-2 focus-visible:ring-white">
              <span className="min-w-0">
                <span className="text-lg font-bold">{word.word}</span> <span lang="bn" className="text-white/85">{word.meaningBn}</span>
                <span className="block text-sm text-white/85">Synonym: {word.synonym}</span>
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
