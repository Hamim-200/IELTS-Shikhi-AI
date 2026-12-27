import "server-only";
import { MongoServerError, ObjectId } from "mongodb";
import { db } from "@/lib/db/mongodb";
import type { DailyWordInput } from "@/lib/validations/daily-word";
import { today, type DailyWord } from "@/lib/word-of-day/day";

// The word of the day. All words are in the "dailyWords" collection: the starter words come from
// "npm run seed:words", and the admin adds more in the dashboard under "Word of the day".

/**
 * day: the last day the word was shown. A word that is still waiting has none.
 * order: which waiting word comes first. The admin's words come before the starter words.
 */
type WordDoc = DailyWordInput & { order: number; createdAt: Date; day?: string };

export type SavedWord = DailyWordInput & { id: string; day?: string };

const words = db.collection<WordDoc>("dailyWords");

const isDuplicate = (error: unknown) => error instanceof MongoServerError && error.code === 11000;
const idOf = (id: string) => (ObjectId.isValid(id) ? new ObjectId(id) : null);
const WAITING = { day: { $exists: false } };

let indexes: Promise<unknown> | undefined;
const ensureIndexes = () =>
  (indexes ??= Promise.all([
    words.createIndex({ word: 1 }, { unique: true }),
    // One word per day, even when two visitors arrive in the same moment.
    words.createIndex({ day: 1 }, { unique: true, partialFilterExpression: { day: { $type: "string" } } }),
  ]).catch((error) => {
    indexes = undefined;
    throw error;
  }));

/** Today's word, the same for everyone. Null when the database has no words. */
export async function getDailyWord(): Promise<DailyWord | null> {
  const day = today();
  let word = await words.findOne({ day });
  if (!word) {
    await ensureIndexes();
    try {
      // The first visitor of the day picks it: waiting words first, then the one shown longest ago.
      word = await words.findOneAndUpdate({}, { $set: { day } }, { sort: { day: 1, order: 1 }, returnDocument: "after" });
    } catch (error) {
      // Someone else picked today's word in the same moment.
      if (!isDuplicate(error)) throw error;
      word = await words.findOne({ day });
    }
  }
  return word && { day, word: word.word, meaningBn: word.meaningBn, example: word.example };
}

// ---------- For the admin ----------

export const WORDS_PER_PAGE = 25;

const toSaved = ({ _id, word, meaningBn, example, day }: WordDoc & { _id: ObjectId }): SavedWord => ({ id: _id.toHexString(), word, meaningBn, example, day });

/** Words that wait for their day (next one first), or words that were shown (newest first). A search looks in both. */
export async function listDailyWords(show: "waiting" | "shown", search: string, page: number) {
  const pattern = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  const filter = search ? { $or: [{ word: pattern }, { meaningBn: pattern }] } : show === "waiting" ? WAITING : { day: { $exists: true } };
  const sort: Record<string, 1 | -1> = search ? { word: 1 } : show === "waiting" ? { order: 1 } : { day: -1 };
  const [list, total, waiting, all] = await Promise.all([
    words.find(filter).sort(sort).skip((page - 1) * WORDS_PER_PAGE).limit(WORDS_PER_PAGE).toArray(),
    words.countDocuments(filter),
    words.countDocuments(WAITING),
    words.countDocuments(),
  ]);
  return { list: list.map(toSaved), total, waiting, shown: all - waiting };
}

export async function findDailyWord(id: string) {
  const _id = idOf(id);
  const word = _id && (await words.findOne({ _id }));
  return word ? toSaved(word) : null;
}

/** Adds a word, or changes the one with this id. */
export async function saveDailyWord(id: string | null, input: DailyWordInput): Promise<"saved" | "exists" | "missing"> {
  await ensureIndexes();
  try {
    if (id === null) {
      await words.insertOne({ ...input, order: Date.now(), createdAt: new Date() });
      return "saved";
    }
    const _id = idOf(id);
    const result = _id && (await words.updateOne({ _id }, { $set: input }));
    return result?.matchedCount ? "saved" : "missing";
  } catch (error) {
    if (isDuplicate(error)) return "exists";
    throw error;
  }
}

export async function deleteDailyWord(id: string) {
  const _id = idOf(id);
  return Boolean(_id && (await words.deleteOne({ _id })).deletedCount);
}

/** Makes this today's word. The word it replaces waits for another day. */
export async function showDailyWordToday(id: string): Promise<boolean> {
  const _id = idOf(id);
  if (!_id || !(await words.countDocuments({ _id }, { limit: 1 }))) return false;
  await ensureIndexes();
  const day = today();
  for (let attempt = 0; attempt < 5; attempt++) {
    await words.updateOne({ day, _id: { $ne: _id } }, { $unset: { day: "" } });
    try {
      return (await words.updateOne({ _id }, { $set: { day } })).matchedCount > 0;
    } catch (error) {
      // A visitor picked another word in between: try again.
      if (!isDuplicate(error)) throw error;
    }
  }
  return false;
}
