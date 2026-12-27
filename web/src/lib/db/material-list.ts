import "server-only";
import { listUploadedWords } from "@/lib/db/guess-words";
import { listSentenceSets } from "@/lib/db/sentence-sets";
import { listExercisesFor } from "@/lib/db/typing-exercises";
import type { MaterialGame, Reviewed, ReviewState } from "@/lib/games/materials";
import { countWords } from "@/lib/games/typing/text";
import type { SentenceSetData } from "@/lib/validations/sentence-set";

// The uploads of one game in the same shape, for the Game materials pages. A teacher gets their own, the admin gets all.

export type MaterialItem = {
  id: string;
  name: string;
  nameBn?: string;
  level?: string;
  /** One or two lines about it. */
  text: string;
  state: ReviewState;
  note: string;
  by: string;
  date: Date;
  /** Demo passages come with the site. */
  demo?: boolean;
  /** Everything students will get, so the admin can check it before approving. */
  full?: { english?: string; bangla?: string; words?: string[]; questions?: string[]; sentences?: SentenceSetData["sentences"] };
  /** The passage's place in the Typing Speed Test. */
  slug?: string;
};

const state = (item: Reviewed) => ({ state: item.review ?? ("approved" as const), note: item.reviewNote ?? "" });
type Who = { id: string; role: string };

async function words(game: "word-guess" | "vocabulary-match", user: Who): Promise<MaterialItem[]> {
  return (await listUploadedWords(game, user)).map((item) => ({
    id: item.id,
    name: item.word,
    nameBn: item.meaningBn,
    level: item.level,
    text: [item.meaning, item.example, item.synonym && `Synonym: ${item.synonym}${item.synonymBn && ` (${item.synonymBn})`}`].filter(Boolean).join(" · "),
    by: item.createdBy.name,
    date: item.createdAt,
    ...state(item),
  }));
}

const lists: Record<MaterialGame, (user: Who) => Promise<MaterialItem[]>> = {
  "word-guess": (user) => words("word-guess", user),
  "vocabulary-match": (user) => words("vocabulary-match", user),
  typing: async (user) =>
    (await listExercisesFor(user)).map((item) => ({
      id: item.id,
      name: item.title,
      text: `${countWords(item.passage)} words, ${item.keyWords.length} key words, ${item.questions.length} questions${item.passageBn ? "" : ", no Bangla meaning"}`,
      by: item.createdBy?.name ?? "",
      date: item.createdAt,
      demo: item.isDemo,
      slug: item.slug,
      full: { english: item.passage, bangla: item.passageBn, words: item.keyWords.map(({ word, meaningBn }) => (meaningBn ? `${word}: ${meaningBn}` : word)), questions: item.questions },
      ...state(item),
    })),
  "sentence-builder": async (user) =>
    (await listSentenceSets(user)).map((item) => ({
      id: item.id,
      name: item.name,
      level: item.level,
      text: [item.tip, item.pattern].filter(Boolean).join(" · "),
      by: item.createdBy.name,
      date: item.createdAt,
      full: { sentences: item.sentences },
      ...state(item),
    })),
};

export const listMaterials = (game: MaterialGame, user: Who) => lists[game](user);
