import "server-only";
import { db } from "@/lib/db/mongodb";
import { newId } from "@/lib/db/platform";
import { basicLessons } from "@/content/learning/basic-lessons";
import { ieltsLessons } from "@/content/learning/ielts-lessons";
import { mockExams, mockSets } from "@/content/learning/mock-test-1";
import { practiceSets } from "@/content/learning/practice-sets";
import type { Lesson, MockExam, PracticeSet, Skill } from "@/lib/learning/types";

// Lessons, practice sets and mock tests in MongoDB, plus each student's results.
// The built-in content from content/learning is added once. After that, teachers and the admin edit it in the dashboard.

type Doc<T> = Omit<T, "id"> & { _id: string; createdAt: Date; updatedAt: Date };
type Who = { id: string; role: string };

const lessonsCol = () => db.collection<Doc<Lesson>>("lessons");
const setsCol = () => db.collection<Doc<PracticeSet>>("practice_sets");
const mocksCol = () => db.collection<Doc<MockExam>>("mock_exams");

function fromDoc<T>(doc: Doc<T>): T & { id: string } {
  const { _id, createdAt: _c, updatedAt: _u, ...rest } = doc;
  void _c;
  void _u;
  return { id: _id, ...rest } as unknown as T & { id: string };
}

// Change this name when you add built-in content: new items are added, existing ones are left alone.
const CONTENT_VERSION = "learning-content-v1";

let ready: Promise<void> | null = null;
export function ensureLearningSetup() {
  ready ??= (async () => {
    await Promise.all([
      lessonsCol().createIndex({ stepId: 1, order: 1 }),
      setsCol().createIndex({ skill: 1, order: 1 }),
      attemptsCol().createIndex({ userId: 1, createdAt: -1 }),
      mockAttemptsCol().createIndex({ userId: 1, startedAt: -1 }),
    ]);
    const meta = db.collection<{ _id: string; at: Date }>("app_meta");
    if (await meta.findOne({ _id: CONTENT_VERSION })) return;
    const now = new Date();
    const add = async <T extends { id: string }>(name: string, items: T[]) => {
      const col = db.collection<{ _id: string }>(name);
      await col.bulkWrite(
        items.map(({ id, ...rest }) => ({
          updateOne: { filter: { _id: id }, update: { $setOnInsert: { ...rest, createdAt: now, updatedAt: now } }, upsert: true },
        })),
      );
    };
    await add("lessons", [...basicLessons, ...ieltsLessons]);
    await add("practice_sets", [...practiceSets, ...mockSets]);
    await add("mock_exams", mockExams);
    await meta.updateOne({ _id: CONTENT_VERSION }, { $set: { at: now } }, { upsert: true });
  })().catch((error) => {
    ready = null; // try again on the next request
    throw error;
  });
  return ready;
}

/** Teachers may change their own items. The admin may change everything. */
const ownerFilter = (id: string, user: Who) => (user.role === "admin" ? { _id: id } : { _id: id, "createdBy.id": user.id });

// ---------- Lessons ----------

export async function listLessons(options: { all?: boolean } = {}): Promise<Lesson[]> {
  await ensureLearningSetup();
  const docs = await lessonsCol().find(options.all ? {} : { published: true }).sort({ stepId: 1, order: 1 }).limit(1000).toArray();
  return docs.map((doc) => fromDoc<Lesson>(doc));
}
export async function getLesson(id: string) {
  await ensureLearningSetup();
  const doc = await lessonsCol().findOne({ _id: id });
  return doc ? fromDoc<Lesson>(doc) : null;
}
export async function saveLesson(id: string | null, data: Omit<Lesson, "id" | "createdBy" | "order">, user: Who & { name: string }) {
  await ensureLearningSetup();
  const now = new Date();
  if (id) return (await lessonsCol().updateOne(ownerFilter(id, user), { $set: { ...data, updatedAt: now } })).matchedCount === 1 ? id : null;
  const last = await lessonsCol().find({ stepId: data.stepId }).sort({ order: -1 }).limit(1).toArray();
  const _id = newId();
  await lessonsCol().insertOne({ _id, ...data, order: (last[0]?.order ?? 0) + 1, createdBy: { id: user.id, name: user.name }, createdAt: now, updatedAt: now });
  return _id;
}
export async function deleteLesson(id: string, user: Who) {
  return (await lessonsCol().deleteOne(ownerFilter(id, user))).deletedCount === 1;
}

