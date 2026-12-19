"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, HelpCircle, KeyRound, PenLine, RotateCcw, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { submitWriting, type WritingResult } from "@/app/games/typing-speed-test/actions";
import { FormAlert } from "@/components/auth/form-parts";
import { PassageReader } from "@/components/typing/passage-reader";
import { defaultQuestions, gamesCopy } from "@/content/typing-games";
import type { WritingReview } from "@/lib/ai/writing-review";
import { MIN_WRITING_WORDS } from "@/lib/games/typing/scoring";
import { countWords } from "@/lib/games/typing/text";
import type { TypingExercise } from "@/lib/games/typing/types";
import { cn } from "@/lib/utils";

// Write Your Own: 1. read the passage, 2. write your own version (questions help, the key button
// shows the passage as a hint), 3. get an AI review and XP.

type Props = { exercise: TypingExercise; label: string };

type Done = Extract<WritingResult, { ok: true }>;

export function WriteGame({ exercise, label }: Props) {
  const [step, setStep] = useState<"read" | "write">("read");
  const [text, setText] = useState("");
  const [hint, setHint] = useState(false);
  const [result, setResult] = useState<Done | null>(null);
  const [pending, startTransition] = useTransition();
  const words = countWords(text);
  const questions = exercise.questions.length ? exercise.questions : defaultQuestions;

  function send() {
    startTransition(async () => {
      const response = await submitWriting({ exerciseId: exercise.id, text });
      if (!response.ok) {
        toast.error(response.error);
        return;
      }
      setResult(response);
      toast.success(`Saved. +${response.reward.xp} XP`);
    });
  }

  if (step === "read") {
    return (
      <div className="space-y-5">
        <PassageReader exercise={exercise} label={label} />
        <button
          type="button"
          onClick={() => setStep("write")}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 font-semibold text-primary-foreground shadow-soft transition-[filter] hover:brightness-110"
        >
          <PenLine aria-hidden="true" className="size-5" />
          {gamesCopy.startWriting}
        </button>
      </div>
    );
  }

  if (result) {
    return (
      <div className="space-y-5">
        {result.review ? (
          <ReviewView review={result.review} />
        ) : (
          <FormAlert tone="info">{result.reviewProblem === "not-configured" ? gamesCopy.noAi : gamesCopy.aiFailed}</FormAlert>
        )}
        <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h3 className="font-heading font-bold text-foreground">XP earned: +{result.reward.xp}</h3>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            {result.reward.lines.map((line, i) => (
              <li key={i} className="flex justify-between">
                <span>{line.label}</span>
                <span className="font-semibold text-success">+{line.xp}</span>
              </li>
            ))}
          </ul>
        </section>
        <button
          type="button"
          onClick={() => setResult(null)}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-[filter] hover:brightness-110"
        >
          <RotateCcw aria-hidden="true" className="size-4" />
          Improve it and send again (+10 XP)
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-xl font-bold text-foreground">Write about yourself: {exercise.title}</h2>
          <button
            type="button"
            onClick={() => setHint((value) => !value)}
            aria-pressed={hint}
            aria-label={gamesCopy.hint}
            title={gamesCopy.hint}
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors",
              hint ? "border-highlight bg-highlight text-highlight-foreground" : "border-border bg-card text-foreground hover:bg-muted",
            )}
          >
            <KeyRound aria-hidden="true" className="size-4" />
            Hint
          </button>
        </div>
        {hint && (
          <div className="rounded-2xl border border-highlight/60 bg-highlight/15 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-foreground/70">{gamesCopy.hintNote}</p>
            <p className="mt-2 leading-relaxed text-foreground">{exercise.passage}</p>
          </div>
        )}
        <label htmlFor="own-writing" className="sr-only">
          Your text
        </label>
        <textarea
          id="own-writing"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setHint(false);
          }}
          rows={11}
          maxLength={4000}
          placeholder="Write your own version here. Use the questions on the side to help you."
          className="w-full rounded-2xl border border-border bg-card p-4 text-base leading-relaxed text-foreground shadow-soft outline-none transition-[border-color,box-shadow] focus:border-primary focus:ring-4 focus:ring-primary/10"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className={cn("text-sm font-semibold tabular-nums", words >= MIN_WRITING_WORDS ? "text-success" : "text-muted-foreground")}>
            {words} / {MIN_WRITING_WORDS} words
          </span>
          <button
            type="button"
            onClick={send}
            disabled={pending || words < 5}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-[filter] hover:brightness-110 disabled:opacity-60"
          >
            {pending ? (
              <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            ) : (
              <Send aria-hidden="true" className="size-4" />
            )}
            {pending ? "Checking…" : "Submit for AI check"}
          </button>
        </div>
        <p className="text-xs text-muted-foreground">{gamesCopy.aiNote}</p>
      </section>

      <aside className="h-fit rounded-3xl border border-border bg-card p-6 shadow-soft">
        <h3 className="flex items-center gap-2 font-heading font-bold text-foreground">
          <HelpCircle aria-hidden="true" className="size-4 text-primary" />
          Answer these in your writing
        </h3>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-foreground/90">
          {questions.map((question) => (
            <li key={question}>{question}</li>
          ))}
        </ol>
        {exercise.keyWords.length > 0 && (
          <p className="mt-4 text-xs text-muted-foreground">Try to use: {exercise.keyWords.map((item) => item.word).join(", ")}</p>
        )}
      </aside>
    </div>
  );
}

