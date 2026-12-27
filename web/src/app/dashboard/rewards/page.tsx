import type { Metadata } from "next";
import { Suspense } from "react";
import {
  BookOpen,
  BrickWall,
  CalendarDays,
  CheckCircle2,
  Compass,
  Construction,
  Crosshair,
  Flame,
  Footprints,
  Gauge,
  Library,
  PenLine,
  Puzzle,
  RefreshCw,
  Scissors,
  Spool,
  Sun,
  Target,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { LevelCard } from "@/components/typing/level-card";
import { UserAvatar } from "@/components/shared/user-avatar";
import { getProgressView, weeklyLeaderboard, type GoalView } from "@/lib/db/typing-progress";
import { requirePlayer } from "@/lib/games/access";
import { BADGES, type BadgeIcon } from "@/lib/games/typing/rewards";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Rewards", robots: { index: false, follow: false } };

const badgeIcons: Record<BadgeIcon, LucideIcon> = {
  footprints: Footprints,
  target: Target,
  crosshair: Crosshair,
  book: BookOpen,
  flame: Flame,
  calendar: CalendarDays,
  pen: PenLine,
  refresh: RefreshCw,
  gauge: Gauge,
  compass: Compass,
  sun: Sun,
  puzzle: Puzzle,
  library: Library,
  scissors: Scissors,
  spool: Spool,
  brick: BrickWall,
  crane: Construction,
};

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Asia/Dhaka" });

function GoalRow({ goal }: { goal: GoalView }) {
  const percent = Math.round((goal.value / goal.target) * 100);
  return (
    <li className="rounded-xl border border-border bg-muted/40 p-3">
      <div className="flex items-start justify-between gap-3 text-sm">
        <span className={cn("font-medium text-foreground", goal.done && "text-success")}>
          {goal.done && <CheckCircle2 aria-hidden="true" className="mr-1 inline size-4" />}
          {goal.title}
        </span>
        <span className="shrink-0 rounded-full bg-highlight/20 px-2 py-0.5 text-xs font-bold text-warning dark:text-highlight">+{goal.xp} XP</span>
      </div>
      <div className="mt-2 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
          <div className={cn("h-full rounded-full", goal.done ? "bg-success" : "bg-primary")} style={{ width: `${percent}%` }} />
        </div>
        <span className="text-xs tabular-nums text-muted-foreground">
          {goal.value}/{goal.target}
        </span>
      </div>
    </li>
  );
}

async function Rewards() {
  const user = await requirePlayer("/dashboard/rewards");
  const [progress, leaders] = await Promise.all([getProgressView(user.id), weeklyLeaderboard(10)]);
  const earned = new Map(progress.badges.map((badge) => [badge.id, badge.at]));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <LevelCard progress={progress} />

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h2 className="font-heading text-lg font-bold text-foreground">Today&apos;s missions</h2>
          <p className="text-sm text-muted-foreground">New missions every day at midnight (Bangladesh time).</p>
          <ul className="mt-4 space-y-3">
            {progress.missions.map((goal) => (
              <GoalRow key={goal.id} goal={goal} />
            ))}
          </ul>
        </section>
        <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h2 className="font-heading text-lg font-bold text-foreground">Weekly challenge</h2>
          <p className="text-sm text-muted-foreground">One big goal each week, Monday to Sunday.</p>
          <ul className="mt-4">
            <GoalRow goal={progress.weekly} />
          </ul>
          <p className="mt-4 text-sm text-muted-foreground">
            You earned <span className="font-semibold text-foreground">{progress.weekXp} XP</span> this week.
          </p>
        </section>
      </div>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
        <h2 className="font-heading text-lg font-bold text-foreground">
          Badges <span className="text-sm font-medium text-muted-foreground">({earned.size} of {BADGES.length})</span>
        </h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {BADGES.map((badge) => {
            const Icon = badgeIcons[badge.icon];
            const at = earned.get(badge.id);
            return (
              <li key={badge.id} className={cn("flex items-start gap-3 rounded-xl border p-3", at ? "border-highlight/50 bg-highlight/10" : "border-border bg-muted/30 opacity-70")}>
                <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", at ? "bg-highlight text-highlight-foreground" : "bg-muted text-muted-foreground")}>
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-foreground">{badge.title}</span>
                  <span className="block text-xs text-muted-foreground">{badge.description}</span>
                  {at && <span className="mt-0.5 block text-xs font-medium text-warning dark:text-highlight">Earned {dateFormat.format(at)}</span>}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <div>
        <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-foreground">
            <Trophy aria-hidden="true" className="size-5 text-highlight" />
            This week&apos;s leaderboard
          </h2>
          <p className="text-sm text-muted-foreground">XP rewards accuracy, so careful learners climb fastest. First names only.</p>
          {leaders.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">No one has earned XP this week yet. Be the first!</p>
          ) : (
            <ol className="mt-4 space-y-2">
              {leaders.map((row) => (
                <li key={row.userId} className={cn("flex items-center gap-3 rounded-xl px-3 py-2", row.userId === user.id ? "bg-secondary" : "bg-muted/40")}>
                  <span className={cn("w-6 text-center font-heading font-extrabold tabular-nums", row.rank <= 3 ? "text-warning dark:text-highlight" : "text-muted-foreground")}>{row.rank}</span>
                  <UserAvatar name={row.name} image={row.image} className="size-8 text-xs" />
                  <span className="flex-1 font-medium text-foreground">
                    {row.name}
                    {row.userId === user.id && " (you)"}
                  </span>
                  <span className="font-semibold tabular-nums text-foreground">{row.xp} XP</span>
                </li>
              ))}
            </ol>
          )}
        </section>

      </div>

      <section className="rounded-2xl border border-primary/20 bg-secondary p-5 text-sm text-secondary-foreground">
        <h2 className="font-heading text-base font-bold">How XP works</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Every finished passage: 10 XP plus up to 30 for its length. Accuracy multiplies it: 98%+ ×1.5, 95%+ ×1.25, 90%+ ×1, 80%+ ×0.6, below 80% ×0.25.</li>
          <li>First time you finish a passage in Read &amp; Type: +20. Your first Daily Challenge of the day: double XP.</li>
          <li>Write Your Own: +25 (or +10 if it&apos;s under 50 words). Writing it again after the AI review: +10.</li>
          <li>Word Guess: 10 XP for each word, +5 if you spell it right the first time, plus up to 8 for harder levels. 15 words a day give XP.</li>
          <li>Vocabulary Match: 10 XP for each round, +5 with no mistakes, plus up to 8 for harder levels. 9 rounds a day give XP.</li>
          <li>Sentence Builder: 10 XP for each sentence, +5 if it&apos;s right the first time, plus up to 8 for harder levels. 15 sentences a day give XP.</li>
          <li>Each daily mission: +15. Weekly challenge: +100. Streak bonus: +2 XP per streak day (up to +20) on your first good round of the day.</li>
          <li>XP is given 3 times per passage and mode each day, so new passages beat repeating one.</li>
        </ul>
      </section>
    </div>
  );
}

export default function RewardsPage() {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-6xl animate-pulse rounded-3xl bg-muted" />}>
      <Rewards />
    </Suspense>
  );
}
