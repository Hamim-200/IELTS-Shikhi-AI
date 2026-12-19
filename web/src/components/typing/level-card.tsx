import Link from "next/link";
import { Flame, Sparkles, Trophy } from "lucide-react";
import type { ProgressView } from "@/lib/db/typing-progress";

// Level, XP bar, streak and today's missions. Shown in the dashboard (Games and Rewards).

export function LevelCard({ progress }: { progress: ProgressView }) {
  const missionsDone = progress.missions.filter((mission) => mission.done).length;
  return (
    <section className="relative overflow-hidden rounded-3xl bg-navy p-6 text-white shadow-card sm:p-8">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(60%_90%_at_100%_0%,rgba(49,88,200,0.55),transparent_70%),radial-gradient(40%_60%_at_0%_100%,rgba(45,212,191,0.18),transparent_70%)]"
      />
      <div className="relative grid gap-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">Level {progress.level.level}</p>
          <p className="font-heading text-2xl font-extrabold">{progress.level.title}</p>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/15" aria-hidden="true">
            <div className="h-full rounded-full bg-linear-to-r from-highlight to-amber-300" style={{ width: `${progress.level.percent}%` }} />
          </div>
          <p className="mt-1.5 text-sm text-white/70">
            {progress.level.current} / {progress.level.needed} XP to level {progress.level.level + 1} · {progress.xp} XP total
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-orange-500/20 text-orange-300">
            <Flame aria-hidden="true" className="size-6" />
          </span>
          <div>
            <p className="font-heading text-2xl font-extrabold tabular-nums">
              {progress.streak} {progress.streak === 1 ? "day" : "days"}
            </p>
            <p className="text-sm text-white/70">Daily streak</p>
          </div>
        </div>
        <Link href="/dashboard/rewards" className="flex items-center gap-3 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-white/50">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-highlight/20 text-highlight">
            <Trophy aria-hidden="true" className="size-6" />
          </span>
          <div>
            <p className="font-heading text-2xl font-extrabold tabular-nums">
              {missionsDone}/{progress.missions.length}
            </p>
            <p className="inline-flex items-center gap-1 text-sm text-white/70">
              <Sparkles aria-hidden="true" className="size-3.5" />
              Missions today · rewards
            </p>
          </div>
        </Link>
      </div>
    </section>
  );
}
