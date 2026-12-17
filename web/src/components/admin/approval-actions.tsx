"use client";

import { useState, useTransition } from "react";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { approveUser, rejectUser, type ApprovalResult } from "@/app/admin/approvals/actions";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { AccountStatus } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";

type Props = { userId: string; name: string; status: AccountStatus };

// Approve / Reject buttons for one account. The server checks again that you are the admin.
export function ApprovalActions({ userId, name, status }: Props) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ApprovalResult | null>(null);

  // After a successful change, the buttons are replaced by the result for this row.
  const done = result?.ok === true;

  const [confirmReject, setConfirmReject] = useState(false);

  const run = (action: typeof approveUser) =>
    startTransition(async () => {
      const next = await action(userId);
      setResult(next);
      // A pop-up message too, so the result is seen even after scrolling.
      if (!next.ok) toast.error(next.message);
      else if (next.warning) toast.warning(next.message);
      else toast.success(next.message);
    });

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      {!done && (
        <div className="flex gap-2">
          {status !== "approved" && (
            <button
              type="button"
              disabled={pending}
              onClick={() => run(approveUser)}
              aria-label={`Approve ${name}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-success px-3.5 text-sm font-semibold text-white outline-none transition-[filter] hover:brightness-110 focus-visible:ring-[3px] focus-visible:ring-success/40 disabled:opacity-60"
            >
              <Check aria-hidden="true" className="size-4" />
              Approve
            </button>
          )}
          {status !== "rejected" && (
            <button
              type="button"
              disabled={pending}
              onClick={() => setConfirmReject(true)}
              aria-label={`Reject ${name}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 text-sm font-semibold text-foreground outline-none transition-colors hover:border-destructive/40 hover:text-destructive focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-60"
            >
              <X aria-hidden="true" className="size-4" />
              Reject
            </button>
          )}
        </div>
      )}
      <ConfirmDialog
        open={confirmReject}
        onOpenChange={setConfirmReject}
        title={`Reject ${name}?`}
        description="They won't be able to use the dashboard. You can approve them later from the Not approved tab."
        confirmLabel="Reject"
        destructive
        onConfirm={() => run(rejectUser)}
      />
      {pending && <p className="text-xs text-muted-foreground">Saving...</p>}
      {result && !pending && (
        <p
          role="status"
          className={cn(
            "max-w-64 text-xs sm:text-right",
            !result.ok ? "text-destructive" : result.warning ? "text-warning" : "text-success",
          )}
        >
          {result.message}
        </p>
      )}
    </div>
  );
}
