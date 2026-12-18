import { Check, Minus } from "lucide-react";
import type { Cell } from "@/content/pricing";
import { cn } from "@/lib/utils";

// One cell of a comparison table: a tick, a dash, or a short label like "Limited".
export function CompareCell({ value, strong }: { value: Cell; strong?: boolean }) {
  if (value === true) {
    return (
      <span
        className={cn(
          "inline-grid size-6 place-items-center rounded-full",
          strong ? "bg-primary text-white" : "bg-primary/12 text-primary",
        )}
      >
        <Check aria-hidden className="size-3.5" strokeWidth={3} />
        <span className="sr-only">Included</span>
      </span>
    );
  }
  if (value === false) {
    return (
      <span className="inline-grid size-6 place-items-center text-muted-foreground/50">
        <Minus aria-hidden className="size-4" />
        <span className="sr-only">Not included</span>
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        value === "Coming soon" ? "bg-highlight/20 text-warning" : strong ? "bg-primary/12 text-primary" : "bg-muted text-muted-foreground",
      )}
    >
      {value}
    </span>
  );
}
