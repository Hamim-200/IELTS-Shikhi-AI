import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const tones = {
  light: "bg-background",
  white: "bg-card",
  dark: "bg-navy text-white",
} as const;

type Props = {
  children: ReactNode;
  /** Lets links like /#skills jump to this section. */
  id?: string;
  /** The id of the section's heading, for screen readers. */
  labelledBy?: string;
  tone?: keyof typeof tones;
  className?: string;
};

// The standard wrapper for every homepage section: background, spacing and width.
export function Section({ children, id, labelledBy, tone = "light", className }: Props) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn("py-16 sm:py-20 lg:py-24", tones[tone], className)}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">{children}</div>
    </section>
  );
}