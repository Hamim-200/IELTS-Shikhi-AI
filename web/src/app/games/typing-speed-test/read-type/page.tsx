import type { Metadata } from "next";
import { Suspense } from "react";
import { GameLoading, GameShell, getPlayer, LoginCard } from "@/components/typing/game-shell";
import { PassageList } from "@/components/typing/passage-list";
import { ReadTypeGame } from "@/components/typing/read-type-game";
import { gameModes, gamesCopy } from "@/content/typing-games";
import { listPassages } from "@/lib/db/typing-exercises";
import { getProgressView } from "@/lib/db/typing-progress";
import { buildPath, currentPassage, modeHref } from "@/lib/games/typing/path";

export const metadata: Metadata = { title: "Read & Type", description: gameModes["read-type"].short };

type Props = { searchParams: Promise<{ p?: string }> };

async function ReadType({ searchParams }: Props) {
  const [{ user, allowed }, { p }] = await Promise.all([getPlayer(), searchParams]);
  if (!user || !allowed) return <LoginCard next={modeHref("read-type")} pending={Boolean(user)} />;

  const [passages, progress] = await Promise.all([listPassages(), getProgressView(user.id)]);
  if (!passages.length) return <p className="rounded-3xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground">{gamesCopy.empty}</p>;

  // Students open passages one by one. Teachers and the admin may open any passage to try it.
  const isStudent = user.role === "student";
  const path = buildPath(passages, progress.finished).map((item) => (isStudent || item.state !== "locked" ? item : { ...item, state: "open" as const }));
  const picked = path.find((item) => item.exercise.slug === p && item.state !== "locked")?.exercise;
  const exercise = picked ?? currentPassage(passages, progress.finished) ?? passages[0];
  const index = passages.findIndex((item) => item.id === exercise.id);
  const next = passages[index + 1] ?? null;

  return (
    <div className="space-y-8">
      <ReadTypeGame
        key={exercise.id}
        exercise={exercise}
        label={`Passage ${index + 1} of ${passages.length}`}
        next={next ? { slug: next.slug, title: next.title } : null}
      />
      <PassageList title="All passages" items={path} currentId={exercise.id} hrefFor={(slug) => modeHref("read-type", slug)} />
    </div>
  );
}

export default function ReadTypePage({ searchParams }: Props) {
  return (
    <GameShell title={gameModes["read-type"].title} text="Read the passage and learn the key words. Then type it and see your results.">
      <Suspense fallback={<GameLoading />}>
        <ReadType searchParams={searchParams} />
      </Suspense>
    </GameShell>
  );
}
