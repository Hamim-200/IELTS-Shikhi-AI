"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Camera, UserRound, X } from "lucide-react";
import { AVATAR_TYPES, avatarProblem } from "@/lib/validations/auth";
import { cn } from "@/lib/utils";

type Props = {
  file: File | null;
  onChange: (file: File | null) => void;
  /** The photo the user already has (edit profile, Google). */
  currentImage?: string | null;
  label?: string;
  /** Small version for the register form: a small round photo with one line of text. */
  compact?: boolean;
};

// Round photo you click to choose a picture. JPG, PNG or WebP up to 2 MB.
export function AvatarPicker({ file, onChange, currentImage, label = "Profile photo", compact = false }: Props) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  // Free the local preview address when it changes or the form closes.
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const choose = (next: File | null) => {
    setPreview(next ? URL.createObjectURL(next) : null);
    onChange(next);
  };

  const onSelect = (selected: File | undefined) => {
    if (!selected) return;
    const problem = avatarProblem(selected);
    setError(problem);
    choose(problem ? null : selected);
    if (inputRef.current) inputRef.current.value = "";
  };

  const shown = (file && preview) ?? currentImage ?? null;
  const hint = error ?? (compact ? "Optional, up to 2 MB" : "JPG, PNG or WebP, up to 2 MB.");

  return (
    <div className={cn("flex items-center", compact ? "gap-3" : "gap-4")}>
      <div className="relative shrink-0">
        <label
          htmlFor={inputId}
          title="Choose a profile photo"
          className={cn(
            "group relative flex cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-primary/20",
            compact ? "size-12" : "size-20",
            shown ? "border-transparent" : "border-input bg-foreground/[0.03] hover:border-soft-blue/60",
          )}
        >
          {shown ? (
            // A plain <img>: the preview is a local blob address, which next/image can't load.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shown} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
          ) : (
            <UserRound aria-hidden="true" className={cn("text-muted-foreground", compact ? "size-5" : "size-8")} />
          )}
          <span className="absolute inset-0 flex items-center justify-center bg-navy/50 opacity-0 transition-opacity group-hover:opacity-100">
            <Camera aria-hidden="true" className="size-5 text-white" />
          </span>
          <span className="sr-only">{file || currentImage ? "Change photo" : "Upload photo"}</span>
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept={AVATAR_TYPES.join(",")}
            onChange={(event) => onSelect(event.target.files?.[0])}
            className="sr-only"
          />
        </label>
        {file ? (
          <button
            type="button"
            onClick={() => {
              choose(null);
              setError(null);
            }}
            aria-label="Remove photo"
            className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-card text-muted-foreground shadow-card ring-1 ring-border outline-none transition-colors hover:text-destructive focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-3.5" />
          </button>
        ) : (
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute -bottom-0.5 -right-0.5 flex items-center justify-center rounded-full bg-[#3158c8] text-white ring-2 ring-card",
              compact ? "size-5" : "size-6",
            )}
          >
            <Camera className="size-3" />
          </span>
        )}
      </div>

      {compact ? (
        <div className="min-w-0">
          <label htmlFor={inputId} className="cursor-pointer text-[13px] font-semibold text-foreground/90 hover:text-foreground">
            {file || currentImage ? "Change photo" : "Add a profile photo"}
          </label>
          <p className={cn("text-xs", error ? "font-medium text-destructive" : "text-muted-foreground")}>{hint}</p>
        </div>
      ) : (
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground">
            {label} <span className="font-normal text-muted-foreground">(optional)</span>
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">Click the photo to choose a picture.</p>
          <p className={error ? "mt-1 text-xs font-medium text-destructive" : "mt-1 text-xs text-muted-foreground"}>{hint}</p>
        </div>
      )}
    </div>
  );
}