"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { reviewMaterialsAction } from "@/app/dashboard/game-materials/actions";
import { button, buttonOutline, inputBox } from "@/components/learning/ui";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { MaterialGame } from "@/lib/games/materials";
import type { ActionResult } from "@/lib/learning/types";
import { cn } from "@/lib/utils";

// The admin's buttons: approve one upload, send it back with a note, or approve everything that waits.

type Props = {
  game: MaterialGame;
  /** When this page was made. What a teacher changes after that isn't approved unseen. */
  seenAt: string;
};

function useReview({ game, seenAt }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const review = (ids: string[] | "all", decision: "approved" | "returned", note = "") =>
    start(async () => {
      const result = await reviewMaterialsAction({ game, ids, decision, note, seenAt }).catch((): ActionResult => ({ ok: false, error: "Something went wrong. Please try again." }));
      if (result.ok) toast.success(result.message);
      else toast.error(result.error);
      router.refresh();
    });
  return { pending, review };
}

export function ReviewButtons({ id, name, returned, ...page }: Props & { id: string; name: string; returned: boolean }) {
  const { pending, review } = useReview(page);
  const [note, setNote] = useState("");
  return (
    <>
      <button type="button" disabled={pending} aria-label={`Approve ${name}`} onClick={() => review([id], "approved")} className={cn(button, "h-9")}>Approve</button>
      {!returned && (
        <ConfirmDialog
          trigger={<button type="button" disabled={pending} aria-label={`Send back ${name}`} className={cn(buttonOutline, "h-9")}>Send back</button>}
          title={`Send "${name}" back?`}
          description={
            <>
              Students won&apos;t see it. The teacher gets a notification and can change it.
              <textarea aria-label="What should the teacher change?" rows={3} maxLength={300} value={note} onChange={(event) => setNote(event.target.value)} placeholder="What should the teacher change? (optional)" className={cn(inputBox, "mt-3")} />
            </>
          }
          confirmLabel="Send back"
          onConfirm={() => review([id], "returned", note)}
        />
      )}
    </>
  );
}

export function ApproveAllButton({ count, ...page }: Props & { count: number }) {
  const { pending, review } = useReview(page);
  return (
    <ConfirmDialog
      trigger={<button type="button" disabled={pending} className={cn(buttonOutline, "h-9")}>Approve all {count}</button>}
      title={`Approve all ${count}?`}
      description="Students can use them in the game right away."
      confirmLabel="Approve all"
      onConfirm={() => review("all", "approved")}
    />
  );
}
