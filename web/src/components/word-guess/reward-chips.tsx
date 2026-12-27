import { Award, Sparkles } from "lucide-react";
import { badgeById } from "@/lib/games/typing/rewards";

const chip = "inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-navy";

/** "Level up" and new badges. Shows nothing when there are none. */
export function RewardChips({ level, badges }: { level: number | null; badges: string[] }) {
  if (!level && !badges.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {level && (
        <span className={chip}>
          <Sparkles aria-hidden="true" className="size-3.5" />
          Level up! You&apos;re now level {level}
        </span>
      )}
      {badges.map((id) => (
        <span key={id} className={chip}>
          <Award aria-hidden="true" className="size-3.5" />
          Badge: {badgeById(id)?.title ?? id}
        </span>
      ))}
    </div>
  );
}
