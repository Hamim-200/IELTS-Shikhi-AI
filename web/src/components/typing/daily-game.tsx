"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { TypingRound } from "@/components/typing/typing-round";
import type { TypingExercise } from "@/lib/games/typing/types";

// Daily Challenge: a random passage to type, no reading step.
// After a round the page reloads its data in the background: the speed chart updates and the
// server picks the next random passage. "Next passage" then shows it.

export function DailyGame({ exercise, doubleXp }: { exercise: TypingExercise; doubleXp: boolean }) {
  const router = useRouter();
  const [current, setCurrent] = useState(exercise);
  const [round, setRound] = useState(0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-heading text-xl font-bold text-foreground">{current.title}</h2>
        {doubleXp && round === 0 && (
          <span className="rounded-full bg-highlight px-3 py-1 text-xs font-bold text-highlight-foreground">Double XP for your first one today</span>
        )}
      </div>
      <TypingRound
        key={`${current.id}-${round}`}
        exerciseId={current.id}
        mode="daily"
        target={current.passage}
        keyWords={current.keyWords}
        onSaved={() => router.refresh()}
        resultActions={() => (
          <button
            type="button"
            onClick={() => {
              setCurrent(exercise);
              setRound((value) => value + 1);
            }}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-[filter] hover:brightness-110"
          >
            Next passage
            <ArrowRight aria-hidden="true" className="size-4" />
          </button>
        )}
      />
    </div>
  );
}
