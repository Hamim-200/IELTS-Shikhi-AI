import "server-only";
import { MongoServerError } from "mongodb";
import { db } from "@/lib/db/mongodb";

// A "max N times per X minutes" limit, counted in MongoDB.
// Hosting services run several copies of the site at once. They all share this count.

const limits = () => db.collection<{ _id: string; count: number; expiresAt: Date }>("rate_limits");

let cleanup: Promise<unknown> | null = null;
/** MongoDB deletes old counts itself. */
function ensureCleanup() {
  cleanup ??= limits()
    .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
    .catch((error) => {
      cleanup = null;
      console.error("[rate-limit] couldn't create the index:", error);
    });
  return cleanup;
}

/** Counts this try. False when there were too many. */
export async function checkRateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  await ensureCleanup();
  const period = Math.floor(Date.now() / windowMs);
  const count = () =>
    limits().findOneAndUpdate(
      { _id: `${key}:${windowMs}:${period}` },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((period + 1) * windowMs) } },
      { upsert: true, returnDocument: "after" },
    );
  try {
    const doc = await count().catch((error) => {
      // Two first tries at the same moment: the other one created the count, so add to it.
      if (error instanceof MongoServerError && error.code === 11000) return count();
      throw error;
    });
    return (doc?.count ?? 1) <= limit;
  } catch (error) {
    // Without a count we can't protect the AI budget or the logins, so the answer is no.
    console.error("[rate-limit] couldn't count:", error);
    return false;
  }
}
