"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass } from "lucide-react";
import { keepLevelAction } from "@/app/level-check/actions";
import { takeRememberedCheck } from "@/lib/level-check/remember";
import { levelInfo, type Level } from "@/lib/level-check/types";

/** On the student's dashboard: their level, or an invitation to find it. */
export function LevelCard({ level }: { level: Level | null }) {
  const router = useRouter();
  // The level check was taken before registering: save it now.
  useEffect(() => {
    if (level) return;
    const history = takeRememberedCheck();
    if (history) void keepLevelAction(history).then((kept) => kept && router.refresh()).catch(() => {});
  }, [level, router]);

  const info = level && levelInfo[level];
  return (
    <section aria-label="Your English level" className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border border-border bg-card p-5 shadow-soft">
      {info ? <span className="grid h-14 min-w-14 shrink-0 place-items-center rounded-2xl bg-primary px-3 font-heading text-xl font-extrabold text-primary-foreground">{level}</span> : <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-2xl bg-secondary text-primary"><Compass className="size-6" /></span>}
      <div className="min-w-0 flex-1 basis-52">
        <p className="font-heading text-lg font-bold text-foreground">{info ? info.name : "What's your English level?"}</p>
        <p className="text-sm text-muted-foreground">{info ? `Your starting point: ${info.start.label}, ${info.start.title}` : "A 10-minute check finds the lesson you should start from."}</p>
      </div>
      <Link href="/level-check" className="inline-flex min-h-11 items-center rounded-full border border-border px-5 text-sm font-semibold text-primary outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring">{info ? "Check again" : "Find my level"}</Link>
    </section>
  );
}
