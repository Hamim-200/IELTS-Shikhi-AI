import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Inbox, Plus } from "lucide-react";
import { ExerciseRowActions } from "@/components/typing/exercise-row-actions";
import { listExercisesFor } from "@/lib/db/typing-exercises";
import { requireContentManager } from "@/lib/games/access";
import { countWords } from "@/lib/games/typing/text";

export const metadata: Metadata = { title: "Typing passages", robots: { index: false, follow: false } };

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Asia/Dhaka" });

async function TypingContent() {
  const user = await requireContentManager();
  const isAdmin = user.role === "admin";
  const exercises = await listExercisesFor({ id: user.id, role: String(user.role) });

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Typing passages</h1>
          <p className="mt-1 max-w-2xl text-muted-foreground">
            Add a title, a paragraph, its Bangla meaning and the important words. Students see each new passage after the 3 demo passages, one by one, in
            Read &amp; Type, the Daily Challenge and Write Your Own.
            {isAdmin && " As admin you see every teacher's passages and the demo passages."}
          </p>
        </div>
        <Link
          href="/dashboard/typing-content/new"
          className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-card transition-[filter] hover:brightness-110"
        >
          <Plus aria-hidden="true" className="size-4" />
          New passage
        </Link>
      </div>

      {exercises.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <Inbox aria-hidden="true" className="size-10 text-primary/50" />
          <p className="mt-3 text-muted-foreground">You haven&apos;t added any passages yet.</p>
          <p className="text-sm text-muted-foreground">Students already have 3 demo passages. Yours will appear after them.</p>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {exercises.map((exercise) => (
            <li key={exercise.id} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-muted-foreground">#{exercise.order}</span>
                  <p className="font-semibold text-foreground">{exercise.title}</p>
                  {exercise.isDemo && <span className="rounded-full bg-highlight/20 px-2 py-0.5 text-xs font-semibold text-warning dark:text-highlight">Demo</span>}
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{exercise.passage}</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {countWords(exercise.passage)} words · {exercise.keyWords.length} key words · {exercise.passageBn ? "Bangla meaning" : "no Bangla meaning"} ·{" "}
                  {exercise.questions.length} questions · {exercise.createdBy ? `by ${exercise.createdBy.name}` : "demo"} · {dateFormat.format(exercise.createdAt)}
                </p>
              </div>
              <ExerciseRowActions
                id={exercise.id}
                slug={exercise.slug}
                title={exercise.title}
                canEdit={isAdmin || (!exercise.isDemo && exercise.createdBy?.id === user.id)}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function TypingContentPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-muted" />}>
        <TypingContent />
      </Suspense>
    </div>
  );
}