// ---------- Practice sets (the question bank) ----------

export async function listSets(options: { all?: boolean } = {}): Promise<PracticeSet[]> {
  await ensureLearningSetup();
  const docs = await setsCol().find(options.all ? {} : { published: true, mockOnly: false }).sort({ skill: 1, order: 1 }).limit(1000).toArray();
  return docs.map((doc) => fromDoc<PracticeSet>(doc));
}
export async function getSet(id: string) {
  await ensureLearningSetup();
  const doc = await setsCol().findOne({ _id: id });
  return doc ? fromDoc<PracticeSet>(doc) : null;
}
export async function saveSet(id: string | null, data: Omit<PracticeSet, "id" | "createdBy" | "order" | "table">, user: Who & { name: string }) {
  await ensureLearningSetup();
  const now = new Date();
  if (id) return (await setsCol().updateOne(ownerFilter(id, user), { $set: { ...data, updatedAt: now } })).matchedCount === 1 ? id : null;
  const last = await setsCol().find({ skill: data.skill }).sort({ order: -1 }).limit(1).toArray();
  const _id = newId();
  await setsCol().insertOne({ _id, ...data, order: (last[0]?.order ?? 0) + 1, createdBy: { id: user.id, name: user.name }, createdAt: now, updatedAt: now });
  return _id;
}
/** A set that a mock test uses can't be deleted. */
export async function deleteSet(id: string, user: Who): Promise<"ok" | "used" | "denied"> {
  if (await mocksCol().findOne({ setIds: id })) return "used";
  return (await setsCol().deleteOne(ownerFilter(id, user))).deletedCount === 1 ? "ok" : "denied";
}

// ---------- Mock tests ----------

export async function listMocks(options: { all?: boolean } = {}): Promise<MockExam[]> {
  await ensureLearningSetup();
  const docs = await mocksCol().find(options.all ? {} : { published: true }).sort({ order: 1 }).limit(200).toArray();
  return docs.map((doc) => fromDoc<MockExam>(doc));
}
export async function getMock(id: string) {
  await ensureLearningSetup();
  const doc = await mocksCol().findOne({ _id: id });
  return doc ? fromDoc<MockExam>(doc) : null;
}
const skillOrder: Skill[] = ["listening", "reading", "writing", "speaking", "grammar"];
/** The mock test's sets, grouped in exam order. */
export async function getMockSets(mock: MockExam): Promise<PracticeSet[]> {
  const docs = await setsCol().find({ _id: { $in: mock.setIds } }).toArray();
  const place = new Map(mock.setIds.map((id, index) => [id, index]));
  return docs
    .map((doc) => fromDoc<PracticeSet>(doc))
    .sort((a, b) => skillOrder.indexOf(a.skill) - skillOrder.indexOf(b.skill) || (place.get(a.id) ?? 0) - (place.get(b.id) ?? 0));
}
export async function saveMock(id: string | null, data: Omit<MockExam, "id" | "createdBy" | "order">, user: Who & { name: string }) {
  await ensureLearningSetup();
  const now = new Date();
  if (id) return (await mocksCol().updateOne({ _id: id }, { $set: { ...data, updatedAt: now } })).matchedCount === 1 ? id : null;
  const _id = newId();
  const order = (await mocksCol().countDocuments({})) + 1;
  await mocksCol().insertOne({ _id, ...data, order, createdBy: { id: user.id, name: user.name }, createdAt: now, updatedAt: now });
  return _id;
}
export async function deleteMock(id: string) {
  return (await mocksCol().deleteOne({ _id: id })).deletedCount === 1;
}

