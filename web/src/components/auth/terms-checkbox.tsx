import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type Props = Omit<ComponentProps<"input">, "type"> & { error?: string };

const linkStyle = "font-medium text-foreground underline underline-offset-4 hover:text-soft-blue";

// "I agree to the Terms of Service, Refund Policy and Privacy Policy." Links open in a new tab,
// so the form isn't lost.
export function TermsCheckbox({ error, className, id = "acceptTerms", ...props }: Props) {
  return (
    <div className={className}>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-2.5 text-sm text-muted-foreground">
        <input
          id={id}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(
            "mt-0.5 size-4 shrink-0 cursor-pointer rounded border-border accent-[#3158c8]",
            error && "outline outline-1 outline-destructive",
          )}
          {...props}
        />
        <span>
          I have read and agree to the{" "}
          <Link href="/terms" target="_blank" className={linkStyle}>
            Terms of Service
          </Link>
          ,{" "}
          <Link href="/refund" target="_blank" className={linkStyle}>
            Refund Policy
          </Link>{" "}
          and{" "}
          <Link href="/privacy" target="_blank" className={linkStyle}>
            Privacy Policy
          </Link>
          .
        </span>
      </label>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}