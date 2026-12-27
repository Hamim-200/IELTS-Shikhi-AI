import type { Metadata } from "next";
import { Suspense } from "react";
import { LevelPicker } from "@/components/games/level-picker";
import { PlayerStats } from "@/components/games/player-stats";
import { HowItWorks } from "@/components/sentence-builder/how-it-works";
import { Town } from "@/components/sentence-builder/town";
import { GameLoading, GameShell, getPlayer, LoginCard } from "@/components/typing/game-shell";
import { sentenceBuilderCopy as copy } from "@/content/sentence-builder";
import { buildProgress } from "@/lib/db/sentence-builds";
import { getProgressView } from "@/lib/db/typing-progress";
import { buildingAt, BUILDINGS } from "@/lib/games/sentence-builder/town";

export const metadata: Metadata = { title: copy.title, description: copy.tagline };

// Sentence Builder: /games/sentence-builder (Games in the navbar → Sentence Builder).
export default function SentenceBuilderPage() {
  return (
    <GameShell title={copy.title} text={copy.tagline} back={copy.allGames} aside={<HowItWorks />}>
      <Suspense fallback={<GameLoading />}>
        <TownHall />
      </Suspense>
    </GameShell>
  );
}

/** The levels and the town. Others see the login card. */
async function TownHall() {
  const { user, allowed } = await getPlayer();
  if (!user || !allowed) return <LoginCard next={copy.home} pending={Boolean(user)} text={copy.loginText} />;
  const [progress, { town, levels }] = await Promise.all([getProgressView(user.id), buildProgress(user.id)]);
  const inTown = town.length ? ((town.length - 1) % BUILDINGS.length) + 1 : 0;
  const towns = Math.floor(town.length / BUILDINGS.length);
  return (
    <div className="space-y-10">
      <section aria-labelledby="levels">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="levels" className="font-heading text-2xl font-extrabold text-foreground">Choose your level, {user.name.split(" ")[0]}</h2>
            <p className="mt-1 text-muted-foreground">New to English? Start with A1.</p>
          </div>
          <PlayerStats progress={progress} />
        </div>
        <LevelPicker path={`${copy.home}/play`} levels={levels} unit="patterns" start="Build" />
      </section>
      <section aria-labelledby="town">
        <h2 id="town" className="font-heading text-2xl font-extrabold text-foreground">Your town</h2>
        <p className="mb-5 mt-1 text-muted-foreground">
          {town.length === 0 ? `Build your first five sentences to put up the ${buildingAt(0).name.toLowerCase()}.` : `${inTown} of ${BUILDINGS.length} buildings. Next: ${buildingAt(town.length).name.toLowerCase()}. Five sentences with no mistakes earn a gold flag.`}
          {towns > 0 && ` Finished towns: ${towns}.`}
        </p>
        <Town town={town} />
      </section>
    </div>
  );
}
