"use client";

import { useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteSpeakingAction, startSpeakingAction } from "@/app/dashboard/speaking/actions";
import { buttonOutline } from "@/components/learning/ui";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { cn } from "@/lib/utils";

const failed = () => ({ ok: false as const, error: "Something went wrong. Please try again." });

/** Opens a new talk or test. */
export function StartButton({ kind, id, className, children }: { kind: "friend" | "test"; id: string; className?: string; children: ReactNode }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      aria-busy={pending}
      onClick={() =>
        start(async () => {
          const result = await startSpeakingAction(kind, id).catch(failed);
          if (result.ok) router.push(`/dashboard/speaking/${kind}/${result.id}`);
          else toast.error(result.error);
        })
      }
      className={cn(className, pending && "animate-pulse")}
    >
      {children}
    </button>
  );
}

export function DeleteReport({ id }: { id: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <ConfirmDialog
      trigger={<button type="button" disabled={pending} className={cn(buttonOutline, "text-destructive")}><Trash2 aria-hidden="true" className="size-4" />{pending ? "Deleting…" : "Delete"}</button>}
      title="Delete this report?"
      description="The report and its recordings are removed for good. Your XP stays."
      confirmLabel="Delete"
      destructive
      onConfirm={() =>
        start(async () => {
          const result = await deleteSpeakingAction(id).catch(failed);
          if (!result.ok) return void toast.error(result.error);
          toast.success("Deleted");
          router.replace("/dashboard/speaking");
        })
      }
    />
  );
}
