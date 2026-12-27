import type { Metadata } from "next";
import { PlayPage } from "@/components/games/play-page";
import { getPlayer, LoginCard } from "@/components/typing/game-shell";
import { BuilderGame } from "@/components/sentence-builder/builder-game";
import { LevelNav } from "@/components/word-guess/level-nav";
import { sentenceBuilderCopy as copy } from "@/content/sentence-builder";
import { currentBuild } from "@/lib/db/sentence-builds";
import { WORD_LEVELS } from "@/lib/games/word-guess/types";

export const metadata: Metadata = { title: copy.title, description: copy.playText };

type Props = { searchParams: Promise<{ level?: string | string[] }> };

async function Play({ searchParams }: Props) {
  const [{ user, allowed }, params] = await Promise.all([getPlayer(), searchParams]);
  const level = WORD_LEVELS.find((item) => item === params.level) ?? "A1";
  const path = `${copy.home}/play`;
  if (!user || !allowed) return <LoginCard next={`${path}?level=${level}`} pending={Boolean(user)} text={copy.loginText} />;
  const build = await currentBuild(user.id, level);
  return (
    <>
      {build && <BuilderGame key={build.id} first={build} />}
      <LevelNav path={path} level={level} />
    </>
  );
}

export default function PlaySentenceBuilder({ searchParams }: Props) {
  return (
    <PlayPage title={copy.title} back={copy.back} className="bg-[#4b1338] text-white">
      <Play searchParams={searchParams} />
    </PlayPage>
  );
}
