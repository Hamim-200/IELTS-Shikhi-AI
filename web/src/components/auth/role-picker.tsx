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

// Two plain pill buttons: Student or Teacher. Admin is never offered.
export function RolePicker({ value, onChange, error }: Props) {
  return (
    <fieldset aria-describedby={error ? "role-error" : undefined} className="min-w-0">
      <legend className="text-[13px] font-semibold text-foreground/90">I am a</legend>
      <div className="mt-1.5 grid grid-cols-2 gap-2.5">
        {roleOptions.map((option) => {
          const Icon = icons[option.value];
          const checked = value === option.value;
          return (
            <label
              key={option.value}
              title={option.hint}
              className={cn(
                "flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full border text-sm font-medium transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-soft-blue/15",
                checked
                  ? "border-soft-blue bg-soft-blue/15 text-foreground"
                  : "border-input text-muted-foreground hover:border-soft-blue/50 hover:text-foreground",
                error && !value && "border-destructive",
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
              <Icon aria-hidden="true" className="size-4" />
              {option.label}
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