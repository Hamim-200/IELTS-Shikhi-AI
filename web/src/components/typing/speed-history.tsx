import { TrendingDown, TrendingUp } from "lucide-react";
import type { RecentRound } from "@/lib/db/typing-progress";
import { cn } from "@/lib/utils";

// "Your speed so far": the last finished typing rounds as small bars, oldest on the left.
// Used on the Daily Challenge page and the dashboard.

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Dhaka" });

export function SpeedHistory({ rounds, title = "Your speed so far" }: { rounds: RecentRound[]; title?: string }) {
  const list = rounds.filter((round) => round.kind === "typing" && round.completed && round.wpm !== null).slice(0, 10).reverse();
  if (!list.length) {
    return (
      <section className="rounded-3xl border border-border bg-card p-6 shadow-soft">
        <h2 className="font-heading font-bold text-foreground">{title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">Finish your first passage and your speed will show here.</p>
      </section>
    );
  }
  const max = Math.max(...list.map((round) => round.wpm ?? 0), 10);
  const first = list[0].wpm ?? 0;
  const last = list.at(-1)?.wpm ?? 0;
  const change = last - first;

  return (
    <section className="h-fit rounded-3xl border border-border bg-card p-6 shadow-soft">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-heading font-bold text-foreground">{title}</h2>
        {list.length > 1 && (
          <p className={cn("inline-flex items-center gap-1 text-sm font-semibold", change >= 0 ? "text-success" : "text-warning")}>
            {change >= 0 ? <TrendingUp aria-hidden="true" className="size-4" /> : <TrendingDown aria-hidden="true" className="size-4" />}
            {change >= 0 ? "+" : ""}
            {change} WPM compared with {list.length - 1} {list.length === 2 ? "round" : "rounds"} ago
          </p>
        )}
      </div>
      <ol className="mt-5 flex h-40 items-end gap-2" aria-label="Speed in your last rounds, oldest first">
        {list.map((round, i) => (
          <li key={i} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
            <span className="text-xs font-semibold tabular-nums text-foreground">{round.wpm}</span>
            <span
              aria-hidden="true"
              className={cn("w-full max-w-10 rounded-t-lg", i === list.length - 1 ? "bg-primary" : "bg-primary/35")}
              style={{ height: `${Math.max(6, ((round.wpm ?? 0) / max) * 100)}%` }}
            />
            <span className="sr-only">
              {round.wpm} WPM, {round.accuracy}% accuracy, {dateFormat.format(round.createdAt)}
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-2 flex justify-between text-xs text-muted-foreground" aria-hidden="true">
        <span>{dateFormat.format(list[0].createdAt)}</span>
        <span>Latest</span>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">Words per minute in your last {list.length} finished rounds (Read &amp; Type and Daily Challenge).</p>
    </section>
  );
}
