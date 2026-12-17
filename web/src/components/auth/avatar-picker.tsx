"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Camera, Trash2, UserRound } from "lucide-react";
import { AVATAR_TYPES, avatarProblem } from "@/lib/validations/auth";

type Props = {
  file: File | null;
  onChange: (file: File | null) => void;
  /** The photo the user already has (edit profile, Google). */
  currentImage?: string | null;
  label?: string;
};

// Round photo preview with "Upload photo" and "Remove". JPG, PNG or WebP up to 2 MB.
export function AvatarPicker({ file, onChange, currentImage, label = "Profile photo" }: Props) {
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

  return (
    <div className="flex items-center gap-4">
      <div className="relative size-16 shrink-0 overflow-hidden rounded-full bg-secondary ring-4 ring-secondary">
        {shown ? (
          // A plain <img>: the preview is a local blob address, which next/image can't load.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown} alt="" className="size-full object-cover" />
        ) : (
          <UserRound aria-hidden="true" className="size-full p-3.5 text-primary/60" />
        )}
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">
          {label} <span className="font-normal text-muted-foreground">(optional)</span>
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <label
            htmlFor={inputId}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50"
          >
            <Camera aria-hidden="true" className="size-3.5" />
            {file || currentImage ? "Change photo" : "Upload photo"}
            <input
              ref={inputRef}
              id={inputId}
              type="file"
              accept={AVATAR_TYPES.join(",")}
              onChange={(event) => onSelect(event.target.files?.[0])}
              className="sr-only"
            />
          </label>
          {file && (
            <button
              type="button"
              onClick={() => {
                choose(null);
                setError(null);
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Trash2 aria-hidden="true" className="size-3.5" />
              Remove
            </button>
          )}
        </div>
        <p className={error ? "mt-1 text-xs font-medium text-destructive" : "mt-1 text-xs text-muted-foreground"}>
          {error ?? "JPG, PNG or WebP, up to 2 MB."}
        </p>
      </div>
    </div>
  );
}