import type { ReactNode } from "react";
import { Award, Gauge, Sparkles, Target, Timer, TriangleAlert, Unlock } from "lucide-react";
import { badgeById } from "@/lib/games/typing/rewards";
import type { RoundReward, TypingStats, VocabItem } from "@/lib/games/typing/types";
import { cn } from "@/lib/utils";

// The "Learn" screen after a round: speed, accuracy, time, mistakes, XP and new badges.

type Props = {
  stats: TypingStats;
  reward: RoundReward;
  /** Shows the meaning next to a mistyped word when it's in the vocabulary list. */
  vocabulary?: VocabItem[];
  showBangla?: boolean;
  children?: ReactNode;
};

function seconds(ms: number) {
  const total = Math.round(ms / 1000);
  return total >= 60 ? `${Math.floor(total / 60)}m ${total % 60}s` : `${total}s`;
}

function feedback(stats: TypingStats) {
  if (!stats.completed) return "Good effort. Finish the whole text next time to earn full XP.";
  if (stats.accuracy >= 98) return "Excellent! Almost no mistakes. Now try to type a little faster.";
  if (stats.accuracy >= 90) return "Great work. Look at the words below and type them once more in your head.";
  if (stats.accuracy >= 70) return "Well done for finishing. Slow down a little: careful typing earns more XP than fast typing.";
  return "Keep going! Type slowly and look at each word. You need 70% accuracy to open the next exercise.";
}

export function RoundResults({ stats, reward, vocabulary = [], showBangla = true, children }: Props) {
  const meanings = new Map(vocabulary.map((item) => [item.word.toLowerCase(), item]));
  const cards = [
    { label: "Speed", value: `${stats.wpm}`, unit: "WPM", icon: Gauge, hint: `Raw ${stats.rawWpm} WPM` },
    { label: "Accuracy", value: `${stats.accuracy}`, unit: "%", icon: Target, hint: stats.accuracy >= 90 ? "Very careful" : "Room to improve" },
    { label: "Time", value: seconds(stats.durationMs), unit: "", icon: Timer, hint: `${stats.correctChars}/${stats.totalChars} characters right` },
    { label: "Mistakes", value: `${stats.uncorrectedErrors + stats.correctedErrors}`, unit: "", icon: TriangleAlert, hint: `${stats.correctedErrors} fixed, ${stats.uncorrectedErrors} left` },
  ];

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-navy p-6 text-white shadow-card">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">Round finished</p>
        <p className="mt-2 font-heading text-xl font-bold">{feedback(stats)}</p>
        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {cards.map((card) => (
            <div key={card.label} className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/10">
              <card.icon aria-hidden="true" className="size-4 text-white/70" />
              <p className="mt-2 font-heading text-3xl font-extrabold tabular-nums">
                {card.value}
                <span className="ml-1 text-base font-semibold text-white/70">{card.unit}</span>
              </p>
              <p className="text-sm font-semibold">{card.label}</p>
              <p className="text-xs text-white/60">{card.hint}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h3 className="font-heading font-bold text-foreground">Words to practise</h3>
          {stats.mistakes.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">No mistakes at all. Brilliant!</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {stats.mistakes.map((mistake) => {
                const meaning = meanings.get(mistake.word.toLowerCase());
                return (
                  <li key={mistake.word} className="flex items-start justify-between gap-3 rounded-xl bg-muted/60 px-3 py-2 text-sm">
                    <div>
                      <span className="font-mono font-semibold text-foreground">{mistake.word}</span>
                      {meaning && (
                        <p className="text-xs text-muted-foreground">
                          {meaning.meaningEn}
                          {showBangla && meaning.meaningBn && <span> · {meaning.meaningBn}</span>}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-semibold text-destructive">
                      {mistake.count}×
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <h3 className="font-heading font-bold text-foreground">XP earned</h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-highlight px-3 py-1 text-sm font-bold text-highlight-foreground">
              <Sparkles aria-hidden="true" className="size-3.5" />+{reward.xp} XP
            </span>
          </div>
          <ul className="mt-3 space-y-1.5 text-sm">
            {reward.lines.map((line, i) => (
              <li key={i} className="flex justify-between gap-3">
                <span className="text-muted-foreground">{line.label}</span>
                <span className={cn("font-semibold tabular-nums", line.xp > 0 ? "text-success" : "text-muted-foreground")}>
                  {line.xp > 0 ? `+${line.xp}` : line.xp}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            {reward.leveledUp && <Pill icon={<Sparkles className="size-3.5" />}>Level up! You&apos;re now level {reward.level}</Pill>}
            {reward.unlockedNext && <Pill icon={<Unlock className="size-3.5" />}>Next exercise unlocked</Pill>}
            {reward.personalBest && <Pill icon={<Gauge className="size-3.5" />}>New personal best</Pill>}
            {reward.newBadges.map((id) => (
              <Pill key={id} icon={<Award className="size-3.5" />}>
                Badge: {badgeById(id)?.title ?? id}
              </Pill>
            ))}
          </div>
        </section>
      </div>

      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}

function Pill({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
      {icon}
      {children}
    </span>
  );
}
