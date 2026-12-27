import "server-only";
import { ObjectId, type WithId } from "mongodb";
import { demoExercises } from "@/content/typing-demo-exercises";
import { LIVE, reviewOfChange, reviewOfNew } from "@/lib/db/material-review";
import { db } from "@/lib/db/mongodb";
import type { KeyWord, TypingExercise } from "@/lib/games/typing/types";
import type { ExerciseData } from "@/lib/validations/typing";

// Typing passages in MongoDB ("typing_exercises").
// The 3 demo passages are added once, the first time the game is opened.
// Teachers' uploads come after them, oldest first, once the admin approved them.

type ExerciseDoc = Omit<TypingExercise, "id"> & {
  // Old fields from the first version. Read only, so old uploads still work.
  vocabulary?: { word: string; meaningBn?: string }[];
  writingTask?: { prompt?: string; questions?: string[] };
};

const exercises = () => db.collection<ExerciseDoc>("typing_exercises");

function toObjectId(id: string) {
  return ObjectId.isValid(id) && id.length === 24 ? new ObjectId(id) : null;
}

function toExercise(doc: WithId<ExerciseDoc>): TypingExercise {
  const keyWords: KeyWord[] =
    doc.keyWords ??
    (doc.vocabulary ?? []).filter((item) => item.meaningBn).map((item) => ({ word: item.word, meaningBn: item.meaningBn ?? "" }));
  return {
    id: doc._id.toHexString(),
    slug: doc.slug,
    title: doc.title,
    passage: doc.passage,
    passageBn: doc.passageBn ?? "",
    keyWords,
    questions: doc.questions ?? doc.writingTask?.questions ?? [],
    order: doc.order ?? 0,
    isDemo: Boolean(doc.isDemo),
    createdBy: doc.createdBy ?? null,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    review: doc.review,
    reviewNote: doc.reviewNote,
  };
}

let ready: Promise<void> | null = null;

/** Creates the indexes and adds the demo passages once. Runs at most once per server start. */
export function ensureTypingSetup() {
  ready ??= (async () => {
    await Promise.all([
      exercises().createIndex({ slug: 1 }, { unique: true }),
      exercises().createIndex({ order: 1, createdAt: 1 }),
      exercises().createIndex({ "createdBy.id": 1, createdAt: -1 }),
    ]);
    // A flag, so demos a teacher or admin deleted on purpose don't come back.
    const meta = db.collection<{ _id: string; at: Date }>("app_meta");
    if (await meta.findOne({ _id: "typing-demos-v2" })) return;
    const now = new Date();
    for (const demo of demoExercises) {
      await exercises().updateOne(
        { slug: demo.slug },
        { $set: { ...demo, updatedAt: now }, $setOnInsert: { createdBy: null, createdAt: now } },
        { upsert: true },
      );
    }
    await meta.updateOne({ _id: "typing-demos-v2" }, { $set: { at: now } }, { upsert: true });
  })().catch((error) => {
    ready = null; // try again on the next request
    throw error;
  });
  return ready;
}

/** All passages students can play, in order (demos first, then uploads, oldest first). */
export async function listPassages() {
  await ensureTypingSetup();
  const docs = await exercises().find(LIVE).sort({ order: 1, createdAt: 1 }).limit(500).toArray();
  return docs.map(toExercise);
}

/** For the teacher page: a teacher sees their own, the admin sees all. */
export async function listExercisesFor(user: { id: string; role: string }) {
  await ensureTypingSetup();
  const filter = user.role === "admin" ? {} : { "createdBy.id": user.id };
  const docs = await exercises().find(filter).sort({ order: 1, createdAt: 1 }).limit(500).toArray();
  return docs.map(toExercise);
}

export async function getExercise(id: string) {
  const _id = toObjectId(id);
  if (!_id) return null;
  const doc = await exercises().findOne({ _id });
  return doc ? toExercise(doc) : null;
}

function slugify(title: string) {
  const base = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return base || "passage";
}

async function uniqueSlug(title: string) {
  const base = slugify(title);
  for (let n = 1; n < 50; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    if (!(await exercises().findOne({ slug }, { projection: { _id: 1 } }))) return slug;
  }
  return `${base}-${new ObjectId().toHexString().slice(-6)}`;
}

/** New uploads go to the end, so students meet them one by one after the demos. */
export async function createExercise(data: ExerciseData, author: { id: string; name: string; role: string }) {
  await ensureTypingSetup();
  const last = await exercises().find({}, { projection: { order: 1 } }).sort({ order: -1 }).limit(1).next();
  const now = new Date();
  const doc: ExerciseDoc = {
    ...data,
    slug: await uniqueSlug(data.title),
    order: (last?.order ?? 0) + 1,
    isDemo: false,
    createdBy: { id: author.id, name: author.name },
    ...reviewOfNew(author.role),
    createdAt: now,
    updatedAt: now,
  };
  const result = await exercises().insertOne(doc);
  return result.insertedId.toHexString();
}

/** Who may change a passage: its teacher, or the admin. Demos: only the admin. */
function ownerFilter(id: ObjectId, user: { id: string; role: string }) {
  return user.role === "admin" ? { _id: id } : { _id: id, "createdBy.id": user.id, isDemo: false };
}

export async function updateExercise(id: string, data: ExerciseData, user: { id: string; role: string }) {
  const _id = toObjectId(id);
  if (!_id) return false;
  const result = await exercises().updateOne(ownerFilter(_id, user), {
    $set: { ...data, ...reviewOfChange(user.role), updatedAt: new Date() },
    $unset: { status: "", vocabulary: "", writingTask: "" },
  });
  return result.matchedCount === 1;
}

export async function deleteExercise(id: string, user: { id: string; role: string }) {
  const _id = toObjectId(id);
  if (!_id) return false;
  const result = await exercises().deleteOne(ownerFilter(_id, user));
  return result.deletedCount === 1;
}
