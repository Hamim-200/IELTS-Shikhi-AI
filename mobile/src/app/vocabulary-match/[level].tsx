import { PlayRoute } from "@/components/games/play-kit";
import { MatchGame } from "@/components/games/match-game";
import type { MatchSet as Round } from "@/lib/types";

export default function Play() {
  return <PlayRoute<Round> game="vocabulary-match" title="Vocabulary Match" background="#062f31" empty="There is nothing to play at this level yet. Try another level.">{(round, toTop) => <MatchGame first={round} toTop={toTop} />}</PlayRoute>;
}
