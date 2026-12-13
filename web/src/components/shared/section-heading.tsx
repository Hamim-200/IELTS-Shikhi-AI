import { cn } from "@/lib/utils";

type Props = {
  title: string;
  /** Small label above the title. */
  eyebrow?: string;
  description?: string;
  /** Used by the section's aria-labelledby. */
  id?: string;
  /** Use "dark" on a dark section background. */
  tone?: "light" | "dark";
  /** Gradient title text. Only for tone="dark". */
  gradient?: boolean;
  align?: "center" | "left";
  className?: string;
};

// The heading block at the top of a homepage section.
export function SectionHeading({
  title,
  eyebrow,
  description,
  id,
  tone = "light",
  gradient = false,
  align = "center",
  className,
}: Props) {
  const dark = tone === "dark";

  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && (
        <p
          className={cn(
            "text-sm font-semibold uppercase tracking-wider",
            dark ? "text-soft-blue" : "text-primary",
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2
        id={id}
        className={cn(
          "font-heading text-3xl font-extrabold tracking-tight sm:text-4xl",
          eyebrow && "mt-3",
          dark ? "text-white" : "text-foreground",
          dark && gradient && "bg-linear-to-r from-white via-soft-blue to-white bg-clip-text pb-1 text-transparent",
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-4 text-base sm:text-lg",
            dark ? "text-white/70" : "text-muted-foreground",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}