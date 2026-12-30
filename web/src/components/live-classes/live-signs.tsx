"use client";

import Link from "next/link";
import { CalendarClock, Video } from "lucide-react";
import { useLive } from "@/components/live-classes/live-provider";
import { formatTime } from "@/components/learning/ui";
import type { Role } from "@/lib/auth/roles";
import { LIVE_CLASSES_PATH, startsIn } from "@/lib/live-classes/types";
import { cn } from "@/lib/utils";

/** What the join button says for each role. */
export const joinLabel: Record<Role, string> = { student: "Join class", teacher: "Start class", admin: "Open class" };

/** The pulsing dot that means "on air". */
export function LiveDot({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("relative flex size-2.5 shrink-0", className)}>
      <span className="absolute inset-0 rounded-full bg-current opacity-60 motion-safe:animate-ping" />
      <span className="relative size-full rounded-full bg-current" />
    </span>
  );
}

/** In the top bar on every dashboard page while a class is on. */
export function LivePill() {
  const { live } = useLive();
  if (!live.length) return null;
  return (
    <Link href={LIVE_CLASSES_PATH} aria-label={`Live now: ${live.map((item) => item.title).join(", ")}`} className="inline-flex h-9 shrink-0 items-center gap-2 rounded-full bg-red-600 px-3.5 text-sm font-bold text-white outline-none transition-[filter] hover:brightness-110 focus-visible:ring-[3px] focus-visible:ring-red-600/40">
      <LiveDot />
      Live<span className="-ml-1 hidden sm:inline">now</span>
    </Link>
  );
}

/** On the dashboard home: every class that is on, or the next one within a day. */
export function LiveBanner({ role }: { role: Role }) {
  const { live, next, now } = useLive();
  if (live.length) {
    return live.map((item) => (
      <section key={item.id} aria-label={`Live now: ${item.title}`} className="flex flex-wrap items-center gap-4 rounded-3xl bg-red-600 p-6 text-white shadow-lift">
        <span className="grid size-14 shrink-0 place-items-center rounded-full bg-white/15"><Video aria-hidden="true" className="size-6" /></span>
        <div className="min-w-0 flex-1 basis-52">
          <p className="flex items-center gap-2 text-sm font-bold"><LiveDot />Live now</p>
          <p className="break-words font-heading text-xl font-bold">{item.title}</p>
          <p className="text-sm">{item.teacher.name} · until {formatTime(new Date(item.endsAt))}</p>
        </div>
        <a href={item.link} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center rounded-full bg-white px-6 text-sm font-bold text-red-700 outline-none hover:bg-white/90 focus-visible:ring-4 focus-visible:ring-white/50">{joinLabel[role]}</a>
      </section>
    ));
  }
  if (!next) return null;
  return (
    <Link href={LIVE_CLASSES_PATH} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft outline-none transition-colors hover:border-primary/40 focus-visible:ring-[3px] focus-visible:ring-ring/50">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary"><CalendarClock aria-hidden="true" className="size-5" /></span>
      <span className="min-w-0">
        <span className="block break-words font-semibold">{next.title}</span>
        <span className="block text-sm text-muted-foreground">Live class {startsIn(next.startsAt, now)}, at {formatTime(new Date(next.startsAt))} · {next.teacher.name}</span>
      </span>
    </Link>
  );
}
