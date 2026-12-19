"use client";

import { useState } from "react";
import { BanglaToggle } from "@/components/typing/exercise-study";
import { TypingRound } from "@/components/typing/typing-round";
import { buildVocabTarget } from "@/lib/games/typing/text";
import type { TypingExercise } from "@/lib/games/typing/types";

// Vocabulary Challenge: type the lesson's words one by one while the meaning of the current word is shown.

export function VocabChallenge({ exercise }: { exercise: TypingExercise }) {
  const [showBangla, setShowBangla] = useState(true);
  const items = exercise.vocabulary;
  // A word like "rush hour" has a space, so map each typed word back to its vocabulary item.
  const owner = items.flatMap((item, itemIndex) => item.word.split(" ").map(() => itemIndex));

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <BanglaToggle on={showBangla} onChange={setShowBangla} />
      </div>
      <TypingRound
        exerciseId={exercise.id}
        mode="vocab"
        target={buildVocabTarget(exercise)}
        vocabulary={items}
        showBangla={showBangla}
        renderTop={(wordIndex) => {
          const current = items[owner[Math.min(wordIndex, owner.length - 1)] ?? 0];
          const position = (owner[Math.min(wordIndex, owner.length - 1)] ?? 0) + 1;
          return (
            <div className="rounded-2xl border border-primary/20 bg-secondary p-5" aria-live="polite">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Word {position} of {items.length}
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold text-foreground">
                {current.word}
                {showBangla && current.meaningBn && <span className="ml-3 text-lg font-semibold text-primary">{current.meaningBn}</span>}
              </p>
              <p className="text-muted-foreground">{current.meaningEn}</p>
              {current.example && <p className="mt-1 text-sm italic text-foreground/80">“{current.example}”</p>}
            </div>
          );
        }}
      />
    </div>
  );
}
