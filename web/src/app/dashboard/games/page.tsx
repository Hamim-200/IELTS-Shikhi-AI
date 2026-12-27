import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, BrickWall, Keyboard, Puzzle, Spool } from "lucide-react";
import { LevelCard } from "@/components/typing/level-card";
import { SpeedHistory } from "@/components/typing/speed-history";
import { Tag, buttonOutline } from "@/components/learning/ui";
import { gameModes } from "@/content/typing-games";
import { sentenceBuilderCopy } from "@/content/sentence-builder";
import { vocabMatchCopy } from "@/content/vocab-match";
import { wordGuessCopy } from "@/content/word-guess";
import { quiltPatches } from "@/lib/db/match-sets";
import { townBuildings } from "@/lib/db/sentence-builds";
import { listPassages } from "@/lib/db/typing-exercises";
import { getProgressView, recentActivity } from "@/lib/db/typing-progress";
import { learnedWords } from "@/lib/db/word-lessons";
import { requirePlayer } from "@/lib/games/access";
import { GAME_HOME } from "@/lib/games/typing/path";
import type { GameMode } from "@/lib/games/typing/types";

export const metadata: Metadata = { title: "My games", robots: { index: false, follow: false } };

const timeFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" });

function modeTitle(mode: string | null) {
  return mode && mode in gameModes ? gameModes[mode as GameMode].title : "Practice";
}

// The student's game results in the dashboard. The games themselves have their own pages under /games.
async function GameResults() {
  const user = await requirePlayer("/dashboard/games");
  const [progress, recent, passages, words, quilt, town] = await Promise.all([getProgressView(user.id), recentActivity(user.id, 30), listPassages(), learnedWords(user.id, 12), quiltPatches(user.id), townBuildings(user.id)]);
  const c = progress.counts;
  const collections = [
    { copy: vocabMatchCopy, icon: Spool, made: quilt, unit: ["quilt patch", "quilt patches"], perfect: "with a gold edge", hint: `${c.matchRounds} rounds matched` },
    { copy: sentenceBuilderCopy, icon: BrickWall, made: town, unit: ["building", "buildings"], perfect: "with a gold flag", hint: `${c.sentencesBuilt} sentences built, ${c.builtFirst} right the first time` },
  ];
  const titles = new Map(passages.map((item) => [item.id, item.title]));
  const stats = [
    { label: "Best speed", value: `${c.bestWpm} WPM`, hint: "at 90%+ accuracy" },
    { label: "Best accuracy", value: `${c.bestAccuracy}%`, hint: "in a finished passage" },
    { label: "Passages finished", value: `${progress.finished.length}`, hint: `of ${passages.length} in Read & Type` },
    { label: "Daily Challenges", value: String(c.dailies), hint: "finished" },
    { label: "Writings", value: String(c.writings), hint: `${c.revisions} rewrites` },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">My typing practice</h1>
          <p className="mt-1 text-muted-foreground">Your results from the Typing Speed Test game.</p>
        </div>
        <Link
          href={GAME_HOME}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 font-semibold text-primary-foreground shadow-card transition-[filter] hover:brightness-110"
        >
          <Keyboard aria-hidden="true" className="size-5" />
          Open the typing game
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>

      <LevelCard progress={progress} />

      <ul className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {stats.map((stat) => (
          <li key={stat.label} className="rounded-2xl border border-border bg-card p-4 shadow-soft">
            <p className="font-heading text-2xl font-extrabold tabular-nums text-foreground">{stat.value}</p>
            <p className="text-sm font-medium text-foreground">{stat.label}</p>
            <p className="text-xs text-muted-foreground">{stat.hint}</p>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <SpeedHistory rounds={recent} />
        <section className="rounded-3xl border border-border bg-card p-6 shadow-soft">
          <h2 className="font-heading font-bold text-foreground">Recent results</h2>
          {recent.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Nothing yet.{" "}
              <Link href={GAME_HOME} className="font-semibold text-primary">
                Play your first passage
              </Link>
              .
            </p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="text-xs text-muted-foreground">
                  <tr>
                    <th className="py-2 font-medium">Passage</th>
                    <th className="py-2 font-medium">Mode</th>
                    <th className="py-2 text-right font-medium">Speed</th>
                    <th className="py-2 text-right font-medium">Accuracy</th>
                    <th className="py-2 text-right font-medium">XP</th>
                    <th className="py-2 text-right font-medium">When</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recent.slice(0, 12).map((item, i) => (
                    <tr key={i}>
                      <td className="max-w-48 truncate py-2 font-medium text-foreground">{item.exerciseTitle ?? (item.exerciseId && titles.get(item.exerciseId)) ?? "Passage"}</td>
                      <td className="py-2 text-muted-foreground">{modeTitle(item.mode)}</td>
                      <td className="py-2 text-right tabular-nums">{item.wpm !== null ? `${item.wpm} WPM` : "–"}</td>
                      <td className="py-2 text-right tabular-nums">{item.accuracy !== null ? `${item.accuracy}%` : "–"}</td>
                      <td className="py-2 text-right font-semibold tabular-nums text-success">+{item.xp}</td>
                      <td className="py-2 text-right text-muted-foreground">{timeFormat.format(item.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <section className="rounded-3xl border border-border bg-card p-6 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-bold text-foreground">Word Guess</h2>
            <p className="text-sm text-muted-foreground">
              {c.wordsSolved} {c.wordsSolved === 1 ? "word" : "words"} learned, {c.spelledFirst} spelled right the first time.
            </p>
          </div>
          <Link href={wordGuessCopy.home} className={buttonOutline}>
            <Puzzle aria-hidden="true" className="size-4" />
            Play Word Guess
          </Link>
        </div>
        {words.length > 0 && (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {words.map((item, i) => (
              <li key={`${item.word.word}-${i}`} className="flex items-start justify-between gap-3 rounded-xl bg-muted/50 p-3">
                <div className="min-w-0">
                  <p className="font-semibold text-foreground">{item.word.word}</p>
                  <p lang="bn" className="text-sm text-muted-foreground">{item.word.meaningBn}</p>
                  {item.word.synonym && <p className="text-xs text-muted-foreground">Synonym: {item.word.synonym}</p>}
                </div>
                {item.firstTime && <Tag tone="green">First time</Tag>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        {collections.map(({ copy, icon: Icon, made, unit, perfect, hint }) => (
          <section key={copy.home} className="rounded-3xl border border-border bg-card p-6 shadow-soft">
            <h2 className="font-heading text-lg font-bold text-foreground">{copy.title}</h2>
            <p className="text-sm text-muted-foreground">{hint}</p>
            <p className="mt-4 font-heading text-2xl font-extrabold text-foreground">{made.length} {unit[made.length === 1 ? 0 : 1]}</p>
            <p className="text-sm text-muted-foreground">{made.filter(Boolean).length} {perfect}</p>
            <Link href={copy.home} className={`${buttonOutline} mt-4`}>
              <Icon aria-hidden="true" className="size-4" />
              Play {copy.title}
            </Link>
          </section>
        ))}
      </div>
    </div>
  );
}

export default function DashboardGamesPage() {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-6xl animate-pulse rounded-3xl bg-muted" />}>
      <GameResults />
    </Suspense>
  );
}
