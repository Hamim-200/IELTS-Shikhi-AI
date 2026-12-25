"use client";

import { useState, useTransition } from "react";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { draftFeedbackAction } from "@/app/dashboard/assistant-actions";
import { saveFeedbackAction } from "@/app/dashboard/manage-actions";
import { ActionForm } from "@/components/learning/action-form";
import { buttonOutline, inputBox } from "@/components/learning/ui";
import { draftComment } from "@/components/assistant/homework-draft";

const bands = Array.from({ length: 17 }, (_, index) => 9 - index / 2);

type Props = {
  id: string;
  labels: string[];
  scores: Record<string, string>;
  comment: string;
  /** False for work with only a recording: the AI can't hear it. */
  canDraft: boolean;
  next?: string;
};

/** The teacher's feedback. The AI can write a first draft; only "Send feedback" shows it to the student. */
export function FeedbackForm({ id, labels, scores: oldScores, comment: oldComment, canDraft, next }: Props) {
  const [scores, setScores] = useState(oldScores);
  const [comment, setComment] = useState(oldComment);
  const [drafted, setDrafted] = useState(false);
  const [pending, start] = useTransition();

  function draft() {
    start(async () => {
      const reply = await draftFeedbackAction(id).catch(() => ({ ok: false as const, error: "Couldn't reach the AI. Please try again." }));
      if (!reply.ok) {
        toast.error(reply.error);
        return;
      }
      setComment(draftComment(reply.draft));
      setScores((old) => ({ ...old, ...Object.fromEntries(reply.draft.scores.map((item) => [item.label, String(item.band)])) }));
      setDrafted(true);
    });
  }

  return (
    <div className="space-y-4">
      {canDraft && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl bg-secondary p-4 text-secondary-foreground">
          <button type="button" onClick={draft} disabled={pending} className={buttonOutline}><Sparkles aria-hidden="true" className={pending ? "size-4 animate-spin" : "size-4"} />{pending ? "Reading the work…" : "Draft with AI"}</button>
          <p role="status" className="min-w-0 flex-1 text-sm">{drafted ? "Draft ready. Check the scores and every correction, then send it." : comment ? "A new draft replaces the text below." : "The AI fills in the form. The student sees nothing until you send it."}</p>
        </div>
      )}
      <ActionForm action={saveFeedbackAction.bind(null, id)} submit="Send feedback" next={next}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {labels.map((name) => (
            <label key={name} className="text-sm font-semibold">{name}
              <select name={`score-${name}`} value={scores[name] ?? ""} onChange={(event) => setScores((old) => ({ ...old, [name]: event.target.value }))} className={`${inputBox} mt-1.5`}>
                <option value="">No score</option>
                {bands.map((band) => <option key={band} value={band}>{band.toFixed(1)}</option>)}
              </select>
            </label>
          ))}
        </div>
        <label className="block text-sm font-semibold">Comment<textarea name="comment" required minLength={10} maxLength={5000} rows={drafted ? 16 : 7} value={comment} onChange={(event) => setComment(event.target.value)} placeholder="One thing that works, one or two things to change, and what to do next." className={`${inputBox} mt-1.5`} /></label>
      </ActionForm>
    </div>
  );
}
