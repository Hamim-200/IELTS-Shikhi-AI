import "server-only";
import { db } from "@/lib/db/mongodb";
import { listPatterns } from "@/lib/db/sentence-sets";
import { recordStep } from "@/lib/db/typing-progress";
import { rightFromStart, type Pattern, type Sentence } from "@/lib/games/sentence-builder/types";
import { shuffle } from "@/lib/games/shuffle";
import type { RoundReward } from "@/lib/games/typing/types";
import { WORD_LEVELS, type WordLevel } from "@/lib/games/word-guess/types";

// Buildings of Sentence Builder, in the collection "sentence_builds". A building is five sentences with one pattern.
// The browser gets the sentences (it's practice, not a test). The server checks each one and gives the XP.

export type BuildItem = Sentence & {
  /** The bricks and the spare one, mixed up. */
  yard: string[];
  /** Wrong tries, and help. Sentences with misses come back at the end. */
  misses: number;
  built: boolean;
  fixed: boolean;
  reward: RoundReward | null;
};
type BuildDoc = {
  _id: string;
  userId: string;
  level: WordLevel;
  /** Copies, so the building still works if the sentences change. */
  pattern: Omit<Pattern, "sentences">;
  items: BuildItem[];
  finished: boolean;
  createdAt: Date;
  finishedAt?: Date;
};
export type SentenceBuild = Pick<BuildDoc, "level" | "pattern" | "items" | "finished"> & {
  id: string;
  /** The town before this building: true for each building made without a mistake. */
  town: boolean[];
};
export type BuildResult = { ok: true; build: SentenceBuild } | { ok: false; error: string };

const buildsCol = () => db.collection<BuildDoc>("sentence_builds");

let indexes: Promise<unknown> | null = null;
function ensureIndexes() {
  indexes ??= buildsCol()
    .createIndex({ userId: 1, level: 1, createdAt: -1 })
    .catch(() => (indexes = null));
  return indexes;
}

/** One entry for each finished building, oldest first: true when it had no mistakes. */
export async function townBuildings(userId: string, before?: string): Promise<boolean[]> {
  const docs = await buildsCol()
    .find({ userId, finished: true, ...(before && { _id: { $ne: before } }) }, { projection: { "items.misses": 1 } })
    .sort({ finishedAt: 1 })
    .toArray();
  return docs.map((doc) => doc.items.every((item) => item.misses === 0));
}

async function toView({ _id, userId, level, pattern, items, finished }: BuildDoc): Promise<SentenceBuild> {
  return { id: _id, level, pattern, items, finished, town: await townBuildings(userId, _id) };
}

function makeItem(sentence: Sentence): BuildItem {
  let yard = shuffle([...sentence.bricks, sentence.spare]);
  // A mix can start in the right order. A few tries are enough to avoid that.
  for (let i = 0; i < 10 && rightFromStart(yard, sentence.bricks) > 1; i++) yard = shuffle(yard);
  return { ...sentence, yard, misses: 0, built: false, fixed: false, reward: null };
}

/** The open building for this level, or a new one. The patterns come in order, then again from the first. */
export async function currentBuild(userId: string, level: WordLevel): Promise<SentenceBuild | null> {
  await ensureIndexes();
  const past = await buildsCol().find({ userId, level }, { projection: { finished: 1, "pattern.id": 1 } }).sort({ createdAt: -1 }).toArray();
  const open = past.find((build) => !build.finished);
  const _id = open?._id ?? `${userId}:${level}:${past.length + 1}`;
  if (!open) {
    const times = (pattern: Pattern) => past.filter((build) => build.pattern.id === pattern.id).length;
    const [next] = (await listPatterns()).filter((pattern) => pattern.level === level).sort((a, b) => times(a) - times(b));
    if (!next) return null;
    const { sentences, ...pattern } = next;
    // Two requests at the same moment both get the first building.
    await buildsCol().updateOne(
      { _id },
      { $setOnInsert: { userId, level, pattern, items: sentences.map(makeItem), finished: false, createdAt: new Date() } },
      { upsert: true },
    );
  }
  const doc = await buildsCol().findOne({ _id, userId });
  return doc && toView(doc);
}

const itemDone = (item: BuildItem) => item.built && (item.misses === 0 || item.fixed);

/** Checks one sentence. The first right one gives XP, and a second one finishes the repair of a missed one. Null means the player got help. */
export async function checkSentence(userId: string, id: string, index: number, placed: string[] | null): Promise<BuildResult> {
  const lost: BuildResult = { ok: false, error: "We couldn't find this sentence. Please reload the page." };
  const doc = await buildsCol().findOne({ _id: id, userId });
  const item = doc?.items[index];
  if (!item) return lost;
  const at = `items.${index}`;
  const right = placed?.length === item.bricks.length && rightFromStart(placed, item.bricks) === item.bricks.length;

  if (!right) {
    if (!item.built) await buildsCol().updateOne({ _id: id, [`${at}.built`]: false }, { $inc: { [`${at}.misses`]: 1 } });
  } else if (item.built) {
    await buildsCol().updateOne({ _id: id }, { $set: { [`${at}.fixed`]: true } });
  } else {
    // Only one request can change "built", so a double click can't give XP twice.
    const first = await buildsCol().updateOne({ _id: id, [`${at}.built`]: false }, { $set: { [`${at}.built`]: true } });
    if (first.modifiedCount === 1) {
      const clean = item.misses === 0;
      const reward = await recordStep(userId, {
        kind: "sentence",
        item: { id: `${doc.pattern.id}-${index + 1}`, title: item.bricks.join(" ") },
        level: doc.level,
        clean,
        updateCounts: (counts) => {
          counts.sentencesBuilt++;
          if (clean) counts.builtFirst++;
        },
      });
      await buildsCol().updateOne({ _id: id }, { $set: { [`${at}.reward`]: reward } });
    }
  }

  const saved = await buildsCol().findOne({ _id: id, userId });
  if (!saved) return lost;
  if (!saved.finished && saved.items.every(itemDone)) {
    await buildsCol().updateOne({ _id: id, finished: false }, { $set: { finished: true, finishedAt: new Date() } });
    saved.finished = true;
  }
  return { ok: true, build: await toView(saved) };
}

/** For the start page: the town, and the built patterns of all patterns for each level. */
export async function buildProgress(userId: string) {
  await ensureIndexes();
  const [docs, town, patterns] = await Promise.all([
    buildsCol().find({ userId }, { projection: { level: 1, finished: 1, "pattern.id": 1 } }).toArray(),
    townBuildings(userId),
    listPatterns(),
  ]);
  const built = new Set(docs.filter((doc) => doc.finished).map((doc) => doc.pattern.id));
  const levels = WORD_LEVELS.map((level) => {
    const all = patterns.filter((pattern) => pattern.level === level);
    return { level, total: all.length, done: all.filter((pattern) => built.has(pattern.id)).length, open: docs.some((doc) => doc.level === level && !doc.finished) };
  });
  return { town, levels };
}
