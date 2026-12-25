"use client";

import { useState, useTransition } from "react";
import { motion } from "motion/react";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { checkLessonAnswerAction } from "@/app/dashboard/learning-actions";
import { useShake } from "@/components/learning/lesson/challenges";
import { Arrive } from "@/components/learning/lesson/rich-text";
import { chime } from "@/components/learning/lesson/sound";
import type { GradedAnswer, PublicQuestion } from "@/lib/learning/types";
import { cn } from "@/lib/utils";

type Props = {
  lessonId: string;
  question: PublicQuestion;
  result?: GradedAnswer;
  /** Right answers in a row, with this one included. */
  combo: number;
  onResult: (result: GradedAnswer) => void;
};

/** One quiz question. The server marks it, so the right answer isn't in the page before the learner answers. */
export function QuestionStep({ lessonId, question, result, combo, onResult }: Props) {
  const [value, setValue] = useState(result?.given ?? "");
  const [pending, start] = useTransition();
  const { controls, shake } = useShake();

  function check(answer: string) {
    if (!answer.trim() || pending || result) return;
    setValue(answer);
    start(async () => {
      const reply = await checkLessonAnswerAction(lessonId, question.id, answer).catch(() => ({ ok: false as const, error: "Couldn't check your answer. Please try again." }));
      if (!reply.ok) {
        toast.error(reply.error);
        return;
      }
      chime(reply.answer.correct ? "right" : "wrong");
      if (!reply.answer.correct) shake();
      onResult(reply.answer);
    });
  }

  return (
    <motion.div animate={controls} className="space-y-4">
      {question.type === "gap" ? (
        <form className="flex flex-wrap gap-3" onSubmit={(event) => { event.preventDefault(); check(value); }}>
          <input
            aria-label="Your answer"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            disabled={Boolean(result)}
            maxLength={120}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="Type your answer"
            className={cn("h-14 min-w-0 flex-1 rounded-2xl border-2 bg-white/10 px-5 text-lg text-white outline-none placeholder:text-white/50 focus:border-soft-blue", !result ? "border-white/25" : result.correct ? "border-emerald-300" : "border-rose-300")}
          />
          {!result && <button type="submit" disabled={!value.trim() || pending} className="h-14 rounded-2xl bg-white px-7 font-semibold text-navy outline-none focus-visible:ring-2 focus-visible:ring-highlight disabled:opacity-50">{pending ? "Checking…" : "Check"}</button>}
        </form>
      ) : (
        <ul className={cn("grid gap-3", question.type === "mcq" && "sm:grid-cols-2")}>
          {question.options?.map((option, index) => {
            const chosen = value === option;
            const right = result?.answer === option;
            return (
              <Arrive key={option} as="li" order={index}>
                <button
                  type="button"
                  disabled={pending || Boolean(result)}
                  onClick={() => check(option)}
                  className={cn(
                    "flex min-h-16 w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-lg font-medium outline-none transition-[background-color,border-color,opacity,transform] focus-visible:ring-2 focus-visible:ring-white",
                    !result && !chosen && "border-white/15 bg-white/[0.07] enabled:hover:-translate-y-0.5 enabled:hover:border-soft-blue",
                    !result && chosen && "border-highlight bg-highlight/15",
                    result && right && "border-emerald-300 bg-emerald-400/20",
                    result && chosen && !right && "border-rose-300 bg-rose-400/20",
                    result && !chosen && !right && "border-white/10 opacity-60",
                  )}
                >
                  <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-white/15 text-sm font-bold">
                    {result && right ? <Check className="size-4" /> : result && chosen ? <X className="size-4" /> : "ABCDEFGHIJ"[index]}
                  </span>
                  {option}
                </button>
              </Arrive>
            );
          })}
        </ul>
      )}
      <div role="status">
        {result && (
          <Arrive className={cn("rounded-2xl border p-4", result.correct ? "border-emerald-300/50 bg-emerald-400/10" : "border-rose-300/50 bg-rose-400/10")}>
            <p className="font-heading text-lg font-bold">
              {result.correct ? (combo >= 2 ? `Correct! ${combo} in a row` : "Correct!") : `The answer is ${result.answer}`}
            </p>
            <p className="mt-1 text-white/85">{result.explain}</p>
          </Arrive>
        )}
      </div>
    </motion.div>
  );
}
