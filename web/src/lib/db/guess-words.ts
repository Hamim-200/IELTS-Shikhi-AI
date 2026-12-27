import "server-only";
import { MongoServerError, ObjectId, type WithId } from "mongodb";
import { builtInWords } from "@/content/word-guess-words";
import { LIVE, materialCollections, reviewOfChange, reviewOfNew } from "@/lib/db/material-review";
import { db } from "@/lib/db/mongodb";
import { gapSentence, type GuessWord, type UploadedWord, type WordGame } from "@/lib/games/word-guess/types";
import type { WordData } from "@/lib/validations/word-guess";

// The words of Word Guess and Vocabulary Match: the built-in list (content/word-guess-words.ts) plus teachers' uploads.
// Students get an upload after the admin approved it.

type WordDoc = Omit<UploadedWord, "id">;
type Who = { id: string; role: string };

const wordsCol = (game: WordGame) => db.collection<WordDoc>(materialCollections[game]);

/** Words that can be in all three rounds of Vocabulary Match. */
const matchable = (word: GuessWord) => Boolean(word.synonym && gapSentence(word));
const builtIn: Record<WordGame, Set<string>> = {
  "word-guess": new Set(builtInWords.map((item) => item.word)),
  "vocabulary-match": new Set(builtInWords.filter(matchable).map((item) => item.word)),
};

const indexes = new Map<WordGame, Promise<unknown>>();
function ensureIndexes(game: WordGame) {
  // Each word is in a game once.
  if (!indexes.has(game)) {
    indexes.set(
      game,
      wordsCol(game)
        .createIndex({ word: 1 }, { unique: true })
        .catch((error) => {
          indexes.delete(game);
          throw error;
        }),
    );
  }
  return indexes.get(game);
}

const toObjectId = (id: string) => (/^[a-f0-9]{24}$/.test(id) ? new ObjectId(id) : null);

function toWord({ _id, ...doc }: WithId<WordDoc>): UploadedWord {
  // Words uploaded before synonyms were added have none.
  return { id: _id.toHexString(), ...doc, synonym: doc.synonym ?? "", synonymBn: doc.synonymBn ?? "" };
}

const liveUploads = async (game: WordGame) => (await wordsCol(game).find(LIVE).limit(5000).toArray()).filter((doc) => !builtIn[game].has(doc.word)).map(toWord);

/** Every word students can get in Word Guess. */
export async function listGuessWords(): Promise<GuessWord[]> {
  return [...builtInWords, ...(await liveUploads("word-guess"))];
}

/** Every word students can get in Vocabulary Match: the Word Guess words that fit, and the words uploaded for this game. */
export async function listMatchWords(): Promise<GuessWord[]> {
  const [guess, uploads] = await Promise.all([listGuessWords(), liveUploads("vocabulary-match")]);
  const shared = guess.filter(matchable);
  const have = new Set(shared.map((item) => item.word));
  return [...shared, ...uploads.filter((item) => !have.has(item.word))];
}

/** For the dashboard: a teacher sees their own uploads, the admin sees all. */
export async function listUploadedWords(game: WordGame, user: Who) {
  const docs = await wordsCol(game).find(user.role === "admin" ? {} : { "createdBy.id": user.id }).sort({ createdAt: -1, word: 1 }).limit(2000).toArray();
  return docs.map(toWord);
}

const ownerFilter = (_id: ObjectId, user: Who) => (user.role === "admin" ? { _id } : { _id, "createdBy.id": user.id });

export async function getUploadedWord(game: WordGame, id: string, user: Who) {
  const _id = toObjectId(id);
  const doc = _id && (await wordsCol(game).findOne(ownerFilter(_id, user)));
  return doc ? toWord(doc) : null;
}

/** Adds the words that aren't there yet. Returns how many were added and which were skipped. */
export async function addWords(game: WordGame, words: WordData[], author: Who & { name: string }) {
  await ensureIndexes(game);
  const fields = { createdBy: { id: author.id, name: author.name }, createdAt: new Date(), ...reviewOfNew(author.role) };
  const skipped: string[] = [];
  let added = 0;
  for (const data of words) {
    // One statement for each word, so two teachers adding the same word at the same time can't both succeed.
    const isNew = !builtIn[game].has(data.word) && (await wordsCol(game).updateOne({ word: data.word }, { $setOnInsert: { ...data, ...fields } }, { upsert: true }).then(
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

export async function updateWord(game: WordGame, id: string, data: WordData, user: Who): Promise<"saved" | "taken" | "denied"> {
  await ensureIndexes(game);
  const _id = toObjectId(id);
  if (!_id) return "denied";
  if (builtIn[game].has(data.word)) return "taken";
  try {
    return (await wordsCol(game).updateOne(ownerFilter(_id, user), { $set: { ...data, ...reviewOfChange(user.role) } })).matchedCount === 1 ? "saved" : "denied";
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) return "taken";
    throw error;
  }
}

export async function deleteWord(game: WordGame, id: string, user: Who) {
  const _id = toObjectId(id);
  return Boolean(_id) && (await wordsCol(game).deleteOne(ownerFilter(_id!, user))).deletedCount === 1;
}
