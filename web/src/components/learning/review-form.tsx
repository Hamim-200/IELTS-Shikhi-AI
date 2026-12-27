"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { submitReviewAction } from "@/app/dashboard/learning-actions";
import { button, inputBox } from "@/components/learning/ui";
import type { ActionResult } from "@/lib/learning/types";
import { cn } from "@/lib/utils";

const words = ["Not good", "Could be better", "It's okay", "Good", "I love it"];

type Props = {
  role: "student" | "teacher";
  review?: { rating: number; goal: string; text: string } | null;
  /** Show the whole form. Otherwise only the stars, until one is chosen. */
  open?: boolean;
  onSent?: () => void;
};

/** Stars first, then a few words. */
export function ReviewForm({ role, review, open, onSent }: Props) {
  const router = useRouter();
  const [rating, setRating] = useState(review?.rating ?? 0);
  const [hovered, setHovered] = useState(0);
  const [text, setText] = useState(review?.text ?? "");
  const [pending, start] = useTransition();
  const lit = hovered || rating;
  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!rating) {
          toast.error("Choose your stars first.");
          return;
        }
        const data = new FormData(event.currentTarget);
        start(async () => {
          const result = await submitReviewAction(data).catch((): ActionResult => ({ ok: false, error: "Couldn't save. Please try again." }));
          if (!result.ok) {
            toast.error(result.error);
            return;
          }
          toast.success(result.message);
          if (onSent) onSent();
          else router.refresh();
        });
      }}
    >
      <fieldset>
        <legend className="sr-only">Stars</legend>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <div className="-ml-1 flex" onMouseLeave={() => setHovered(0)}>
            {words.map((word, i) => (
              <label key={word} onMouseEnter={() => setHovered(i + 1)} className="cursor-pointer rounded-lg p-1 has-focus-visible:ring-[3px] has-focus-visible:ring-ring">
                <input type="radio" name="rating" value={i + 1} checked={rating === i + 1} onChange={() => setRating(i + 1)} aria-label={`${i + 1} ${i ? "stars" : "star"}: ${word}`} className="sr-only" />
                <Star aria-hidden="true" strokeWidth={1.5} className={cn("size-9 transition-[color,fill,scale] motion-reduce:transition-none", i < lit ? "scale-105 fill-highlight text-highlight" : "fill-transparent text-muted-foreground/60")} />
              </label>
            ))}
          </div>
          <span aria-hidden="true" className="font-semibold">{lit ? words[lit - 1] : ""}</span>
        </div>
      </fieldset>
      {(open || rating > 0) && (
        <>
          <label className="block text-sm font-semibold">
            {role === "teacher" ? "What you teach" : "What you're learning"}
            <input name="goal" required minLength={2} maxLength={40} defaultValue={review?.goal ?? (role === "teacher" ? "IELTS teacher" : "IELTS learner")} className={`${inputBox} mt-1.5`} />
          </label>
          <label className="block text-sm font-semibold">
            Your review
            <textarea name="text" required minLength={20} maxLength={300} rows={3} value={text} onChange={(event) => setText(event.target.value)} placeholder={role === "teacher" ? "What helps you and your students?" : "What helped you most?"} className={`${inputBox} mt-1.5`} />
            <span className="mt-1 block text-right text-xs font-normal tabular-nums text-muted-foreground">{text.length}/300</span>
          </label>
          <p className="text-sm text-muted-foreground">If the admin approves it, your review appears on the homepage with your first name and last initial.</p>
          <button type="submit" disabled={pending} className={button}>{pending ? "Sending…" : review ? "Update review" : "Send review"}</button>
        </>
      )}
    </form>
  );
}
