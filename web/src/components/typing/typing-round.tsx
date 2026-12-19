"use client";

import { useState, useTransition, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { saveTypingRound } from "@/app/dashboard/games/actions";
import { RoundResults } from "@/components/typing/round-results";
import { TypingEngine } from "@/components/typing/typing-engine";
import type { GameMode, RoundReward, TypingRoundInput, TypingStats, VocabItem } from "@/lib/games/typing/types";

// One typing round: the typing box, then saving, then the results.
// Used by Read & Type, Daily, Speed, Vocabulary and Mixed.

export type SavedRound = { stats: TypingStats; reward: RoundReward };

type Props = {
  exerciseId: string;
  mode: Exclude<GameMode, "complete" | "write">;
  target: string;
  seed?: number;
  timeLimitSec?: number;
  vocabulary?: VocabItem[];
  showBangla?: boolean;
  /** Shown above the typing box (Vocabulary Challenge uses it for the current word). */
  renderTop?: (wordIndex: number) => ReactNode;
  /** Called after the round is saved. */
  onSaved?: (round: SavedRound) => void;
  /** Extra buttons under the results, for example "Next: write your own". */
  resultActions?: ReactNode;
  /** Hide the results here because the parent shows them (Read & Type "Learn" step). */
  hideResults?: boolean;
};

export function TypingRound({ exerciseId, mode, target, seed, timeLimitSec, vocabulary, showBangla, renderTop, onSaved, resultActions, hideResults }: Props) {
  const [round, setRound] = useState(0);
  const [wordIndex, setWordIndex] = useState(0);
  const [saved, setSaved] = useState<SavedRound | null>(null);
  const [pending, startTransition] = useTransition();

  function handleFinish(input: TypingRoundInput) {
    startTransition(async () => {
      const result = await saveTypingRound({ ...input, exerciseId, mode, seed });
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setSaved({ stats: result.stats, reward: result.reward });
      onSaved?.({ stats: result.stats, reward: result.reward });
      if (result.reward.newBadges.length) toast.success("New badge earned!");
    });
  }

  function restart() {
    setSaved(null);
    setWordIndex(0);
    setRound((value) => value + 1);
  }

  if (saved && !hideResults) {
    return (
      <RoundResults stats={saved.stats} reward={saved.reward} vocabulary={vocabulary} showBangla={showBangla}>
        <button
          type="button"
          onClick={restart}
          className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40"
        >
          <RotateCcw aria-hidden="true" className="size-4" />
          Try again
        </button>
        {resultActions}
      </RoundResults>
    );
  }

  return (
    <div className="space-y-4">
      {renderTop?.(wordIndex)}
      <TypingEngine key={round} target={target} timeLimitSec={timeLimitSec} onWordChange={setWordIndex} onFinish={handleFinish} disabled={pending} />
      {pending && (
        <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
          <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
          Checking your round…
        </p>
      )}
    </div>
  );
}
