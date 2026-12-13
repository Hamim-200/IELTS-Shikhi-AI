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
  /** Bigger, more decorative style: pill label and stylish description. Only for tone="dark". */
  featured?: boolean;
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
  featured = false,
  align = "center",
  className,
}: Props) {
  const dark = tone === "dark";
  const fancy = dark && featured;

  return (
    <div
      className={cn(
        fancy ? "max-w-3xl" : "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      {eyebrow && (
        <p
          className={cn(
            "font-semibold uppercase",
            fancy
              ? "inline-flex items-center gap-2 rounded-full border border-soft-blue/30 bg-soft-blue/10 px-4 py-1.5 text-xs tracking-[0.2em] text-soft-blue"
              : "text-sm tracking-wider",
            !fancy && (dark ? "text-soft-blue" : "text-primary"),
          )}
        >
          {fancy && (
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-soft-blue motion-safe:animate-pulse"
            />
          )}
          {eyebrow}
        </p>
      )}
      <h2
        id={id}
        className={cn(
          "font-heading font-extrabold tracking-tight",
          fancy ? "text-4xl leading-[1.1] sm:text-5xl" : "text-3xl sm:text-4xl",
          eyebrow && (fancy ? "mt-5" : "mt-3"),
          dark ? "text-white" : "text-foreground",
          dark &&
            gradient &&
            "bg-linear-to-r from-indigo-300 via-sky-300 to-teal-300 bg-clip-text pb-1 text-transparent",
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            fancy
              ? "mt-5 font-accent text-xl font-medium tracking-wide md:text-2xl"
              : "mt-4 text-base sm:text-lg",
            dark ? "text-white/70" : "text-muted-foreground",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}