import type { Metadata } from "next";
import { Suspense } from "react";
import { GameLoading, GameShell, getPlayer, LoginCard } from "@/components/typing/game-shell";
import { PassageList } from "@/components/typing/passage-list";
import { WriteGame } from "@/components/typing/write-game";
import { gameModes, gamesCopy } from "@/content/typing-games";
import { listPassages } from "@/lib/db/typing-exercises";
import { getProgressView } from "@/lib/db/typing-progress";
import { currentPassage, modeHref } from "@/lib/games/typing/path";

export const metadata: Metadata = { title: "Write Your Own", description: gameModes.write.short };

type Props = { searchParams: Promise<{ p?: string }> };

async function Write({ searchParams }: Props) {
  const [{ user, allowed }, { p }] = await Promise.all([getPlayer(), searchParams]);
  if (!user || !allowed) return <LoginCard next={modeHref("write")} pending={Boolean(user)} />;

  const [passages, progress] = await Promise.all([listPassages(), getProgressView(user.id)]);
  if (!passages.length) return <p className="rounded-3xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground">{gamesCopy.empty}</p>;

  // Any passage can be a writing topic. Without ?p= it starts with the passage from Read & Type.
  const exercise = passages.find((item) => item.slug === p) ?? currentPassage(passages, progress.finished) ?? passages[0];
  const index = passages.findIndex((item) => item.id === exercise.id);
  const topics = passages.map((item) => ({ exercise: item, state: "open" as const }));

  return (
    <div className="space-y-8">
      <WriteGame key={exercise.id} exercise={exercise} label={`Topic ${index + 1} of ${passages.length}`} />
      <PassageList title="Choose another topic" items={topics} currentId={exercise.id} hrefFor={(slug) => modeHref("write", slug)} />
    </div>
  );
}

export default function WritePage({ searchParams }: Props) {
  return (
    <GameShell title={gameModes.write.title} text="Read the passage, then write your own version. The AI checks it and shows you how to improve.">
      <Suspense fallback={<GameLoading />}>
        <Write searchParams={searchParams} />
      </Suspense>
    </GameShell>
  );
}
