import "server-only";
import { ObjectId, type WithId } from "mongodb";
import { patterns } from "@/content/sentences";
import { LIVE, materialCollections, reviewOfChange, reviewOfNew } from "@/lib/db/material-review";
import { db } from "@/lib/db/mongodb";
import type { Reviewed } from "@/lib/games/materials";
import { toBricks, type Pattern } from "@/lib/games/sentence-builder/types";
import type { SentenceSetData } from "@/lib/validations/sentence-set";

// The sentences of Sentence Builder: the built-in patterns (content/sentences.ts) plus teachers' sets in "sentence_sets".
// Students get a set after the admin approved it, after the built-in patterns of its level.

type SetDoc = SentenceSetData & Reviewed & { createdBy: { id: string; name: string }; createdAt: Date };
export type SentenceSet = SetDoc & { id: string };
type Who = { id: string; role: string };

const setsCol = () => db.collection<SetDoc>(materialCollections["sentence-builder"]);
const toObjectId = (id: string) => (/^[a-f0-9]{24}$/.test(id) ? new ObjectId(id) : null);
const ownerFilter = (_id: ObjectId, user: Who) => (user.role === "admin" ? { _id } : { _id, "createdBy.id": user.id });
const toSet = ({ _id, ...doc }: WithId<SetDoc>): SentenceSet => ({ id: _id.toHexString(), ...doc });

const toPattern = ({ _id, level, name, tip, pattern, sentences }: WithId<SetDoc>): Pattern => ({
  id: _id.toHexString(),
  level,
  name,
  tip,
  parts: pattern.split("+").map((part) => ({ en: part.trim(), bn: "" })).filter((part) => part.en),
  sentences: sentences.map(({ text, bangla, spare }) => ({ bricks: toBricks(text), bangla, spare })),
});

/** Every pattern students can get. */
export async function listPatterns(): Promise<Pattern[]> {
  return [...patterns, ...(await setsCol().find(LIVE).sort({ createdAt: 1 }).limit(1000).toArray()).map(toPattern)];
}

/** For the dashboard: a teacher sees their own sets, the admin sees all. */
export async function listSentenceSets(user: Who) {
  return (await setsCol().find(user.role === "admin" ? {} : { "createdBy.id": user.id }).sort({ createdAt: -1 }).limit(500).toArray()).map(toSet);
}

export async function getSentenceSet(id: string, user: Who) {
  const _id = toObjectId(id);
  const doc = _id && (await setsCol().findOne(ownerFilter(_id, user)));
  return doc ? toSet(doc) : null;
}

export async function addSentenceSets(sets: SentenceSetData[], author: Who & { name: string }) {
  const fields = { createdBy: { id: author.id, name: author.name }, createdAt: new Date(), ...reviewOfNew(author.role) };
  await setsCol().insertMany(sets.map((set) => ({ ...set, ...fields })));
}

export async function updateSentenceSet(id: string, data: SentenceSetData, user: Who) {
  const _id = toObjectId(id);
  return Boolean(_id) && (await setsCol().updateOne(ownerFilter(_id!, user), { $set: { ...data, ...reviewOfChange(user.role) } })).matchedCount === 1;
}

export async function deleteSentenceSet(id: string, user: Who) {
  const _id = toObjectId(id);
  return Boolean(_id) && (await setsCol().deleteOne(ownerFilter(_id!, user))).deletedCount === 1;
}
