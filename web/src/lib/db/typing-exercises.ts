import "server-only";
import { ObjectId, type WithId } from "mongodb";
import { demoExercises } from "@/content/typing-demo-exercises";
import { db } from "@/lib/db/mongodb";
import type { TypingExercise } from "@/lib/games/typing/types";
import type { ExerciseData } from "@/lib/validations/typing";

// Typing exercises in MongoDB ("typing_exercises").
// The 3 demo exercises are added once, the first time the games are opened.

type ExerciseDoc = Omit<TypingExercise, "id">;

const exercises = () => db.collection<ExerciseDoc>("typing_exercises");

function toObjectId(id: string) {
  return ObjectId.isValid(id) && id.length === 24 ? new ObjectId(id) : null;
}

function toExercise(doc: WithId<ExerciseDoc>): TypingExercise {
  const { _id, ...rest } = doc;
  return { ...rest, id: _id.toHexString() };
}

let ready: Promise<void> | null = null;

/** Creates the indexes and adds the demo exercises once. Runs at most once per server start. */
export function ensureTypingSetup() {
  ready ??= (async () => {
    await Promise.all([
      exercises().createIndex({ slug: 1 }, { unique: true }),
      exercises().createIndex({ status: 1, order: 1 }),
      exercises().createIndex({ "createdBy.id": 1, createdAt: -1 }),
    ]);
    // A flag, so demos a teacher or admin deleted on purpose don't come back.
    const meta = db.collection<{ _id: string; at: Date }>("app_meta");
    const seeded = await meta.findOne({ _id: "typing-demos" });
    if (seeded) return;
    const now = new Date();
    for (const demo of demoExercises) {
      await exercises().updateOne(
        { slug: demo.slug },
        { $setOnInsert: { ...demo, createdBy: null, createdAt: now, updatedAt: now } },
        { upsert: true },
      );
    }
    await meta.updateOne({ _id: "typing-demos" }, { $set: { at: now } }, { upsert: true });
  })().catch((error) => {
    ready = null; // try again on the next request
    throw error;
  });
  return ready;
}

/** Published exercises in path order (demos first, then uploads, oldest first). */
export async function listPublishedExercises() {
  await ensureTypingSetup();
  const docs = await exercises().find({ status: "published" }).sort({ order: 1, createdAt: 1 }).limit(500).toArray();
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

export async function getPublishedBySlug(slug: string) {
  await ensureTypingSetup();
  const doc = await exercises().findOne({ slug, status: "published" });
  return doc ? toExercise(doc) : null;
}

function slugify(title: string) {
  const base = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return base || "exercise";
}

async function uniqueSlug(title: string) {
  const base = slugify(title);
  for (let n = 1; n < 50; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    if (!(await exercises().findOne({ slug }, { projection: { _id: 1 } }))) return slug;
  }
  return `${base}-${new ObjectId().toHexString().slice(-6)}`;
}

/** New uploads go to the end of the student path. */
export async function createExercise(data: ExerciseData, author: { id: string; name: string }) {
  await ensureTypingSetup();
  const last = await exercises().find({}, { projection: { order: 1 } }).sort({ order: -1 }).limit(1).next();
  const now = new Date();
  const doc: ExerciseDoc = {
    ...data,
    slug: await uniqueSlug(data.title),
    order: (last?.order ?? 0) + 1,
    isDemo: false,
    createdBy: author,
    createdAt: now,
    updatedAt: now,
  };
  const result = await exercises().insertOne(doc);
  return result.insertedId.toHexString();
}

/** Who may change an exercise: its teacher, or the admin. Demos: only the admin. */
function ownerFilter(id: ObjectId, user: { id: string; role: string }) {
  return user.role === "admin" ? { _id: id } : { _id: id, "createdBy.id": user.id, isDemo: false };
}

export async function updateExercise(id: string, data: ExerciseData, user: { id: string; role: string }) {
  const _id = toObjectId(id);
  if (!_id) return false;
  const result = await exercises().updateOne(ownerFilter(_id, user), { $set: { ...data, updatedAt: new Date() } });
  return result.matchedCount === 1;
}

export async function setExerciseStatus(id: string, status: TypingExercise["status"], user: { id: string; role: string }) {
  const _id = toObjectId(id);
  if (!_id) return false;
  const result = await exercises().updateOne(ownerFilter(_id, user), { $set: { status, updatedAt: new Date() } });
  return result.matchedCount === 1;
}

export async function deleteExercise(id: string, user: { id: string; role: string }) {
  const _id = toObjectId(id);
  if (!_id) return false;
  const result = await exercises().deleteOne(ownerFilter(_id, user));
  return result.deletedCount === 1;
}
