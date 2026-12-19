"use client";

import { useState, useTransition, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { saveTypingRound } from "@/app/games/typing-speed-test/actions";
import { RoundResults } from "@/components/typing/round-results";
import { TypingEngine } from "@/components/typing/typing-engine";
import type { KeyWord, RoundReward, TypingRoundInput, TypingStats } from "@/lib/games/typing/types";

// One typing round: the typing box, then saving, then the results.
// Used by Read & Type and the Daily Challenge.

export type SavedRound = { stats: TypingStats; reward: RoundReward };

type Props = {
  exerciseId: string;
  mode: "read-type" | "daily";
  target: string;
  keyWords?: KeyWord[];
  /** Buttons under the results, for example "Next passage". Gets the saved round. */
  resultActions?: (round: SavedRound) => ReactNode;
  /** Called after the round is saved. */
  onSaved?: (round: SavedRound) => void;
};

export function TypingRound({ exerciseId, mode, target, keyWords, resultActions, onSaved }: Props) {
  const [round, setRound] = useState(0);
  const [saved, setSaved] = useState<SavedRound | null>(null);
  const [pending, startTransition] = useTransition();

  function handleFinish(input: TypingRoundInput) {
    startTransition(async () => {
      const result = await saveTypingRound({ ...input, exerciseId, mode });
      if (!result.ok) {
        toast.error(result.error);
        setRound((value) => value + 1);
        return;
      }
      setSaved({ stats: result.stats, reward: result.reward });
      onSaved?.({ stats: result.stats, reward: result.reward });
      if (result.reward.newBadges.length) toast.success("New badge earned!");
    });
  }

  function restart() {
    setSaved(null);
    setRound((value) => value + 1);
  }

  if (saved) {
    return (
      <RoundResults stats={saved.stats} reward={saved.reward} keyWords={keyWords}>
        {resultActions?.(saved)}
        <button
          type="button"
          onClick={restart}
          className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary/40"
        >
          <RotateCcw aria-hidden="true" className="size-4" />
          Type it again
        </button>
      </RoundResults>
    );
  }

  return (
    <div className="space-y-4">
      <TypingEngine key={round} target={target} onFinish={handleFinish} disabled={pending} />
      {pending && (
        <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
          <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
          Checking your round…
        </p>
      )}
    </div>
  );
}