const scoreLabels: Record<keyof WritingReview["scores"], string> = {
  task: "Task",
  grammar: "Grammar",
  vocabulary: "Vocabulary",
  organisation: "Organisation",
};

export function ReviewView({ review }: { review: WritingReview }) {
  return (
    <div className="space-y-5">
      <section className="rounded-3xl bg-navy p-6 text-white shadow-card">
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
          <Sparkles aria-hidden="true" className="size-3.5" />
          AI review
        </p>
        <p className="mt-2 leading-relaxed">{review.summary}</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(Object.keys(scoreLabels) as (keyof WritingReview["scores"])[]).map((key) => (
            <div key={key} className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/10">
              <p className="text-sm font-semibold">{scoreLabels[key]}</p>
              <p className="font-heading text-2xl font-extrabold tabular-nums">
                {review.scores[key]}
                <span className="text-sm text-white/60">/10</span>
              </p>
              <div className="mt-2 h-1.5 rounded-full bg-white/15">
                <div className="h-full rounded-full bg-highlight" style={{ width: `${review.scores[key] * 10}%` }} />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-white/60">{gamesCopy.aiNote}</p>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <ListCard title="What you did well" items={review.strengths} tone="good" />
        <ListCard title="How to improve" items={review.improvements} />
      </div>

      {review.mistakes.length > 0 && (
        <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h3 className="font-heading font-bold text-foreground">Mistakes and corrections</h3>
          <ul className="mt-3 divide-y divide-border">
            {review.mistakes.map((mistake, i) => (
              <li key={i} className="py-3 text-sm">
                <p>
                  <span className="rounded bg-destructive/10 px-1 text-destructive line-through">{mistake.original}</span>
                  <span className="mx-2 text-muted-foreground">→</span>
                  <span className="rounded bg-success/10 px-1 font-semibold text-success">{mistake.correction}</span>
                </p>
                <p className="mt-1 text-muted-foreground">{mistake.explanation}</p>
                {mistake.explanationBn && <p className="mt-0.5 text-primary">{mistake.explanationBn}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
        <h3 className="font-heading font-bold text-foreground">Improved version</h3>
        <p className="mt-2 whitespace-pre-line leading-relaxed text-foreground">{review.improvedVersion}</p>
        {review.vocabularyUsed.length > 0 && (
          <p className="mt-3 text-sm text-muted-foreground">Lesson words you used: {review.vocabularyUsed.join(", ")}</p>
        )}
        <p className="mt-3 rounded-xl bg-secondary px-4 py-3 text-sm font-medium text-secondary-foreground">Next step: {review.nextStep}</p>
      </section>
    </div>
  );
}

function ListCard({ title, items, tone }: { title: string; items: string[]; tone?: "good" }) {
  if (!items.length) return null;
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <h3 className="font-heading font-bold text-foreground">{title}</h3>
      <ul className="mt-3 space-y-2 text-sm">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2 text-foreground/90">
            <CheckCircle2 aria-hidden="true" className={cn("mt-0.5 size-4 shrink-0", tone === "good" ? "text-success" : "text-primary")} />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
