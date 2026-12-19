"use client";

import { useState } from "react";
import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { BanglaToggle, ExpressionsAndTips, Objectives, PassageCard, VocabularyList } from "@/components/typing/exercise-study";
import { RoundResults } from "@/components/typing/round-results";
import { TypingRound, type SavedRound } from "@/components/typing/typing-round";
import { WritingTask } from "@/components/typing/writing-task";
import { cycleSteps } from "@/content/typing-games";
import type { TypingExercise } from "@/lib/games/typing/types";
import { cn } from "@/lib/utils";

// Read & Type and the Daily Challenge: READ → UNDERSTAND → TYPE → LEARN → CREATE.

type Step = (typeof cycleSteps)[number]["id"];

type Props = { exercise: TypingExercise; mode: "read-type" | "daily" };

const buttonStyle =
  "inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground outline-none transition-[filter] hover:brightness-110 focus-visible:ring-4 focus-visible:ring-ring/40";
const ghostStyle =
  "inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40";

export function LearningCycle({ exercise, mode }: Props) {
  const [step, setStep] = useState<Step>("read");
  const [reached, setReached] = useState(0);
  const [round, setRound] = useState<SavedRound | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [showBangla, setShowBangla] = useState(true);
  const index = cycleSteps.findIndex((item) => item.id === step);

  function go(next: Step) {
    const nextIndex = cycleSteps.findIndex((item) => item.id === next);
    setReached((value) => Math.max(value, nextIndex));
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ol className="flex flex-wrap items-center gap-1.5" aria-label="Learning steps">
          {cycleSteps.map((item, i) => {
            const open = i <= reached && !(item.id === "learn" && !round);
            return (
              <li key={item.id} className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!open}
                  onClick={() => setStep(item.id)}
                  aria-current={item.id === step ? "step" : undefined}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold transition-colors",
                    item.id === step && "bg-primary text-primary-foreground",
                    item.id !== step && i < index && "bg-secondary text-secondary-foreground",
                    item.id !== step && i >= index && "bg-muted text-muted-foreground",
                    !open && "opacity-60",
                  )}
                >
                  {i < reached && item.id !== step ? <Check aria-hidden="true" className="size-3.5" /> : <span className="tabular-nums">{i + 1}</span>}
                  {item.label}
                </button>
                {i < cycleSteps.length - 1 && <span aria-hidden="true" className="h-px w-3 bg-border" />}
              </li>
            );
          })}
        </ol>
        <BanglaToggle on={showBangla} onChange={setShowBangla} />
      </div>

      {step === "read" && (
        <div className="space-y-5">
          <PassageCard exercise={exercise} />
          <Objectives items={exercise.objectives} />
          <button type="button" className={buttonStyle} onClick={() => go("understand")}>
            I&apos;ve read it
            <ArrowRight aria-hidden="true" className="size-4" />
          </button>
        </div>
      )}

      {step === "understand" && (
        <div className="space-y-5">
          <VocabularyList exercise={exercise} showBangla={showBangla} />
          <ExpressionsAndTips exercise={exercise} showBangla={showBangla} />
          <button type="button" className={buttonStyle} onClick={() => go("type")}>
            Start typing
            <ArrowRight aria-hidden="true" className="size-4" />
          </button>
        </div>
      )}

      {step === "type" && (
        <TypingRound
          key={attempt}
          exerciseId={exercise.id}
          mode={mode}
          target={exercise.passage}
          vocabulary={exercise.vocabulary}
          hideResults
          onSaved={(saved) => {
            setRound(saved);
            go("learn");
          }}
        />
      )}

      {step === "learn" && round && (
        <RoundResults stats={round.stats} reward={round.reward} vocabulary={exercise.vocabulary} showBangla={showBangla}>
          <button
            type="button"
            className={ghostStyle}
            onClick={() => {
              setAttempt((value) => value + 1);
              setStep("type");
            }}
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            Type it again
          </button>
          <button type="button" className={buttonStyle} onClick={() => go("create")}>
            Next: write your own
            <ArrowRight aria-hidden="true" className="size-4" />
          </button>
        </RoundResults>
      )}

      {step === "create" && <WritingTask exercise={exercise} showBangla={showBangla} />}
    </div>
  );
}
