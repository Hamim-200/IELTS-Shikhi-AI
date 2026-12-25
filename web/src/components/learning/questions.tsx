"use client";

import { useId, useState, useTransition } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { button, buttonOutline, inputBox } from "@/components/learning/ui";
import type { Graded, PublicQuestion } from "@/lib/learning/types";
import { cn } from "@/lib/utils";

type ListProps = {
  questions: PublicQuestion[];
  values: Record<string, string>;
  onChange: (id: string, value: string) => void;
  graded?: Graded | null;
  /** The number of the first question, for tests where numbering continues. */
  start?: number;
};

/** The questions, with inputs. After grading it also shows the right answers and explanations. */
export function QuestionList({ questions, values, onChange, graded, start = 1 }: ListProps) {
  const group = useId();
  const results = new Map(graded?.answers.map((item) => [item.id, item]));
  return (
    <ol className="space-y-5">
      {questions.map((question, index) => {
        const result = results.get(question.id);
        const name = `${group}-${question.id}`;
        return (
          <li key={question.id} className={cn("rounded-xl border p-4", !result ? "border-border" : result.correct ? "border-success/40 bg-success/5" : "border-destructive/30 bg-destructive/5")}>
            <p id={`${name}-label`} className="font-medium text-foreground">
              <span className="mr-2 font-bold tabular-nums text-primary">{start + index}.</span>
              {question.prompt}
            </p>
            {question.type === "gap" ? (
              <input
                aria-labelledby={`${name}-label`}
                value={values[question.id] ?? ""}
                onChange={(event) => onChange(question.id, event.target.value)}
                disabled={Boolean(graded)}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                maxLength={120}
                placeholder="Your answer"
                className={cn(inputBox, "mt-3 max-w-sm")}
              />
            ) : (
              <div role="radiogroup" aria-labelledby={`${name}-label`} className={cn("mt-3 gap-2", question.type === "tfng" ? "flex flex-wrap" : "grid")}>
                {question.options?.map((option) => (
                  <label
                    key={option}
                    className={cn(
                      "flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-sm transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring",
                      values[question.id] === option ? "border-primary bg-secondary text-secondary-foreground" : "border-border bg-card hover:border-primary/40",
                      graded && "cursor-default",
                    )}
                  >
                    <input type="radio" name={name} value={option} checked={values[question.id] === option} disabled={Boolean(graded)} onChange={() => onChange(question.id, option)} className="accent-primary" />
                    {option}
                  </label>
                ))}
              </div>
            )}
            {result && (
              <div className="mt-3 text-sm">
                <p className={cn("flex items-center gap-1.5 font-semibold", result.correct ? "text-success" : "text-destructive")}>
                  {result.correct ? <CheckCircle2 aria-hidden="true" className="size-4" /> : <XCircle aria-hidden="true" className="size-4" />}
                  {result.correct ? "Correct" : `Answer: ${result.answer}`}
                </p>
                <p className="mt-1 text-muted-foreground">{result.explain}</p>
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

type QuizProps = {
  questions: PublicQuestion[];
  submit: (answers: Record<string, string>) => Promise<{ ok: true; graded: Graded } | { ok: false; error: string }>;
  /** Shown after submitting, for example the listening transcript. */
  after?: React.ReactNode;
};

export function Quiz({ questions, submit, after }: QuizProps) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [graded, setGraded] = useState<Graded | null>(null);
  const [pending, startTransition] = useTransition();
  const empty = questions.filter((question) => !values[question.id]?.trim()).length;

  return (
    <div className="space-y-5">
      {graded && (
        <div role="status" className="rounded-xl bg-secondary p-4 text-secondary-foreground">
          <p className="font-heading text-xl font-bold">
            {graded.correct} of {graded.total} correct
          </p>
          <p className="text-sm">Read the explanations below, especially for the ones you missed.</p>
        </div>
      )}
      <QuestionList questions={questions} values={values} graded={graded} onChange={(id, value) => setValues((prev) => ({ ...prev, [id]: value }))} />
      {graded ? (
        <>
          <button type="button" className={buttonOutline} onClick={() => { setGraded(null); setValues({}); }}>
            Try again
          </button>
          {after}
        </>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={pending || empty === questions.length}
            className={button}
            onClick={() =>
              startTransition(async () => {
                const result = await submit(values).catch(() => ({ ok: false as const, error: "Couldn't check your answers. Please try again." }));
                if (result.ok) setGraded(result.graded);
                else toast.error(result.error);
              })
            }
          >
            {pending ? "Checking…" : "Check answers"}
          </button>
          {empty > 0 && <span className="text-sm text-muted-foreground">{empty} not answered yet</span>}
        </div>
      )}
    </div>
  );
}
