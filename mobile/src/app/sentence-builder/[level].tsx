import { PlayRoute } from "@/components/games/play-kit";
import { BuilderGame } from "@/components/games/builder-game";
import type { SentenceBuild as Round } from "@/lib/types";

export default function Play() {
  return <PlayRoute<Round> game="sentence-builder" title="Sentence Builder" background="#4b1338" empty="There is nothing to play at this level yet. Try another level.">{(round, toTop) => <BuilderGame first={round} toTop={toTop} />}</PlayRoute>;
}
