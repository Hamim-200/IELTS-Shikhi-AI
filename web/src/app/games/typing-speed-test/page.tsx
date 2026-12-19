import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, CalendarDays, Flame, Gauge, Keyboard, LayoutDashboard, PenLine, Sparkles, type LucideIcon } from "lucide-react";
import { GameShell, getPlayer, LoginCard } from "@/components/typing/game-shell";
import { gameModes, gamesCopy, modeOrder } from "@/content/typing-games";
import { listPassages } from "@/lib/db/typing-exercises";
import { getProgressView } from "@/lib/db/typing-progress";
import { currentPassage, GAME_HOME, modeHref } from "@/lib/games/typing/path";
import type { GameMode } from "@/lib/games/typing/types";

export const metadata: Metadata = { title: gamesCopy.title, description: gamesCopy.tagline };

const icons: Record<GameMode, LucideIcon> = { "read-type": Keyboard, daily: CalendarDays, write: PenLine };

// The typing game's own page: /games/typing-speed-test (Games in the navbar → Typing Speed Test).
export default function TypingGamePage() {
  return (
    <GameShell title={gamesCopy.title} text={gamesCopy.tagline} back={gamesCopy.allGames}>
      <div className="space-y-8">
        <Suspense fallback={<div aria-hidden="true" className="h-28 animate-pulse rounded-3xl bg-muted" />}>
          <PlayerStrip />
        </Suspense>

        <ul className="grid gap-5 md:grid-cols-3">
          {modeOrder.map((id, index) => {
            const mode = gameModes[id];
            const Icon = icons[id];
            return (
              <li key={id}>
                <Link
                  href={modeHref(id)}
                  className="group flex h-full flex-col rounded-3xl border border-border bg-card p-6 shadow-soft outline-none transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card focus-visible:ring-4 focus-visible:ring-ring/30"
                >
                  <span className="flex items-center justify-between">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                      <Icon aria-hidden="true" className="size-6" />
                    </span>
                    <span className="text-sm font-semibold text-muted-foreground">{index + 1}</span>
                  </span>
                  <span className="mt-5 font-heading text-xl font-bold text-foreground">{mode.title}</span>
                  <span className="mt-2 text-sm text-muted-foreground">{mode.short}</span>
                  <span className="mt-4 text-xs font-semibold text-foreground/70">{mode.steps.join("  →  ")}</span>
                  <span className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-semibold text-primary">
                    Play
                    <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </GameShell>
  );
}

/** Level, XP, streak and best speed for a logged-in player; a login card for everyone else. */
async function PlayerStrip() {
  const { user, allowed } = await getPlayer();
  if (!user || !allowed) return <LoginCard next={GAME_HOME} pending={Boolean(user)} />;
  const [passages, progress] = await Promise.all([listPassages(), getProgressView(user.id)]);
  const next = currentPassage(passages, progress.finished);
  const items = [
    { icon: Sparkles, label: `Level ${progress.level.level} · ${progress.level.title}`, value: `${progress.xp} XP` },
    { icon: Flame, label: "Daily streak", value: `${progress.streak} ${progress.streak === 1 ? "day" : "days"}` },
    { icon: Gauge, label: "Best speed", value: `${progress.counts.bestWpm} WPM` },
    { icon: Keyboard, label: "Passages finished", value: `${progress.finished.length} / ${passages.length}` },
  ];
  return (
    <section className="rounded-3xl bg-navy p-6 text-white shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-heading text-lg font-bold">Hi {user.name.split(" ")[0]}! {next ? `Next passage: ${next.title}` : ""}</p>
        <Link href="/dashboard/games" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/80 hover:text-white">
          <LayoutDashboard aria-hidden="true" className="size-4" />
          My results in the dashboard
        </Link>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/10">
            <dt className="flex items-center gap-1.5 text-xs text-white/70">
              <item.icon aria-hidden="true" className="size-3.5" />
              {item.label}
            </dt>
            <dd className="mt-1 font-heading text-2xl font-extrabold tabular-nums">{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