// ---------- Student results ----------

export type LessonDone = { id: string; score: number | null; at: Date };
export type VocabState = { box: number; due: Date };
type ProgressDoc = { _id: string; lessons: LessonDone[]; vocab: Record<string, VocabState>; updatedAt: Date };
const progressCol = () => db.collection<ProgressDoc>("learning_progress");

export async function getLearning(userId: string) {
  const doc = await progressCol().findOne({ _id: userId });
  return { lessons: doc?.lessons ?? [], vocab: doc?.vocab ?? {} };
}
/** Marks a lesson done and keeps the best quiz score. Returns true the first time. */
export async function completeLesson(userId: string, lessonId: string, score: number | null) {
  const { lessons } = await getLearning(userId);
  const old = lessons.find((item) => item.id === lessonId);
  const best = score === null ? (old?.score ?? null) : Math.max(score, old?.score ?? 0);
  const next = [...lessons.filter((item) => item.id !== lessonId), { id: lessonId, score: best, at: old?.at ?? new Date() }];
  await progressCol().updateOne({ _id: userId }, { $set: { lessons: next, updatedAt: new Date() } }, { upsert: true });
  return !old;
}

// Known words come back later each time (1, 2, 4, 8, 16 days). Forgotten words start again today.
const BOX_DAYS = [0, 1, 2, 4, 8, 16];
export async function reviewWord(userId: string, wordId: string, known: boolean) {
  const { vocab } = await getLearning(userId);
  const box = known ? Math.min((vocab[wordId]?.box ?? 0) + 1, BOX_DAYS.length - 1) : 0;
  const due = new Date(Date.now() + BOX_DAYS[box] * 86_400_000);
  await progressCol().updateOne({ _id: userId }, { $set: { [`vocab.${wordId}`]: { box, due }, updatedAt: new Date() } }, { upsert: true });
}

export type Attempt = { _id: string; userId: string; setId: string; title: string; skill: Skill; correct: number; total: number; createdAt: Date };
const attemptsCol = () => db.collection<Attempt>("practice_attempts");
export async function saveAttempt(attempt: Omit<Attempt, "_id" | "createdAt">) {
  await attemptsCol().insertOne({ _id: newId(), ...attempt, createdAt: new Date() });
}
export async function listAttempts(userId: string, limit = 200) {
  return attemptsCol().find({ userId }).sort({ createdAt: -1 }).limit(limit).toArray();
}

export type SectionScore = { skill: Skill; correct: number; total: number };
export type MockAttempt = {
  _id: string;
  userId: string;
  mockId: string;
  title: string;
  startedAt: Date;
  finishedAt: Date | null;
  scores: SectionScore[];
  /** setId → question id → the student's answer */
  answers: Record<string, Record<string, string>>;
};
const mockAttemptsCol = () => db.collection<MockAttempt>("mock_attempts");

/** Continues an unfinished attempt, or starts a new one. */
export async function startMockAttempt(userId: string, mock: MockExam) {
  const open = await mockAttemptsCol().findOne({ userId, mockId: mock.id, finishedAt: null });
  if (open) return open._id;
  const _id = newId();
  await mockAttemptsCol().insertOne({ _id, userId, mockId: mock.id, title: mock.title, startedAt: new Date(), finishedAt: null, scores: [], answers: {} });
  return _id;
}
export async function getMockAttempt(id: string) {
  return mockAttemptsCol().findOne({ _id: id });
}
/** Works once per attempt, so a double click can't save twice. */
export async function finishMockAttempt(id: string, userId: string, scores: SectionScore[], answers: MockAttempt["answers"]) {
  const result = await mockAttemptsCol().updateOne({ _id: id, userId, finishedAt: null }, { $set: { finishedAt: new Date(), scores, answers } });
  return result.modifiedCount === 1;
}
export async function listMockAttempts(userId: string) {
  return mockAttemptsCol().find({ userId, finishedAt: { $ne: null } }).sort({ finishedAt: -1 }).limit(50).toArray();
}
