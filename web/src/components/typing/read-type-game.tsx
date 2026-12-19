"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, Keyboard } from "lucide-react";
import { PassageReader } from "@/components/typing/passage-reader";
import { TypingRound } from "@/components/typing/typing-round";
import { gamesCopy } from "@/content/typing-games";
import { modeHref } from "@/lib/games/typing/path";
import type { TypingExercise } from "@/lib/games/typing/types";

// Read & Type: 1. read the passage with its key words, 2. type it, 3. see the results, then go to the next passage.

type Props = {
  exercise: TypingExercise;
  label: string;
  next: { slug: string; title: string } | null;
};

export function ReadTypeGame({ exercise, label, next }: Props) {
  const [step, setStep] = useState<"read" | "type">("read");

  // Put the passage in the address (?p=...), so a page refresh keeps the same passage.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("p") !== exercise.slug) {
      url.searchParams.set("p", exercise.slug);
      window.history.replaceState(null, "", url);
    }
  }, [exercise.slug]);

  if (step === "read") {
    return (
      <div className="space-y-5">
        <PassageReader exercise={exercise} label={label} />
        <button
          type="button"
          onClick={() => setStep("type")}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 font-semibold text-primary-foreground shadow-soft transition-[filter] hover:brightness-110"
        >
          <Keyboard aria-hidden="true" className="size-5" />
          {gamesCopy.startTyping}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-heading text-xl font-bold text-foreground">
          {label}: {exercise.title}
        </h2>
        <button type="button" onClick={() => setStep("read")} className="text-sm font-semibold text-primary hover:underline">
          Read it again
        </button>
      </div>
      <TypingRound
        exerciseId={exercise.id}
        mode="read-type"
        target={exercise.passage}
        keyWords={exercise.keyWords}
        resultActions={(round) =>
          !round.stats.completed ? null : next ? (
            <Link
              href={modeHref("read-type", next.slug)}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-[filter] hover:brightness-110"
            >
              Next passage: {next.title}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          ) : (
            <Link
              href={modeHref("daily")}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-[filter] hover:brightness-110"
            >
              <CalendarDays aria-hidden="true" className="size-4" />
              All passages done! Try the Daily Challenge
            </Link>
          )
        }
      />
    </div>
  );
}
