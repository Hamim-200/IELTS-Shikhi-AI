import type { Metadata } from "next";
import Link from "next/link";
import { randomInt } from "node:crypto";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { ExerciseMeta, PassageCard } from "@/components/typing/exercise-study";
import { LearningCycle } from "@/components/typing/learning-cycle";
import { SentenceCompletion } from "@/components/typing/sentence-completion";
import { TypingRound } from "@/components/typing/typing-round";
import { VocabChallenge } from "@/components/typing/vocab-challenge";
import { WritingTask } from "@/components/typing/writing-task";
import { gameModes, gamesCopy, SPEED_SECONDS } from "@/content/typing-games";
import { listPublishedExercises } from "@/lib/db/typing-exercises";
import { getProgressView } from "@/lib/db/typing-progress";
import { requirePlayer } from "@/lib/games/access";
import { modeHref, unlockedExercises } from "@/lib/games/typing/path";
import { buildMixedSegments, joinSegments, pickDaily } from "@/lib/games/typing/text";
import { GAME_MODES, type GameMode } from "@/lib/games/typing/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Typing games", robots: { index: false, follow: false } };

type Props = {
  params: Promise<{ mode: string }>;
  searchParams: Promise<{ exercise?: string | string[] }>;
};

/** A new random mix for each visit. The server rebuilds the same text from this number when saving. */
function newSeed() {
  return randomInt(2 ** 31);
}

function isMode(value: string): value is GameMode {
  return (GAME_MODES as readonly string[]).includes(value);
}

async function Play({ params, searchParams }: Props) {
  const [{ mode }, { exercise: rawSlug }] = await Promise.all([params, searchParams]);
  if (!isMode(mode)) notFound();
  const user = await requirePlayer(`/dashboard/games/typing/${mode}`);
  const [published, progress] = await Promise.all([listPublishedExercises(), getProgressView(user.id)]);
  const open = unlockedExercises(published, progress.finished);
  const info = gameModes[mode];

  const header = (title: string, picker?: { current: string }) => (
    <div className="space-y-3">
      <Link href="/dashboard/games" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
        <ArrowLeft aria-hidden="true" className="size-4" />
        All games
      </Link>
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{info.title}</p>
        <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">{title}</h1>
      </div>
      {picker && open.length > 1 && (
        <nav aria-label="Choose an exercise" className="flex flex-wrap gap-2">
          {open.map((item) => (
            <Link
              key={item.id}
              href={modeHref(mode, item.slug)}
              aria-current={item.slug === picker.current ? "page" : undefined}
              className={cn(
                "rounded-full border px-3 py-1 text-sm font-semibold transition-colors",
                item.slug === picker.current ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:border-primary/40",
              )}
            >
              {item.title}
            </Link>
          ))}
        </nav>
      )}
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
        {info.rules.map((rule) => (
          <li key={rule}>• {rule}</li>
        ))}
      </ul>
    </div>
  );

  if (mode === "mixed") {
    const seed = newSeed();
    const segments = buildMixedSegments(open, seed);
    if (!segments.length) return <p className="text-muted-foreground">{gamesCopy.emptyPath}</p>;
    return (
      <div className="mx-auto max-w-5xl space-y-6">
        {header("Words, sentences and a paragraph")}
        <TypingRound exerciseId={open[0].id} mode="mixed" seed={seed} target={joinSegments(segments)} vocabulary={open.flatMap((item) => item.vocabulary)} />
      </div>
    );
  }

  const slug = typeof rawSlug === "string" ? rawSlug : undefined;
  const exercise =
    mode === "daily"
      ? pickDaily(published)
      : (open.find((item) => item.slug === slug) ?? open.findLast((item) => !progress.finished.includes(item.id)) ?? open.at(-1));
  if (!exercise) return <p className="text-muted-foreground">{gamesCopy.emptyPath}</p>;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {header(exercise.title, info.needsExercise ? { current: exercise.slug } : undefined)}
      <ExerciseMeta exercise={exercise} />
      {(mode === "read-type" || mode === "daily") && <LearningCycle key={exercise.id} exercise={exercise} mode={mode} />}
      {mode === "vocab" && <VocabChallenge key={exercise.id} exercise={exercise} />}
      {mode === "speed" && (
        <TypingRound key={exercise.id} exerciseId={exercise.id} mode="speed" target={exercise.passage} timeLimitSec={SPEED_SECONDS} vocabulary={exercise.vocabulary} />
      )}
      {mode === "complete" && <SentenceCompletion key={exercise.id} exercise={exercise} />}
      {mode === "write" && (
        <div className="space-y-5">
          <PassageCard exercise={exercise} />
          <WritingTask key={exercise.id} exercise={exercise} showBangla />
        </div>
      )}
    </div>
  );
}

export default function PlayPage(props: Props) {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-5xl animate-pulse rounded-3xl bg-muted" />}>
      <Play {...props} />
    </Suspense>
  );
}
