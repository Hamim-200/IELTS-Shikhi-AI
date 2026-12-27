import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Flame, Sparkles, Star } from "lucide-react";
import { GameShell, getPlayer, LoginCard } from "@/components/typing/game-shell";
import { Stamp } from "@/components/word-guess/stamp";
import { StepBoard } from "@/components/word-guess/step-board";
import { wordGuessCopy as copy } from "@/content/word-guess";
import { getProgressView } from "@/lib/db/typing-progress";
import { wordProgress } from "@/lib/db/word-lessons";
import { CITIES, flightRoute } from "@/lib/games/word-guess/route";
import { levelNames } from "@/lib/games/word-guess/types";

export const metadata: Metadata = { title: copy.title, description: copy.tagline };

// Word Guess: /games/word-guess (Games in the navbar → Word Guess).
export default function WordGuessPage() {
  return (
    <GameShell title={copy.title} text={copy.tagline} back={copy.allGames} aside={<StepBoard />}>
      <Suspense fallback={<div aria-hidden="true" className="h-96 animate-pulse rounded-3xl bg-muted" />}>
        <Terminal />
      </Suspense>
    </GameShell>
  );
}

/** The levels as a departures board, and the passport. Others see the login card. */
async function Terminal() {
  const { user, allowed } = await getPlayer();
  if (!user || !allowed) return <LoginCard next={copy.home} pending={Boolean(user)} text={copy.loginText} />;
  const [progress, { flights, levels }] = await Promise.all([getProgressView(user.id), wordProgress(user.id)]);
  const { from, to } = flightRoute(flights);
  const visited = Math.min(flights, CITIES.length - 1);
  return (
    <div className="space-y-10">
      <section aria-labelledby="departures" className="overflow-hidden rounded-3xl bg-navy text-white shadow-lift">
        <div className="flex flex-wrap items-end justify-between gap-4 p-5 sm:p-8">
          <div>
            <h2 id="departures" className="font-heading text-2xl font-extrabold sm:text-3xl">
              {from.name} to {to.name}
            </h2>
            <p className="mt-1 text-white/75">Choose a level to take off, {user.name.split(" ")[0]}. New to English? Start with A1.</p>
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
            <li className="inline-flex items-center gap-1.5"><Flame aria-hidden="true" className="size-4 text-highlight" />{progress.streak} day streak</li>
            <li className="inline-flex items-center gap-1.5"><Sparkles aria-hidden="true" className="size-4 text-highlight" />{progress.xp} XP</li>
            <li className="inline-flex items-center gap-1.5"><Star aria-hidden="true" className="size-4 text-highlight" />Level {progress.level.level}</li>
          </ul>
        </div>
        <ul className="border-t border-white/10">
          {levels.map(({ level, total, learned, open }) => (
            <li key={level} className="border-b border-white/10 last:border-0">
              <Link
                href={`${copy.home}/learn?level=${level}`}
                className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 px-5 py-3.5 outline-none transition-colors hover:bg-white/[0.07] focus-visible:bg-white/[0.07] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white sm:gap-8 sm:px-8"
              >
                <span aria-hidden="true" className="flex gap-1 font-accent text-3xl font-bold leading-none text-[#ffc861]">
                  {[...level].map((letter) => (
                    <span key={letter} className="grid h-12 w-9 place-items-center rounded-md bg-[linear-gradient(#18264d_49%,#080f22_49%_51%,#18264d_51%)]">{letter}</span>
                  ))}
                </span>
                <span className="min-w-0">
                  <span className="font-semibold sm:text-lg"><span className="sr-only">{level} </span>{levelNames[level]}</span>
                  <span className="mt-1.5 flex items-center gap-3">
                    <span aria-hidden="true" className="h-1.5 w-full max-w-60 overflow-hidden rounded-full bg-white/15">
                      <span className="block h-full rounded-full bg-highlight" style={{ width: `${total ? (learned / total) * 100 : 0}%` }} />
                    </span>
                    <span className="shrink-0 text-sm text-white/75">{learned} of {total} words</span>
                  </span>
                </span>
                <span className="inline-flex h-11 items-center gap-2 rounded-full bg-highlight px-4 text-sm font-bold text-navy transition-transform group-hover:translate-x-1 sm:px-6">
                  {open ? "Continue" : "Fly"}
                  <ArrowRight aria-hidden="true" className="size-4 max-sm:hidden" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="passport">
        <h2 id="passport" className="font-heading text-2xl font-extrabold text-foreground">Your passport</h2>
        <p className="mt-1 text-muted-foreground">
          {visited === 0 ? `Finish your first session to get the ${to.name} stamp.` : `${visited} of ${CITIES.length - 1} stamps. Next stop: ${to.name}.`}
        </p>
        <ul className="mt-5 grid grid-cols-4 gap-3 sm:grid-cols-7 sm:gap-4">
          {CITIES.slice(1).map((city, i) => (
            <li key={city.code} aria-label={`${city.name}, ${i < visited ? "visited" : "not visited yet"}`}>
              <Stamp
                city={city}
                className={i < visited ? `${i % 3 ? (i % 3 === 1 ? "rotate-6 text-royal" : "-rotate-3 text-success") : "-rotate-12 text-primary"}` : i === visited ? "border-dashed text-warning" : "text-muted-foreground/40"}
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
