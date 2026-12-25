import "server-only";
import { Binary } from "mongodb";
import { db } from "@/lib/db/mongodb";
import { newId } from "@/lib/db/platform";
import type { Explain, SpeakingReport, Turn } from "@/lib/speaking/types";

// Conversations with the AI friend and speaking tests.
// Collections: "speaking_sessions", "speaking_audio" (test answers only), "speaking_voice" (the examiner's questions, read once and kept).

export type SpeakingSession = {
  _id: string;
  userId: string;
  kind: "friend" | "test";
  /** The topic or test id in content/learning/speaking.ts. */
  topicId: string;
  title: string;
  explain: Explain;
  turns: Turn[];
  /** Questions with a saved recording. */
  answered: string[];
  report: SpeakingReport | null;
  /** Set while the AI is marking, so a test isn't marked twice. */
  markingAt: Date | null;
  createdAt: Date;
  finishedAt: Date | null;
};
type AudioDoc = { _id: string; sessionId: string; type: string; data: Binary };

const sessionsCol = () => db.collection<SpeakingSession>("speaking_sessions");
const audioCol = () => db.collection<AudioDoc>("speaking_audio");
const voiceCol = () => db.collection<{ _id: string; data: Binary }>("speaking_voice");

let indexes: Promise<unknown> | null = null;
function ensureIndexes() {
  indexes ??= Promise.all([sessionsCol().createIndex({ userId: 1, createdAt: -1 }), audioCol().createIndex({ sessionId: 1 })]).catch(() => (indexes = null));
  return indexes;
}

export async function startSession(data: Pick<SpeakingSession, "userId" | "kind" | "topicId" | "title">) {
  await ensureIndexes();
  const _id = newId();
  await sessionsCol().insertOne({ _id, ...data, explain: "auto", turns: [], answered: [], report: null, markingAt: null, createdAt: new Date(), finishedAt: null });
  return _id;
}
/** The learner's own session, or null. */
export async function getSession(id: string, userId: string) {
  return sessionsCol().findOne({ _id: id, userId });
}
/** Finished sessions, newest first. */
export async function listSessions(userId: string) {
  return sessionsCol().find({ userId, finishedAt: { $ne: null } }).sort({ createdAt: -1 }).limit(30).toArray();
}

/** Adds a turn. False when another one was saved in the meantime. */
export async function addTurn(session: SpeakingSession, turn: Turn, explain: Explain) {
  const result = await sessionsCol().updateOne({ _id: session._id, finishedAt: null, turns: { $size: session.turns.length } }, { $push: { turns: turn }, $set: { explain } });
  return result.modifiedCount === 1;
}
/** True the first time. */
export async function finishTalk(id: string, userId: string) {
  return (await sessionsCol().updateOne({ _id: id, userId, kind: "friend", finishedAt: null }, { $set: { finishedAt: new Date() } })).modifiedCount === 1;
}

export async function saveAnswer(session: SpeakingSession, questionId: string, audio: { type: string; data: Buffer }) {
  await audioCol().updateOne({ _id: `${session._id}-${questionId}` }, { $set: { sessionId: session._id, type: audio.type, data: new Binary(audio.data) } }, { upsert: true });
  await sessionsCol().updateOne({ _id: session._id }, { $addToSet: { answered: questionId } });
}
export async function getAnswer(sessionId: string, questionId: string) {
  return audioCol().findOne({ _id: `${sessionId}-${questionId}` });
}
export async function listAnswers(sessionId: string) {
  const docs = await audioCol().find({ sessionId }).toArray();
  return new Map(docs.map((doc) => [doc._id.slice(sessionId.length + 1), doc]));
}

/** Claims a test for marking. False when it is already being marked (or was, less than 3 minutes ago). */
export async function claimMarking(id: string) {
  const result = await sessionsCol().updateOne(
    { _id: id, report: null, $or: [{ markingAt: null }, { markingAt: { $lt: new Date(Date.now() - 180_000) } }] },
    { $set: { markingAt: new Date() } },
  );
  return result.modifiedCount === 1;
}
export async function releaseMarking(id: string) {
  await sessionsCol().updateOne({ _id: id }, { $set: { markingAt: null } });
}
/** True the first time. */
export async function saveReport(id: string, report: SpeakingReport) {
  return (await sessionsCol().updateOne({ _id: id, report: null }, { $set: { report, finishedAt: new Date(), markingAt: null } })).modifiedCount === 1;
}

export async function deleteSession(id: string, userId: string) {
  if (!(await sessionsCol().deleteOne({ _id: id, userId })).deletedCount) return false;
  await audioCol().deleteMany({ sessionId: id });
  return true;
}

export async function getVoice(key: string) {
  const doc = await voiceCol().findOne({ _id: key });
  return doc ? Buffer.from(doc.data.buffer) : null;
}
export async function saveVoice(key: string, data: Buffer) {
  await voiceCol().updateOne({ _id: key }, { $set: { data: new Binary(data) } }, { upsert: true });
}
