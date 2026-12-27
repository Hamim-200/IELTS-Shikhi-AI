import "server-only";
import { ObjectId } from "mongodb";
import { db } from "@/lib/db/mongodb";
import type { AccountStatus, PublicRole } from "@/lib/auth/roles";

// Direct database updates for fields that only the server may change
// (role, approval). Better Auth stores users in the "user" collection.

const users = () => db.collection("user");

function toObjectId(id: string) {
  return ObjectId.isValid(id) ? new ObjectId(id) : null;
}

/** Saves role, phone and institution after Google sign-up. Only works once (role must still be empty). */
export async function completeUserProfile(
  userId: string,
  values: { role: PublicRole; phone: string; institution: string },
) {
  const _id = toObjectId(userId);
  if (!_id) return false;
  const result = await users().updateOne(
    { _id, $or: [{ role: null }, { role: { $exists: false } }] },
    { $set: { ...values, termsAcceptedAt: new Date(), updatedAt: new Date() } },
  );
  return result.modifiedCount === 1;
}

export type PendingUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: PublicRole | null;
  phone: string | null;
  institution: string | null;
  status: AccountStatus;
  createdAt: Date;
};

/** Students and teachers by status, newest first. Never returns the admin. */
export async function listUsersByStatus(status: AccountStatus, limit = 100): Promise<PendingUser[]> {
  const docs = await users()
    .find({ status, role: { $in: ["student", "teacher"] } })
    .project({ name: 1, email: 1, image: 1, role: 1, phone: 1, institution: 1, status: 1, createdAt: 1 })
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();

  return docs.map((doc) => ({
    id: doc._id.toHexString(),
    name: doc.name,
    email: doc.email,
    image: doc.image ?? null,
    role: doc.role ?? null,
    phone: doc.phone ?? null,
    institution: doc.institution ?? null,
    status: doc.status,
    createdAt: doc.createdAt,
  }));
}

/** Approve or reject a student or teacher. Returns the user if their status changed. */
export async function setUserStatus(userId: string, status: Exclude<AccountStatus, "pending">) {
  const _id = toObjectId(userId);
  if (!_id) return null;
  const now = new Date();
  const updated = await users().findOneAndUpdate(
    { _id, role: { $in: ["student", "teacher"] }, status: { $ne: status } },
    {
      $set: {
        status,
        updatedAt: now,
        approvedAt: status === "approved" ? now : null,
      },
    },
    { returnDocument: "after", projection: { name: 1, email: 1, role: 1, status: 1 } },
  );
  if (!updated) return null;
  return {
    id: updated._id.toHexString(),
    name: updated.name as string,
    email: updated.email as string,
    role: updated.role as PublicRole,
  };
}

/** How many students and teachers have each status. */
/** The id of the newest account that waits for approval. */
export async function newestWaitingUser() {
  const doc = await users().find({ role: { $in: ["student", "teacher"] }, status: "pending" }, { projection: { _id: 1 } }).sort({ _id: -1 }).limit(1).next();
  return doc?._id.toHexString() ?? "";
}

export async function countUsersByStatus(): Promise<Record<AccountStatus, number>> {
  const counts: Record<AccountStatus, number> = { pending: 0, approved: 0, rejected: 0 };
  const rows = await users()
    .aggregate<{ _id: AccountStatus; count: number }>([
      { $match: { role: { $in: ["student", "teacher"] } } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ])
    .toArray();
  for (const row of rows) if (row._id in counts) counts[row._id] = row.count;
  return counts;
}