import { PlayRoute } from "@/components/games/play-kit";
import { WordLesson } from "@/components/games/word-lesson";
import type { WordLesson as Round } from "@/lib/types";

export default function Play() {
  return <PlayRoute<Round> game="word-guess" title="Word Guess" background="#101c3d" empty="There is nothing to play at this level yet. Try another level.">{(round, toTop) => <WordLesson first={round} toTop={toTop} />}</PlayRoute>;
}
