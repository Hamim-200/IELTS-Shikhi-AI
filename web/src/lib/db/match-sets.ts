import "server-only";
import { listGuessWords } from "@/lib/db/guess-words";
import { db } from "@/lib/db/mongodb";
import { recordStep } from "@/lib/db/typing-progress";
import { shuffle } from "@/lib/games/shuffle";
import type { RoundReward } from "@/lib/games/typing/types";
import { countMisses, ROUNDS, SET_WORDS, type Try } from "@/lib/games/vocab-match/types";
import { gapSentence, senses, WORD_LEVELS, type GuessWord, type WordLevel } from "@/lib/games/word-guess/types";

// Sets of Vocabulary Match, in the collection "match_sets". A set is five words, matched in three rounds:
// with their Bangla, with a synonym, and with a sentence. The words are the ones of Word Guess, teachers' words too.
// The browser gets the words (it's practice, not a test). The server checks each finished round and gives the XP.

type SetDoc = {
  _id: string;
  userId: string;
  level: WordLevel;
  /** Copies, so the set still works if a teacher edits or deletes a word. */
  words: GuessWord[];
  /** For each round, the order of the words on the right side. */
  orders: number[][];
  /** Finished rounds. */
  done: number;
  misses: number;
  rewards: (RoundReward | null)[];
  finished: boolean;
  createdAt: Date;
  finishedAt?: Date;
};
export type MatchSet = Pick<SetDoc, "level" | "words" | "orders" | "done" | "misses" | "rewards" | "finished"> & {
  id: string;
  /** The quilt before this set: true for each patch sewn without a mistake. */
  quilt: boolean[];
};
export type MatchResult = { ok: true; set: MatchSet } | { ok: false; error: string };

const setsCol = () => db.collection<SetDoc>("match_sets");

let indexes: Promise<unknown> | null = null;
function ensureIndexes() {
  indexes ??= setsCol()
    .createIndex({ userId: 1, level: 1, createdAt: -1 })
    .catch(() => (indexes = null));
  return indexes;
}

/** One entry for each finished set, oldest first: true when it had no mistakes. */
export async function quiltPatches(userId: string, before?: string): Promise<boolean[]> {
  const docs = await setsCol()
    .find({ userId, finished: true, ...(before && { _id: { $ne: before } }) }, { projection: { misses: 1 } })
    .sort({ finishedAt: 1 })
    .toArray();
  return docs.map((doc) => doc.misses === 0);
}

async function toView({ _id, level, words, orders, done, misses, rewards, finished, userId }: SetDoc): Promise<MatchSet> {
  return { id: _id, level, words, orders, done, misses, rewards, finished, quilt: await quiltPatches(userId, _id) };
}

/** Words that can be in all three rounds. */
const playable = (word: GuessWord) => Boolean(word.synonym && gapSentence(word));

/** Five words, least played first, with no two that mean the same. */
function pickWords(words: GuessWord[], played: Map<string, number>) {
  const picked: GuessWord[] = [];
  const used = new Set<string>();
  for (const word of shuffle(words).sort((a, b) => (played.get(a.word) ?? 0) - (played.get(b.word) ?? 0))) {
    const own = [...senses(word)];
    if (own.some((text) => used.has(text))) continue;
    own.forEach((text) => used.add(text));
    picked.push(word);
    if (picked.length === SET_WORDS) return picked;
  }
  return null;
}

/** The open set for this level, or a new one. */
export async function currentSet(userId: string, level: WordLevel): Promise<MatchSet | null> {
  await ensureIndexes();
  const past = await setsCol().find({ userId, level }, { projection: { finished: 1, "words.word": 1 } }).sort({ createdAt: -1 }).toArray();
  const open = past.find((set) => !set.finished);
  const _id = open?._id ?? `${userId}:${level}:${past.length + 1}`;
  if (!open) {
    const played = new Map<string, number>();
    for (const set of past) for (const { word } of set.words) played.set(word, (played.get(word) ?? 0) + 1);
    const words = pickWords((await listGuessWords()).filter((word) => word.level === level && playable(word)), played);
    if (!words) return null;
    const numbers = words.map((_, i) => i);
    // Two requests at the same moment both get the first set.
    await setsCol().updateOne(
      { _id },
      { $setOnInsert: { userId, level, words, orders: ROUNDS.map(() => shuffle(numbers)), done: 0, misses: 0, rewards: ROUNDS.map(() => null), finished: false, createdAt: new Date() } },
      { upsert: true },
    );
  }
  const doc = await setsCol().findOne({ _id, userId });
  return doc && toView(doc);
}

/** Saves one finished round. Sending the same round again changes nothing and gives no XP. */
export async function finishRound(userId: string, id: string, round: number, tries: Try[]): Promise<MatchResult> {
  const lost: MatchResult = { ok: false, error: "We couldn't find this round. Please reload the page." };
  const doc = await setsCol().findOne({ _id: id, userId });
  const misses = countMisses(tries);
  if (!doc || round > doc.done || misses === null) return lost;

  const last = round === ROUNDS.length - 1;
  // Only one request can move "done" on, so a double click can't give XP twice.
  const first = await setsCol().updateOne(
    { _id: id, userId, done: round },
    { $set: { done: round + 1, ...(last && { finished: true, finishedAt: new Date() }) }, $inc: { misses } },
  );
  if (first.modifiedCount === 1) {
    const reward = await recordStep(userId, {
      kind: "match",
      item: { id, title: doc.words.map((word) => word.word).join(", ") },
      level: doc.level,
      clean: misses === 0,
      updateCounts: (counts) => {
        counts.matchRounds++;
        if (last) counts.patches++;
      },
    });
    await setsCol().updateOne({ _id: id }, { $set: { [`rewards.${round}`]: reward } });
  }
  const saved = await setsCol().findOne({ _id: id, userId });
  return saved ? { ok: true, set: await toView(saved) } : lost;
}

/** For the start page: the quilt, and the matched words of all words for each level. */
export async function matchProgress(userId: string) {
  await ensureIndexes();
  const [docs, words, quilt] = await Promise.all([
    setsCol().find({ userId }, { projection: { level: 1, finished: 1, "words.word": 1 } }).toArray(),
    listGuessWords(),
    quiltPatches(userId),
  ]);
  const matched = new Set(docs.filter((doc) => doc.finished).flatMap((doc) => doc.words.map((word) => word.word)));
  const levels = WORD_LEVELS.map((level) => {
    const all = words.filter((word) => word.level === level && playable(word));
    return { level, total: all.length, done: all.filter((word) => matched.has(word.word)).length, open: docs.some((doc) => doc.level === level && !doc.finished) };
  });
  return { quilt, levels };
}
