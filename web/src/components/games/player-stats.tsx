import { Flame, Sparkles, Star } from "lucide-react";
import type { ProgressView } from "@/lib/db/typing-progress";

/** Streak, XP and level in one line, for the start page of a game. */
export function PlayerStats({ progress }: { progress: ProgressView }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
      <li className="inline-flex items-center gap-1.5"><Flame aria-hidden="true" className="size-4 text-highlight" />{progress.streak} day streak</li>
      <li className="inline-flex items-center gap-1.5"><Sparkles aria-hidden="true" className="size-4 text-highlight" />{progress.xp} XP</li>
      <li className="inline-flex items-center gap-1.5"><Star aria-hidden="true" className="size-4 text-highlight" />Level {progress.level.level}</li>
    </ul>
  );
}
