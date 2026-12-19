"use client";

import { useRef, useState, useTransition } from "react";
import { CheckCircle2, RotateCcw, Send, XCircle } from "lucide-react";
import { toast } from "sonner";
import { saveCompletionRound, type CompletionResult } from "@/app/dashboard/games/actions";
import { BLANK } from "@/lib/validations/typing";
import type { TypingExercise } from "@/lib/games/typing/types";
import { cn } from "@/lib/utils";

// Sentence Completion: type the missing word in each sentence, then check all answers on the server.

type Done = Extract<CompletionResult, { ok: true }>;

export function SentenceCompletion({ exercise }: { exercise: TypingExercise }) {
  const [answers, setAnswers] = useState<string[]>(() => exercise.completions.map(() => ""));
  const [result, setResult] = useState<Done | null>(null);
  const [pending, startTransition] = useTransition();
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  function check() {
    startTransition(async () => {
      const response = await saveCompletionRound({ exerciseId: exercise.id, answers });
      if (!response.ok) {
        toast.error(response.error);
        return;
      }
      setResult(response);
    });
  }

  function reset() {
    setResult(null);
    setAnswers(exercise.completions.map(() => ""));
    inputs.current[0]?.focus();
  }

  if (!exercise.completions.length) {
    return <p className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-muted-foreground">This exercise has no sentences to complete yet.</p>;
  }

  const correct = result?.results.filter(Boolean).length ?? 0;

  return (
    <div className="space-y-5">
      <ol className="space-y-3">
        {exercise.completions.map((item, i) => {
          const [before, after] = item.sentence.split(BLANK);
          const state = result ? (result.results[i] ? "right" : "wrong") : null;
          return (
            <li key={i} className={cn("rounded-2xl border bg-card p-4 shadow-soft", state === "right" && "border-success/40", state === "wrong" && "border-destructive/40", !state && "border-border")}>
              <label htmlFor={`blank-${i}`} className="flex flex-wrap items-center gap-x-2 gap-y-2 text-lg text-foreground">
                <span className="mr-1 text-sm font-semibold text-muted-foreground">{i + 1}.</span>
                {before}
                <input
                  id={`blank-${i}`}
                  ref={(element) => {
                    inputs.current[i] = element;
                  }}
                  value={answers[i]}
                  disabled={Boolean(result) || pending}
                  onChange={(event) => setAnswers((list) => list.map((value, j) => (j === i ? event.target.value : value)))}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      if (i < answers.length - 1) inputs.current[i + 1]?.focus();
                      else check();
                    }
                  }}
                  onPaste={(event) => event.preventDefault()}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  className="w-36 border-b-2 border-primary/40 bg-transparent px-1 text-center font-semibold text-primary outline-none focus:border-primary"
                />
                {after}
              </label>
              {state && (
                <p className={cn("mt-2 flex items-center gap-1.5 text-sm font-medium", state === "right" ? "text-success" : "text-destructive")}>
                  {state === "right" ? <CheckCircle2 className="size-4" /> : <XCircle className="size-4" />}
                  {state === "right" ? "Correct" : `Answer: ${result?.answers[i]}`}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      {result ? (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-navy p-5 text-white">
          <p className="font-heading text-lg font-bold">
            {correct} of {result.results.length} right · +{result.reward.xp} XP
          </p>
          <button type="button" onClick={reset} className="ml-auto inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-navy">
            <RotateCcw aria-hidden="true" className="size-4" />
            Try again
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={check}
          disabled={pending || answers.every((value) => !value.trim())}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-[filter] hover:brightness-110 disabled:opacity-60"
        >
          <Send aria-hidden="true" className="size-4" />
          {pending ? "Checking…" : "Check answers"}
        </button>
      )}
    </div>
  );
}
