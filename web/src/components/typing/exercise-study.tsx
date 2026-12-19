import { BookOpenText, Lightbulb, MessageSquareQuote, Target } from "lucide-react";
import { levelLabels } from "@/content/typing-games";
import type { TypingExercise } from "@/lib/games/typing/types";
import { cn } from "@/lib/utils";

// The "Read" and "Understand" parts of an exercise: sample, goals, vocabulary, expressions, grammar tips.

export function ExerciseMeta({ exercise, className }: { exercise: TypingExercise; className?: string }) {
  const level = levelLabels[exercise.level];
  return (
    <div className={cn("flex flex-wrap gap-2 text-xs font-semibold", className)}>
      <span className="rounded-full bg-secondary px-2.5 py-1 text-secondary-foreground">{exercise.category}</span>
      {exercise.subcategory && <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">{exercise.subcategory}</span>}
      <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">
        {level.label} · {level.cefr}
      </span>
      <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">~{exercise.estimatedMinutes} min</span>
    </div>
  );
}

export function PassageCard({ exercise }: { exercise: TypingExercise }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-6">
      <h2 className="flex items-center gap-2 font-heading font-bold text-foreground">
        <BookOpenText aria-hidden="true" className="size-4 text-primary" />
        Sample
      </h2>
      <p className="mt-3 text-lg leading-relaxed text-foreground">{exercise.passage}</p>
      {exercise.instructions && <p className="mt-4 rounded-xl bg-muted/60 px-4 py-3 text-sm text-muted-foreground">{exercise.instructions}</p>}
    </section>
  );
}

export function Objectives({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <h2 className="flex items-center gap-2 font-heading font-bold text-foreground">
        <Target aria-hidden="true" className="size-4 text-primary" />
        You will learn to
      </h2>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

export function VocabularyList({ exercise, showBangla }: { exercise: TypingExercise; showBangla: boolean }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <h2 className="font-heading font-bold text-foreground">Vocabulary</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {exercise.vocabulary.map((item) => (
          <li key={item.word} className="rounded-xl border border-border bg-muted/40 p-3">
            <p className="font-semibold text-foreground">
              {item.word}
              {showBangla && item.meaningBn && <span className="ml-2 font-normal text-primary">{item.meaningBn}</span>}
            </p>
            <p className="text-sm text-muted-foreground">{item.meaningEn}</p>
            {item.example && <p className="mt-1 text-sm italic text-foreground/80">“{item.example}”</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ExpressionsAndTips({ exercise, showBangla }: { exercise: TypingExercise; showBangla: boolean }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {exercise.expressions.length > 0 && (
        <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h2 className="flex items-center gap-2 font-heading font-bold text-foreground">
            <MessageSquareQuote aria-hidden="true" className="size-4 text-primary" />
            Useful expressions
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            {exercise.expressions.map((item) => (
              <li key={item.phrase}>
                <span className="font-semibold text-foreground">{item.phrase}</span>
                {item.meaningEn && <span className="text-muted-foreground"> · {item.meaningEn}</span>}
                {showBangla && item.meaningBn && <span className="block text-primary">{item.meaningBn}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
      {exercise.grammarTips.length > 0 && (
        <section className="rounded-2xl border border-highlight/40 bg-highlight/10 p-5">
          <h2 className="flex items-center gap-2 font-heading font-bold text-foreground">
            <Lightbulb aria-hidden="true" className="size-4 text-warning dark:text-highlight" />
            Grammar tips
          </h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-foreground/90">
            {exercise.grammarTips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/** "বাংলা" on/off switch for the Bangla meanings. */
export function BanglaToggle({ on, onChange }: { on: boolean; onChange: (value: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40"
    >
      <span className={cn("relative h-5 w-9 rounded-full transition-colors", on ? "bg-primary" : "bg-muted-foreground/30")}>
        <span className={cn("absolute top-0.5 size-4 rounded-full bg-white shadow transition-[left]", on ? "left-4.5" : "left-0.5")} />
      </span>
      বাংলা meanings
    </button>
  );
}
