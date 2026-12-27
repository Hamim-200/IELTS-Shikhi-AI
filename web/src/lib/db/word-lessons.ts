import "server-only";
import { listGuessWords } from "@/lib/db/guess-words";
import { db } from "@/lib/db/mongodb";
import { recordWord } from "@/lib/db/typing-progress";
import { LESSON_WORDS, WORD_LEVELS, type GuessWord, type WordLevel } from "@/lib/games/word-guess/types";
import type { RoundReward } from "@/lib/games/typing/types";

// Learning sessions of Word Guess, in the collection "word_lessons". A session teaches LESSON_WORDS words:
// guess the meaning, build the word from its letters, write it alone, then learn a synonym.
// The browser gets the words (it's a lesson, not a test). The server checks the writing and gives the XP.

export type LessonItem = {
  /** A copy, so the session still works if a teacher edits or deletes the word. */
  word: GuessWord;
  /** The choices of the guess step, with their Bangla so a wrong choice teaches something too. */
  options: { word: string; meaningBn: string }[];
  /** The letters of the word, mixed up. */
  letters: string[];
  /** How often it was written wrong, or shown. Words with misses come back at the end. */
  misses: number;
  learned: boolean;
  reviewed: boolean;
  reward: RoundReward | null;
};
type LessonDoc = { _id: string; userId: string; level: WordLevel; items: LessonItem[]; finished: boolean; createdAt: Date };
export type LessonView = Pick<LessonDoc, "level" | "items" | "finished"> & {
  id: string;
  /** Sessions finished before this one, at all levels. It decides the city of this session (route.ts). */
  flight: number;
};
export type LessonResult = { ok: true; lesson: LessonView } | { ok: false; error: string };

const lessonsCol = () => db.collection<LessonDoc>("word_lessons");

let indexes: Promise<unknown> | null = null;
function ensureIndexes() {
  indexes ??= lessonsCol()
    .createIndex({ userId: 1, level: 1, createdAt: -1 })
    .catch(() => (indexes = null));
  return indexes;
}

async function toView({ _id, userId, level, items, finished }: LessonDoc): Promise<LessonView> {
  return { id: _id, level, items, finished, flight: await lessonsCol().countDocuments({ userId, finished: true, _id: { $ne: _id } }) };
}

function shuffle<T>(list: T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function mixLetters(word: string) {
  let letters = [...word];
  // A few tries, because a mix can come out as the word itself.
  for (let i = 0; i < 10 && letters.join("") === word; i++) letters = shuffle(letters);
  return letters;
}

/** Everything a word means, to keep two right answers out of the same question. */
const senses = (item: GuessWord) => new Set([item.word, item.synonym, ...item.meaningBn.split(","), ...item.synonymBn.split(",")].map((text) => text.trim()).filter(Boolean));

function makeItem(word: GuessWord, pool: GuessWord[]): LessonItem {
  const own = senses(word);
  const others = shuffle(pool.filter((item) => ![...senses(item)].some((text) => own.has(text)))).slice(0, 2);
  const options = shuffle([word, ...others]).map(({ word: text, meaningBn }) => ({ word: text, meaningBn }));
  return { word, options, letters: mixLetters(word.word), misses: 0, learned: false, reviewed: false, reward: null };
}

/** The open session for this level, or a new one. Words come back only after all others were taught. */
export async function currentLesson(userId: string, level: WordLevel): Promise<LessonView | null> {
  await ensureIndexes();
  const past = await lessonsCol().find({ userId, level }, { projection: { finished: 1, "items.word.word": 1 } }).sort({ createdAt: -1 }).toArray();
  const open = past.find((lesson) => !lesson.finished);
  const _id = open?._id ?? `${userId}:${level}:${past.length + 1}`;
  if (!open) {
    const words = (await listGuessWords()).filter((item) => item.level === level);
    if (!words.length) return null;
    // How often each word was taught, and words with a synonym first.
    const taught = new Map<string, number>();
    for (const lesson of past) for (const { word } of lesson.items) taught.set(word.word, (taught.get(word.word) ?? 0) + 1);
    const rank = (item: GuessWord) => (taught.get(item.word) ?? 0) * 2 + (item.synonym ? 0 : 1);
    const chosen = shuffle(words).sort((a, b) => rank(a) - rank(b)).slice(0, LESSON_WORDS);
    // Two requests at the same moment both get the first session.
    await lessonsCol().updateOne(
      { _id },
      { $setOnInsert: { userId, level, items: chosen.map((word) => makeItem(word, words)), finished: false, createdAt: new Date() } },
      { upsert: true },
    );
  }
  const doc = await lessonsCol().findOne({ _id, userId });
  return doc && toView(doc);
}

const itemDone = (item: LessonItem) => item.learned && (item.misses === 0 || item.reviewed);

/** Checks one written word. The first right one gives XP, and a second one finishes the review of a missed word. */
export async function spellWord(userId: string, id: string, index: number, typed: string): Promise<LessonResult> {
  const doc = await lessonsCol().findOne({ _id: id, userId });
  const item = doc?.items[index];
  if (!item) return { ok: false, error: "We couldn't find this session. Please reload the page." };
  const at = `items.${index}`;

  if (typed !== item.word.word) {
    if (!item.learned) await lessonsCol().updateOne({ _id: id, [`${at}.learned`]: false }, { $inc: { [`${at}.misses`]: 1 } });
  } else if (item.learned) {
    await lessonsCol().updateOne({ _id: id }, { $set: { [`${at}.reviewed`]: true } });
  } else {
    // Only one request can change "learned", so a double click can't give XP twice.
    const first = await lessonsCol().updateOne({ _id: id, [`${at}.learned`]: false }, { $set: { [`${at}.learned`]: true } });
    if (first.modifiedCount === 1) {
      const reward = await recordWord(userId, item.word, item.misses === 0);
      await lessonsCol().updateOne({ _id: id }, { $set: { [`${at}.reward`]: reward } });
    }
  }

  const saved = await lessonsCol().findOne({ _id: id, userId });
  if (!saved) return { ok: false, error: "We couldn't find this session. Please reload the page." };
  if (!saved.finished && saved.items.every(itemDone)) {
    await lessonsCol().updateOne({ _id: id }, { $set: { finished: true } });
    saved.finished = true;
  }
  return { ok: true, lesson: await toView(saved) };
}

/** For the start page: finished sessions, and learned words of all words for each level. */
export async function wordProgress(userId: string) {
  await ensureIndexes();
  const [docs, words] = await Promise.all([
    lessonsCol().find({ userId }, { projection: { level: 1, finished: 1, "items.learned": 1, "items.word.word": 1 } }).toArray(),
    listGuessWords(),
  ]);
  const learned = new Set(docs.flatMap((doc) => doc.items.filter((item) => item.learned).map((item) => item.word.word)));
  const levels = WORD_LEVELS.map((level) => {
    const all = words.filter((item) => item.level === level);
    return { level, total: all.length, learned: all.filter((item) => learned.has(item.word)).length, open: docs.some((doc) => doc.level === level && !doc.finished) };
  });
  return { flights: docs.filter((doc) => doc.finished).length, levels };
}

/** Words the student learned, newest session first, for the dashboard. */
export async function learnedWords(userId: string, limit: number) {
  await ensureIndexes();
  const docs = await lessonsCol().find({ userId, "items.learned": true }).sort({ createdAt: -1 }).limit(limit).toArray();
  return docs
    .flatMap((doc) => doc.items.filter((item) => item.learned).map((item) => ({ word: item.word, firstTime: item.misses === 0 })))
    .slice(0, limit);
}
