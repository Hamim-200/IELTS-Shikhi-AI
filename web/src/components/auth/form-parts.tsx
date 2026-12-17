"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff, type LucideIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

// Small building blocks shared by the register, login, complete-profile and edit-profile forms.

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
};

/** Label + control + error message, linked for screen readers. */
export function FormField({ id, label, error, hint, className, children }: FieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id} className="text-[13px] font-semibold text-foreground/90">
        {label}
      </Label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-xs text-muted-foreground">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

// Plain rounded box without an icon (login and register).
const plainStyle =
  "h-12 rounded-full border-input bg-transparent px-5 text-sm shadow-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/80 hover:border-soft-blue/50 focus-visible:border-soft-blue focus-visible:ring-4 focus-visible:ring-soft-blue/15 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/15";

// Box with an icon on the left (edit profile). Soft grey, turns white with a blue glow when you type.
const inputStyle =
  "h-11 rounded-xl border-border bg-muted/50 pl-10 text-sm shadow-none transition-[background-color,border-color,box-shadow] placeholder:text-muted-foreground/70 hover:border-primary/30 focus-visible:border-primary focus-visible:bg-card focus-visible:ring-4 focus-visible:ring-primary/10 aria-invalid:border-destructive/70 aria-invalid:bg-destructive/[0.03] aria-invalid:focus-visible:ring-destructive/10";

type IconInputProps = ComponentProps<typeof Input> & {
  /** Leave out for the plain rounded style. */
  icon?: LucideIcon;
  /** Pass the field's error so the box turns red and is linked to the message. */
  invalid?: boolean;
};

/** Text box, with an optional icon on the left. */
export function IconInput({ icon: Icon, invalid, id, className, ...props }: IconInputProps) {
  return (
    <div className="group relative">
      {Icon && (
        <Icon
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary"
        />
      )}
      <Input
        id={id}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        className={cn(Icon ? inputStyle : plainStyle, className)}
        {...props}
      />
    </div>
  );
}

/** Password box with the show/hide eye button. */
export function PasswordInput({ className, ...props }: IconInputProps) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <IconInput {...props} type={visible ? "text" : "password"} className={cn("pr-12", className)} />
      <button
        type="button"
        onClick={() => setVisible((value) => !value)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        className="absolute right-2.5 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

/** A message box above or below a form. */
export function FormAlert({ tone = "error", children }: { tone?: "error" | "success" | "info"; children: ReactNode }) {
  const Icon = tone === "success" ? CheckCircle2 : AlertCircle;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm",
        tone === "error" && "border-destructive/30 bg-destructive/5 text-destructive",
        tone === "success" && "border-success/30 bg-success/5 text-success",
        tone === "info" && "border-primary/20 bg-secondary text-secondary-foreground",
      )}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

/** "Or continue with" line between the form and the Google button. */
export function AuthDivider({ label = "Or continue with" }: { label?: string }) {
  return (
    <div className="my-5 flex items-center gap-3 text-xs font-medium text-muted-foreground">
      <span className="h-px flex-1 bg-border" />
      {label}
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

/** Main submit button with the brand gradient. */
export function SubmitButton({ pending, label, pendingLabel }: { pending: boolean; label: string; pendingLabel: string }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-linear-to-r from-[#3158c8] via-[#2449a5] to-[#3158c8] bg-[length:200%_100%] bg-left px-6 text-sm font-semibold text-white shadow-[0_10px_28px_-12px_rgba(49,88,200,0.9)] outline-none transition-[background-position,transform] duration-500 hover:bg-right focus-visible:ring-4 focus-visible:ring-soft-blue/30 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-70"
    >
      {pending && (
        <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
      )}
      {pending ? pendingLabel : label}
    </button>
  );
}