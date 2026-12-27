"use client";

import { useEffect, useRef } from "react";
import { Flame, Sparkles, Volume2 } from "lucide-react";
import { primary } from "@/components/games/play-kit";
import { Confetti, CountUp } from "@/components/learning/lesson/finish-step";
import { chime, say } from "@/components/learning/lesson/sound";
import { Town } from "@/components/sentence-builder/town";
import { RewardChips } from "@/components/word-guess/reward-chips";
import type { SentenceBuild } from "@/lib/db/sentence-builds";
import { buildingAt } from "@/lib/games/sentence-builder/town";

type Props = { build: SentenceBuild; bestRow: number; pending: boolean; onMore: () => void };

/** The end of a building: it rises in the player's town. */
export function BuildingDone({ build, bestRow, pending, onMore }: Props) {
  const next = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    chime("done");
    // Enter starts the next building. The page goes to the top, so the town is in view.
    next.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, []);
  const rewards = build.items.flatMap((item) => item.reward ?? []);
  const perfect = build.items.every((item) => item.misses === 0);
  const name = buildingAt(build.town.length).name.toLowerCase();
  return (
    <section aria-label="Building finished" className="relative isolate overflow-hidden rounded-3xl bg-white p-4 text-center text-navy shadow-lift sm:p-8">
      <Confetti />
      <h2 className="text-balance font-heading text-3xl font-extrabold leading-tight sm:text-5xl">Your town has a {name}!</h2>
      <p className="mt-2 text-lg text-navy/80">{perfect ? "No mistakes, so it flies a gold flag." : "Build five sentences with no mistakes to get a gold flag."}</p>
      <ul className="mt-3 flex flex-wrap justify-center gap-x-6 gap-y-2 text-lg font-bold">
        <li className="inline-flex items-center gap-2"><Sparkles aria-hidden="true" className="size-5 text-[#b3431e]" /><span>+<CountUp to={rewards.reduce((sum, reward) => sum + reward.xp, 0)} /> XP</span></li>
        {bestRow > 1 && <li className="inline-flex items-center gap-2"><Flame aria-hidden="true" className="size-5 text-[#b3431e]" />{bestRow} right in a row</li>}
      </ul>
      <div className="mt-3 flex justify-center"><RewardChips level={rewards.filter((reward) => reward.leveledUp).at(-1)?.level ?? null} badges={rewards.flatMap((reward) => reward.newBadges)} /></div>
      <button ref={next} type="button" onClick={onMore} disabled={pending} className={`${primary} my-5 min-h-14`}>
        {pending ? "Calling the crane…" : `Next building: ${buildingAt(build.town.length + 1).name}`}
      </button>
      <Town town={[...build.town, perfect]} fresh />
      <ul className="mt-5 grid gap-2 text-left">
        {build.items.map((item) => (
          <li key={item.bangla}>
            <button type="button" onClick={() => say(item.bricks.join(" "), item.bangla)} className="flex w-full items-center justify-between gap-3 rounded-2xl bg-[#f1eff7] px-4 py-3 text-left outline-none transition-colors hover:bg-[#e6e2f1] focus-visible:ring-2 focus-visible:ring-navy">
              <span className="min-w-0">
                <span className="block font-bold">{item.bricks.join(" ")}</span>
                <span lang="bn" className="text-navy/80">{item.bangla}</span>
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
