import "server-only";
import { db } from "@/lib/db/mongodb";
import type { CheckResult, Level } from "@/lib/level-check/types";

// The latest level check of each person. Collection: "level_checks" (the id is the user's id).

type LevelDoc = { _id: string; level: Level; correct: number; total: number; at: Date };
const levels = () => db.collection<LevelDoc>("level_checks");

export async function saveLevel(userId: string, { level, correct, total }: CheckResult) {
  await levels().updateOne({ _id: userId }, { $set: { level, correct, total, at: new Date() } }, { upsert: true });
}
export async function getLevel(userId: string) {
  return levels().findOne({ _id: userId });
}
export async function getLevels(userIds: string[]) {
  const docs = await levels().find({ _id: { $in: userIds } }).toArray();
  return new Map(docs.map((doc) => [doc._id, doc.level]));
}
