import type { Metadata } from "next";
import { PlayPage } from "@/components/games/play-page";
import { getPlayer, LoginCard } from "@/components/typing/game-shell";
import { MatchGame } from "@/components/vocab-match/match-game";
import { LevelNav } from "@/components/word-guess/level-nav";
import { vocabMatchCopy as copy } from "@/content/vocab-match";
import { currentSet } from "@/lib/db/match-sets";
import { WORD_LEVELS } from "@/lib/games/word-guess/types";

export const metadata: Metadata = { title: copy.title, description: copy.playText };

type Props = { searchParams: Promise<{ level?: string | string[] }> };

async function Play({ searchParams }: Props) {
  const [{ user, allowed }, params] = await Promise.all([getPlayer(), searchParams]);
  const level = WORD_LEVELS.find((item) => item === params.level) ?? "A1";
  const path = `${copy.home}/play`;
  if (!user || !allowed) return <LoginCard next={`${path}?level=${level}`} pending={Boolean(user)} text={copy.loginText} />;
  const set = await currentSet(user.id, level);
  return (
    <>
      {set && <MatchGame key={set.id} first={set} />}
      <LevelNav path={path} level={level} />
    </>
  );
}

export default function PlayVocabularyMatch({ searchParams }: Props) {
  return (
    <PlayPage title={copy.title} back={copy.back} className="bg-[#062f31] text-white">
      <Play searchParams={searchParams} />
    </PlayPage>
  );
}
