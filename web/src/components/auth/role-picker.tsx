"use client";

import { GraduationCap, Presentation } from "lucide-react";
import { roleOptions } from "@/content/auth";
import type { PublicRole } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";

const icons = { student: GraduationCap, teacher: Presentation } as const;

type Props = {
  value?: PublicRole;
  onChange: (role: PublicRole) => void;
  error?: string;
};

// Two cards: Student or Teacher. Admin is never offered.
export function RolePicker({ value, onChange, error }: Props) {
  return (
    <fieldset aria-describedby={error ? "role-error" : undefined}>
      <legend className="text-sm font-medium text-foreground">I am a</legend>
      <div className="mt-1.5 grid grid-cols-2 gap-3">
        {roleOptions.map((option) => {
          const Icon = icons[option.value];
          const checked = value === option.value;
          return (
            <label
              key={option.value}
              className={cn(
                "relative flex cursor-pointer items-center gap-3 rounded-xl border bg-background px-3.5 py-3 transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50",
                checked ? "border-primary bg-secondary" : "border-border hover:border-primary/40",
                error && !value && "border-destructive/60",
              )}
            >
              <input
                type="radio"
                name="role"
                value={option.value}
                checked={checked}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors",
                  checked ? "bg-primary text-white" : "bg-muted text-muted-foreground",
                )}
              >
                <Icon aria-hidden="true" className="size-4.5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-foreground">{option.label}</span>
                <span className="block text-xs leading-snug text-muted-foreground">{option.hint}</span>
              </span>
            </label>
          );
        })}
      </div>
      {error && (
        <p id="role-error" className="mt-1.5 text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </fieldset>
  );
}