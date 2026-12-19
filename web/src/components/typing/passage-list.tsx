import Link from "next/link";
import { CheckCircle2, Circle, Lock } from "lucide-react";
import type { PathState } from "@/lib/games/typing/path";
import { cn } from "@/lib/utils";

// The list of passages under Read & Type and Write Your Own.
// Done = green tick, open = can play now, locked = finish the one before first.

type Item = { exercise: { id: string; slug: string; title: string }; state: PathState };

export function PassageList({ title, items, currentId, hrefFor }: { title: string; items: Item[]; currentId: string; hrefFor: (slug: string) => string }) {
  return (
    <section className="rounded-3xl border border-border bg-card p-5 shadow-soft">
      <h2 className="font-heading font-bold text-foreground">{title}</h2>
      <ol className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(({ exercise, state }, index) => {
          const current = exercise.id === currentId;
          const Icon = state === "done" ? CheckCircle2 : state === "locked" ? Lock : Circle;
          const content = (
            <>
              <Icon aria-hidden="true" className={cn("size-4 shrink-0", state === "done" ? "text-success" : state === "locked" ? "text-muted-foreground" : "text-primary")} />
              <span className="truncate">
                {index + 1}. {exercise.title}
              </span>
              <span className="sr-only">{state === "done" ? "(done)" : state === "locked" ? "(locked)" : "(open)"}</span>
            </>
          );
          const className = cn(
            "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm",
            current ? "border-primary bg-secondary font-semibold text-secondary-foreground" : "border-border text-foreground",
            state === "locked" && "opacity-60",
          );
          return (
            <li key={exercise.id}>
              {state === "locked" ? (
                <span className={className} title="Finish the passage before this one first.">
                  {content}
                </span>
              ) : (
                <Link href={hrefFor(exercise.slug)} aria-current={current ? "page" : undefined} className={cn(className, "transition-colors hover:border-primary/40")}>
                  {content}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
