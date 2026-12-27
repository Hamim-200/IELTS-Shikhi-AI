import "server-only";
import { MongoServerError, ObjectId, type WithId } from "mongodb";
import { builtInWords } from "@/content/word-guess-words";
import { db } from "@/lib/db/mongodb";
import type { GuessWord, UploadedWord } from "@/lib/games/word-guess/types";
import type { WordData } from "@/lib/validations/word-guess";

// The words of Word Guess: the built-in list (content/word-guess-words.ts) plus teachers' uploads in "guess_words".

type WordDoc = Omit<UploadedWord, "id">;
type Who = { id: string; role: string };

const wordsCol = () => db.collection<WordDoc>("guess_words");
const builtIn = new Set(builtInWords.map((item) => item.word));

let indexes: Promise<unknown> | null = null;
function ensureIndexes() {
  // Each word is in the game once.
  indexes ??= wordsCol()
    .createIndex({ word: 1 }, { unique: true })
    .catch((error) => {
      indexes = null;
      throw error;
    });
  return indexes;
}

const toObjectId = (id: string) => (/^[a-f0-9]{24}$/.test(id) ? new ObjectId(id) : null);

function toWord({ _id, ...doc }: WithId<WordDoc>): UploadedWord {
  // Words uploaded before synonyms were added have none.
  return { id: _id.toHexString(), ...doc, synonym: doc.synonym ?? "", synonymBn: doc.synonymBn ?? "" };
}

/** Every word students can get. */
export async function listGuessWords(): Promise<GuessWord[]> {
  const uploaded = await wordsCol().find({}).limit(5000).toArray();
  return [...builtInWords, ...uploaded.filter((doc) => !builtIn.has(doc.word)).map(toWord)];
}

/** For the dashboard: a teacher sees their own uploads, the admin sees all. */
export async function listUploadedWords(user: Who) {
  const docs = await wordsCol().find(user.role === "admin" ? {} : { "createdBy.id": user.id }).sort({ createdAt: -1, word: 1 }).limit(2000).toArray();
  return docs.map(toWord);
}

const ownerFilter = (_id: ObjectId, user: Who) => (user.role === "admin" ? { _id } : { _id, "createdBy.id": user.id });

export async function getUploadedWord(id: string, user: Who) {
  const _id = toObjectId(id);
  const doc = _id && (await wordsCol().findOne(ownerFilter(_id, user)));
  return doc ? toWord(doc) : null;
}

/** Adds the words that aren't in the game yet. Returns how many were added and which were skipped. */
export async function addWords(words: WordData[], author: { id: string; name: string }) {
  await ensureIndexes();
  const createdAt = new Date();
  const skipped: string[] = [];
  let added = 0;
  for (const data of words) {
    // One statement for each word, so two teachers adding the same word at the same time can't both succeed.
    const isNew = !builtIn.has(data.word) && (await wordsCol().updateOne({ word: data.word }, { $setOnInsert: { ...data, createdBy: author, createdAt } }, { upsert: true }).then(
      (result) => result.upsertedCount === 1,
      (error) => {
        if (error instanceof MongoServerError && error.code === 11000) return false;
        throw error;
      },
    ));
    if (isNew) added++;
    else skipped.push(data.word);
  }
  return { added, skipped };
}

export async function updateWord(id: string, data: WordData, user: Who): Promise<"saved" | "taken" | "denied"> {
  await ensureIndexes();
  const _id = toObjectId(id);
  if (!_id) return "denied";
  if (builtIn.has(data.word)) return "taken";
  try {
    return (await wordsCol().updateOne(ownerFilter(_id, user), { $set: data })).matchedCount === 1 ? "saved" : "denied";
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) return "taken";
    throw error;
  }
}

export async function deleteWord(id: string, user: Who) {
  const _id = toObjectId(id);
  return Boolean(_id) && (await wordsCol().deleteOne(ownerFilter(_id!, user))).deletedCount === 1;
}
