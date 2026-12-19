import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BookOpen, CalendarDays, CheckCircle2, Gauge, Keyboard, Lock, PenLine, Puzzle, Shuffle, type LucideIcon } from "lucide-react";
import { ProgressSummary } from "@/components/typing/progress-summary";
import { ExerciseMeta } from "@/components/typing/exercise-study";
import { gameModes, gamesCopy, modeOrder } from "@/content/typing-games";
import { listPublishedExercises } from "@/lib/db/typing-exercises";
import { getProgressView } from "@/lib/db/typing-progress";
import { requirePlayer } from "@/lib/games/access";
import { buildPath, modeHref } from "@/lib/games/typing/path";
import type { GameMode } from "@/lib/games/typing/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Typing games", robots: { index: false, follow: false } };

const modeIcons: Record<GameMode, LucideIcon> = {
  "read-type": Keyboard,
  daily: CalendarDays,
  vocab: BookOpen,
  speed: Gauge,
  complete: Puzzle,
  write: PenLine,
  mixed: Shuffle,
};

async function GamesHub() {
  const user = await requirePlayer();
  const [exercises, progress] = await Promise.all([listPublishedExercises(), getProgressView(user.id)]);
  const path = buildPath(exercises, progress.finished);
  const current = path.find((item) => item.state === "open") ?? path.at(-1);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <ProgressSummary progress={progress} />

      <section>
        <h1 className="font-heading text-2xl font-bold text-foreground">{gamesCopy.hubTitle}</h1>
        <p className="mt-1 text-muted-foreground">{gamesCopy.hubText}</p>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modeOrder.map((id) => {
            const mode = gameModes[id];
            const Icon = modeIcons[id];
            const disabled = mode.needsExercise && !current;
            return (
              <li key={id}>
                <Link
                  href={disabled ? "#" : modeHref(id, mode.needsExercise ? current?.exercise.slug : undefined)}
                  aria-disabled={disabled || undefined}
                  className={cn(
                    "group flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-soft outline-none transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card focus-visible:ring-4 focus-visible:ring-ring/30",
                    id === "read-type" && "border-primary/30 bg-secondary",
                    disabled && "pointer-events-none opacity-60",
                  )}
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="mt-4 font-heading text-lg font-bold text-foreground">{mode.title}</span>
                  <span className="mt-1 text-sm text-muted-foreground">{mode.short}</span>
                  {id === "daily" && progress.missions.some((m) => m.id === "daily" && m.done) && (
                    <span className="mt-3 inline-flex w-fit items-center gap-1 rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-semibold text-success">
                      <CheckCircle2 aria-hidden="true" className="size-3.5" /> Done today
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h2 className="font-heading text-xl font-bold text-foreground">{gamesCopy.pathTitle}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{gamesCopy.pathText}</p>
        {path.length === 0 ? (
          <p className="mt-5 rounded-2xl border border-dashed border-border bg-card p-8 text-center text-muted-foreground">{gamesCopy.emptyPath}</p>
        ) : (
          <ol className="mt-5 space-y-3">
            {path.map(({ exercise, state }, index) => {
              const best = progress.bests[exercise.id];
              const content = (
                <>
                  <span
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-full font-heading font-bold",
                      state === "done" && "bg-success text-white",
                      state === "open" && "bg-primary text-primary-foreground ring-4 ring-primary/20",
                      state === "locked" && "bg-muted text-muted-foreground",
                    )}
                  >
                    {state === "done" ? <CheckCircle2 aria-hidden="true" className="size-5" /> : state === "locked" ? <Lock aria-hidden="true" className="size-4" /> : index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-foreground">{exercise.title}</span>
                    <ExerciseMeta exercise={exercise} className="mt-1.5" />
                  </span>
                  <span className="hidden shrink-0 text-right text-sm sm:block">
                    {state === "locked" && <span className="text-muted-foreground">{gamesCopy.lockedHint}</span>}
                    {state === "open" && <span className="font-semibold text-primary">Start →</span>}
                    {state === "done" && best && (
                      <span className="text-muted-foreground">
                        Best: {best.wpm} WPM · {best.accuracy}%
                      </span>
                    )}
                  </span>
                </>
              );
              return (
                <li key={exercise.id}>
                  {state === "locked" ? (
                    <div className="flex items-center gap-4 rounded-2xl border border-border bg-card/60 p-4 opacity-70">{content}</div>
                  ) : (
                    <Link
                      href={modeHref("read-type", exercise.slug)}
                      className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft outline-none transition-colors hover:border-primary/40 focus-visible:ring-4 focus-visible:ring-ring/30"
                    >
                      {content}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}

function HubSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="h-40 animate-pulse rounded-3xl bg-muted" />
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-40 animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
    </div>
  );
}

export default function GamesPage() {
  return (
    <Suspense fallback={<HubSkeleton />}>
      <GamesHub />
    </Suspense>
  );
}
