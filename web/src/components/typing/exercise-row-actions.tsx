"use client";

import { useTransition } from "react";
import Link from "next/link";
import { Pencil, Play, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteExerciseAction } from "@/app/dashboard/typing-content/actions";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { modeHref } from "@/lib/games/typing/path";

// Try, edit and delete buttons for one passage on the teacher page.

type Props = { id: string; slug: string; title: string; canEdit: boolean };

const iconButton =
  "inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-3 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 disabled:opacity-60";

export function ExerciseRowActions({ id, slug, title, canEdit }: Props) {
  const [pending, startTransition] = useTransition();

  function run(action: () => Promise<{ ok: boolean; error?: string }>, success: string) {
    startTransition(async () => {
      const result = await action();
      if (result.ok) toast.success(success);
      else toast.error(result.error ?? "Something went wrong.");
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Link href={modeHref("read-type", slug)} className={iconButton}>
        <Play aria-hidden="true" className="size-4" />
        Try
      </Link>
      {canEdit && (
        <>
          <Link href={`/dashboard/typing-content/${id}/edit`} className={iconButton}>
            <Pencil aria-hidden="true" className="size-4" />
            Edit
          </Link>
          <ConfirmDialog
            trigger={
              <button type="button" disabled={pending} className={`${iconButton} text-destructive hover:border-destructive/40`}>
                <Trash2 aria-hidden="true" className="size-4" />
                Delete
              </button>
            }
            title="Delete this passage?"
            description={`"${title}" will be removed for all students. Their XP stays. This can't be undone.`}
            confirmLabel="Delete"
            destructive
            onConfirm={() => run(() => deleteExerciseAction(id), "Passage deleted")}
          />
        </>
      )}
    </div>
  );
}
