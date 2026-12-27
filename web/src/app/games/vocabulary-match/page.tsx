import type { Metadata } from "next";
import { Suspense } from "react";
import { LevelPicker } from "@/components/games/level-picker";
import { PlayerStats } from "@/components/games/player-stats";
import { GameLoading, GameShell, getPlayer, LoginCard } from "@/components/typing/game-shell";
import { HowItWorks } from "@/components/vocab-match/how-it-works";
import { Quilt } from "@/components/vocab-match/quilt";
import { vocabMatchCopy as copy } from "@/content/vocab-match";
import { matchProgress } from "@/lib/db/match-sets";
import { getProgressView } from "@/lib/db/typing-progress";
import { motifAt, MOTIFS } from "@/lib/games/vocab-match/motifs";

export const metadata: Metadata = { title: copy.title, description: copy.tagline };

// Vocabulary Match: /games/vocabulary-match (Games in the navbar → Vocabulary Match).
export default function VocabularyMatchPage() {
  return (
    <GameShell title={copy.title} text={copy.tagline} back={copy.allGames} aside={<HowItWorks />}>
      <Suspense fallback={<GameLoading />}>
        <SewingRoom />
      </Suspense>
    </GameShell>
  );
}

/** The levels and the quilt. Others see the login card. */
async function SewingRoom() {
  const { user, allowed } = await getPlayer();
  if (!user || !allowed) return <LoginCard next={copy.home} pending={Boolean(user)} text={copy.loginText} />;
  const [progress, { quilt, levels }] = await Promise.all([getProgressView(user.id), matchProgress(user.id)]);
  const inQuilt = quilt.length ? ((quilt.length - 1) % MOTIFS.length) + 1 : 0;
  const quilts = Math.floor(quilt.length / MOTIFS.length);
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
        <LevelPicker path={`${copy.home}/play`} levels={levels} unit="words" start="Sew" />
      </section>
      <section aria-labelledby="quilt">
        <h2 id="quilt" className="font-heading text-2xl font-extrabold text-foreground">Your quilt</h2>
        <p className="mb-5 mt-1 text-muted-foreground">
          {quilt.length === 0 ? `Match your first five words to sew the ${motifAt(0).name.toLowerCase()} patch.` : `${inQuilt} of ${MOTIFS.length} patches. Next: ${motifAt(quilt.length).name.toLowerCase()}. A set with no mistakes gets a gold edge.`}
          {quilts > 0 && ` Finished quilts: ${quilts}.`}
        </p>
        <Quilt patches={quilt} />
      </section>
    </div>
  );
}
