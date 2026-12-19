import type { Metadata } from "next";
import { Suspense } from "react";
import { DailyGame } from "@/components/typing/daily-game";
import { GameLoading, GameShell, getPlayer, LoginCard } from "@/components/typing/game-shell";
import { SpeedHistory } from "@/components/typing/speed-history";
import { gameModes, gamesCopy } from "@/content/typing-games";
import { listPassages } from "@/lib/db/typing-exercises";
import { getProgressView, recentActivity } from "@/lib/db/typing-progress";
import { modeHref } from "@/lib/games/typing/path";
import { dayKey, hashString, seededRandom } from "@/lib/games/typing/text";

export const metadata: Metadata = { title: "Daily Challenge", description: gameModes.daily.short };

async function Daily() {
  const { user, allowed } = await getPlayer();
  if (!user || !allowed) return <LoginCard next={modeHref("daily")} pending={Boolean(user)} />;

  const [passages, progress, recent] = await Promise.all([listPassages(), getProgressView(user.id), recentActivity(user.id, 30)]);
  if (!passages.length) return <p className="rounded-3xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground">{gamesCopy.empty}</p>;

  // A random passage from all passages. It changes after each finished challenge,
  // and is never the same one twice in a row (when there are 2 or more).
  const random = seededRandom(hashString(`${user.id}:${progress.counts.dailies}`));
  let index = Math.floor(random() * passages.length);
  const lastDaily = recent.find((round) => round.mode === "daily" && round.completed)?.exerciseId;
  if (passages.length > 1 && passages[index].id === lastDaily) index = (index + 1) % passages.length;
  const doubleXp = !recent.some((round) => round.mode === "daily" && round.completed && round.xp > 0 && dayKey(round.createdAt) === dayKey());

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <DailyGame exercise={passages[index]} doubleXp={doubleXp} />
      <SpeedHistory rounds={recent} />
    </div>
  );
}

export default function DailyPage() {
  return (
    <GameShell title={gameModes.daily.title} text="Just type. A random passage every time. Watch your speed grow.">
      <Suspense fallback={<GameLoading />}>
        <Daily />
      </Suspense>
    </GameShell>
  );
}
