import "server-only";
import { ObjectId } from "mongodb";
import { db } from "@/lib/db/mongodb";
import { notify } from "@/lib/db/platform";
import { countOf, MATERIAL_GAMES, materialHref, materialInfo, type MaterialGame, type Reviewed, type ReviewState } from "@/lib/games/materials";

// The admin's review of teachers' game materials. Nothing a teacher uploads or changes reaches students before
// the admin approves it. Each game keeps its own collection; the review fields are the same in all of them.

export const materialCollections: Record<MaterialGame, string> = {
  typing: "typing_exercises",
  "word-guess": "guess_words",
  "vocabulary-match": "match_words",
  "sentence-builder": "sentence_sets",
};

type AnyMaterial = Reviewed & { title?: string; word?: string; name?: string; createdBy: { id: string; name: string } | null };
const col = (game: MaterialGame) => db.collection<AnyMaterial>(materialCollections[game]);

/** Add this to every query for students. */
export const LIVE = { review: { $nin: ["waiting", "returned"] as ReviewState[] } };

/** For a new upload: the admin's own goes public at once, a teacher's waits. */
export const reviewOfNew = (role: string): Required<Pick<Reviewed, "review" | "submittedAt">> => ({ review: role === "admin" ? "approved" : "waiting", submittedAt: new Date() });

/** For a change: a teacher's change waits again. The admin's change keeps the state. */
export const reviewOfChange = (role: string): Reviewed => (role === "admin" ? {} : { ...reviewOfNew(role), reviewNote: "" });

/** How many items are in each state. Without a teacher: everyone's uploads. */
export async function reviewCounts(game: MaterialGame, teacherId?: string): Promise<Record<ReviewState, number>> {
  const uploads = teacherId ? { "createdBy.id": teacherId } : { createdBy: { $ne: null } };
  const [waiting, returned, approved] = await Promise.all([
    col(game).countDocuments({ ...uploads, review: "waiting" }),
    col(game).countDocuments({ ...uploads, review: "returned" }),
    col(game).countDocuments({ ...uploads, ...LIVE }),
  ]);
  return { waiting, returned, approved };
}

/** For the admin's bell: how much is waiting, and when the newest came in. */
export async function waitingMaterials() {
  const rows = await Promise.all(
    MATERIAL_GAMES.map(async (game) => {
      const [count, newest] = await Promise.all([
        col(game).countDocuments({ review: "waiting" }),
        col(game).find({ review: "waiting" }, { projection: { submittedAt: 1 } }).sort({ submittedAt: -1 }).limit(1).next(),
      ]);
      return { game, count, newest: newest?.submittedAt?.getTime() ?? 0 };
    }),
  );
  return { count: rows.reduce((sum, row) => sum + row.count, 0), newest: Math.max(...rows.map((row) => row.newest)), games: rows.filter((row) => row.count).map((row) => row.game) };
}

/**
 * Approves items or sends them back, and tells each teacher. ids "all" means everything that waits in this game.
 * seenAt: when the admin's page was made. Anything changed after that stays waiting, because the admin hasn't seen it.
 */
export async function reviewMaterials(game: MaterialGame, ids: string[] | "all", decision: "approved" | "returned", note: string, seenAt: Date) {
  const filter = {
    // One that was sent back can still be approved, if the admin changes their mind.
    review: { $in: (ids !== "all" && decision === "approved" ? ["waiting", "returned"] : ["waiting"]) as ReviewState[] },
    submittedAt: { $lte: seenAt },
    ...(ids !== "all" && { _id: { $in: ids.filter((id) => ObjectId.isValid(id)).map((id) => new ObjectId(id)) } }),
  };
  const byTeacher = new Map<string, string[]>();
  let count = 0;
  for (const item of await col(game).find(filter).toArray()) {
    const done = await col(game).updateOne({ _id: item._id, review: item.review, submittedAt: item.submittedAt }, { $set: { review: decision, reviewNote: note } });
    if (!done.modifiedCount) continue;
    count++;
    if (item.createdBy) byTeacher.set(item.createdBy.id, [...(byTeacher.get(item.createdBy.id) ?? []), item.title ?? item.word ?? item.name ?? ""]);
  }
  const { title } = materialInfo[game];
  for (const [teacher, names] of byTeacher) {
    const what = names.length === 1 ? `"${names[0]}"` : countOf(game, names.length);
    await notify([teacher], {
      title: decision === "approved" ? `${what} approved for ${title}` : `${what} sent back from ${title}`,
      body: decision === "approved" ? "Students can use it in the game now." : `Please change it and save it again.${note ? ` The admin wrote: ${note}` : ""}`,
      href: materialHref(game),
      from: "Admin",
    });
  }
  return count;
}
