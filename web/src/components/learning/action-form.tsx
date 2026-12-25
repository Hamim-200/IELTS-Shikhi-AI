"use client";

import { useRef, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { button, buttonOutline } from "@/components/learning/ui";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { ActionResult } from "@/lib/learning/types";
import { cn } from "@/lib/utils";

type FormProps = {
  action: (data: FormData) => Promise<ActionResult>;
  children: ReactNode;
  submit: string;
  /** Where to go after saving. Without it, the form stays on the page. */
  next?: string;
  /** Empty the form after saving. */
  reset?: boolean;
  className?: string;
};

/** A form that calls a server action. If saving fails, everything the person typed stays in place. */
export function ActionForm({ action, children, submit, next, reset, className }: FormProps) {
  const [pending, start] = useTransition();
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  return (
    <form
      ref={form}
      className={cn("space-y-4", className)}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        start(async () => {
          const result = await action(data).catch((): ActionResult => ({ ok: false, error: "Couldn't save. Please try again." }));
          if (!result.ok) {
            toast.error(result.error);
            return;
          }
          toast.success(result.message ?? "Saved");
          if (reset) form.current?.reset();
          if (next) router.push(next);
          else router.refresh();
        });
      }}
    >
      {children}
      <button type="submit" disabled={pending} className={button}>
        {pending ? "Saving…" : submit}
      </button>
    </form>
  );
}

type ButtonProps = {
  action: () => Promise<ActionResult>;
  children: ReactNode;
  confirm?: { title: string; text: string; label: string };
  danger?: boolean;
  primary?: boolean;
};

/** One button that calls a server action, with an optional "Are you sure?" box. */
export function ActionButton({ action, children, confirm, danger, primary }: ButtonProps) {
  const [pending, start] = useTransition();
  const router = useRouter();
  const run = () =>
    start(async () => {
      const result = await action().catch((): ActionResult => ({ ok: false, error: "Something went wrong. Please try again." }));
      if (result.ok) {
        toast.success(result.message ?? "Done");
        router.refresh();
      } else toast.error(result.error);
    });
  const trigger = (
    <button type="button" disabled={pending} onClick={confirm ? undefined : run} className={cn(primary ? button : buttonOutline, "h-9", danger && "text-destructive hover:border-destructive/40")}>
      {pending ? "Working…" : children}
    </button>
  );
  if (!confirm) return trigger;
  return <ConfirmDialog trigger={trigger} title={confirm.title} description={confirm.text} confirmLabel={confirm.label} destructive={danger} onConfirm={run} />;
}
