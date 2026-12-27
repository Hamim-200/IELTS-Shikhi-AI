"use client";

import { useState } from "react";
import { hideReviewPromptAction } from "@/app/dashboard/learning-actions";
import { ReviewForm } from "@/components/learning/review-form";
import { cn } from "@/lib/utils";

const quiet = "rounded text-sm font-semibold text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50";

type Props = {
  role: "student" | "teacher";
  /** On the last page of a lesson, instead of the dashboard home. */
  afterLesson?: boolean;
  /** The stage the student has just finished. */
  stage?: string | null;
};

/** Asks for a review: on the dashboard home, and after a lesson. They can always say no. */
export function ReviewPrompt({ role, afterLesson, stage }: Props) {
  const [state, setState] = useState<"ask" | "sent" | "hidden">("ask");
  if (state === "hidden") return null;
  if (state === "sent") return <p role="status" className={cn("rounded-2xl border border-border bg-card p-5 font-semibold text-foreground shadow-card", afterLesson && "mx-auto mt-8 max-w-xl")}>Thank you! The admin reads your review first.</p>;

  const hide = (until?: "later" | "never") => {
    setState("hidden");
    // If this fails, they are only asked once more.
    if (until) void hideReviewPromptAction(until).catch(() => {});
  };
  const title = stage ? `You finished ${stage}. How was it?` : afterLesson ? "How do you like learning here?" : role === "teacher" ? "How do you like teaching here?" : "How do you like IELTS Shikhi AI?";
  return (
    <section aria-label="Write a review" className={cn("rounded-2xl border border-highlight/50 bg-card p-5 text-left text-foreground shadow-card sm:p-6", afterLesson && "mx-auto mt-8 max-w-xl")}>
      <h2 className="font-heading text-lg font-bold">{title}</h2>
      <p className="mb-3 mt-0.5 text-sm text-muted-foreground">Choose your stars and write a review. It takes a minute.</p>
      <ReviewForm role={role} onSent={() => setState("sent")} />
      <div className="mt-3 flex gap-5">
        <button type="button" onClick={() => hide(afterLesson ? undefined : "later")} className={quiet}>Not now</button>
        <button type="button" onClick={() => hide("never")} className={quiet}>Don&apos;t ask again</button>
      </div>
    </section>
  );
}
