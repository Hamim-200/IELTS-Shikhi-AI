import "server-only";
import { ObjectId } from "mongodb";
import { cache } from "react";
import { db } from "@/lib/db/mongodb";
import type { Review } from "@/types/review";

// Site settings, notifications, student reviews and support messages.

export const newId = () => new ObjectId().toHexString();

/** Names and emails for a list of user ids. */
export async function getPeople(ids: string[]) {
  const unique = [...new Set(ids)].filter((id) => ObjectId.isValid(id));
  if (!unique.length) return new Map<string, { name: string; email: string; image: string | null }>();
  const docs = await db
    .collection("user")
    .find({ _id: { $in: unique.map((id) => new ObjectId(id)) } }, { projection: { name: 1, email: 1, image: 1 } })
    .toArray();
  return new Map(docs.map((doc) => [doc._id.toHexString(), { name: String(doc.name), email: String(doc.email), image: (doc.image as string | null) ?? null }]));
}

// ---------- Settings ----------

export type Settings = { announcement: string; supportEmail: string; supportPhone: string; openAccess: boolean };
const defaults: Settings = { announcement: "", supportEmail: "", supportPhone: "", openAccess: false };
const settingsCol = () => db.collection<Settings & { _id: string }>("site_settings");

export const getSettings = cache(async (): Promise<Settings> => {
  const doc = await settingsCol().findOne({ _id: "site" });
  return {
    announcement: doc?.announcement ?? defaults.announcement,
    supportEmail: doc?.supportEmail ?? defaults.supportEmail,
    supportPhone: doc?.supportPhone ?? defaults.supportPhone,
    openAccess: doc?.openAccess ?? defaults.openAccess,
  };
});

export async function saveSettings(settings: Settings) {
  await settingsCol().updateOne({ _id: "site" }, { $set: settings }, { upsert: true });
}

// ---------- Notifications ----------

export type NotificationDoc = { _id: string; userId: string; title: string; body: string; href: string; /** Who wrote it, for messages from the admin or a teacher. */ from?: string; createdAt: Date };
const notificationsCol = () => db.collection<NotificationDoc>("notifications");

export async function notify(userIds: string[], message: { title: string; body: string; href: string; from?: string }) {
  const unique = [...new Set(userIds)];
  if (!unique.length) return;
  const createdAt = new Date();
  await notificationsCol().insertMany(unique.map((userId) => ({ _id: newId(), userId, ...message, createdAt })));
}

let notificationIndex: Promise<unknown> | null = null;
/** The bell reads these often, so finding one person's notifications must stay fast. */
function ensureNotificationIndex() {
  notificationIndex ??= notificationsCol()
    .createIndex({ userId: 1, createdAt: -1 })
    .catch((error) => {
      notificationIndex = null;
      console.error("[notifications] couldn't create the index:", error);
    });
  return notificationIndex;
}

export async function listNotifications(userId: string, limit = 12) {
  await ensureNotificationIndex();
  return notificationsCol().find({ userId }).sort({ createdAt: -1 }).limit(limit).toArray();
}

// What each person has read, saved with the account. So it stays read after logging in again, on any device.
const readsCol = () => db.collection<{ _id: string; ids: string[] }>("notification_reads");

export async function readNotificationIds(userId: string) {
  return new Set((await readsCol().findOne({ _id: userId }))?.ids);
}

export async function markNotificationsRead(userId: string, ids: string[]) {
  if (ids.length) await readsCol().updateOne({ _id: userId }, { $addToSet: { ids: { $each: ids } } }, { upsert: true });
}

// ---------- Student reviews ----------

export type ReviewStatus = "pending" | "approved" | "rejected";
/** Reviews without a role are from before teachers could write one, so from students. */
export type ReviewDoc = { _id: string; role?: "student" | "teacher"; name: string; goal: string; rating: number; text: string; status: ReviewStatus; createdAt: Date };
// One review per person: _id is the user's id.
const reviewsCol = () => db.collection<ReviewDoc>("reviews");

export async function saveReview(userId: string, review: Pick<ReviewDoc, "role" | "name" | "goal" | "rating" | "text">) {
  // An edited review waits for approval again.
  await reviewsCol().updateOne({ _id: userId }, { $set: { ...review, status: "pending", createdAt: new Date() } }, { upsert: true });
}
export async function getReview(userId: string) {
  return reviewsCol().findOne({ _id: userId });
}
export async function listReviews() {
  return reviewsCol().find({}).sort({ createdAt: -1 }).limit(200).toArray();
}
export async function setReviewStatus(id: string, status: ReviewStatus) {
  return (await reviewsCol().updateOne({ _id: id }, { $set: { status } })).matchedCount === 1;
}
/** Approved reviews for the homepage. First name and last initial only. */
export async function listPublicReviews(): Promise<Review[]> {
  const docs = await reviewsCol().find({ status: "approved" }).sort({ createdAt: -1 }).limit(20).toArray();
  return docs.map((doc) => {
    const [first, ...rest] = doc.name.trim().split(/\s+/);
    const last = rest.at(-1);
    return { id: doc._id, name: last ? `${first} ${last[0]}.` : first, goal: doc.goal, rating: Math.min(5, Math.max(1, doc.rating)) as Review["rating"], text: doc.text, teacher: doc.role === "teacher" };
  });
}

// When someone doesn't want to be asked for a review.
const promptsCol = () => db.collection<{ _id: string; homeAfter?: Date; never?: boolean }>("review_prompts");
/** "later" hides the card on the dashboard home for a week. "never" also stops the question after lessons. */
export async function hideReviewPrompt(userId: string, until: "later" | "never") {
  await promptsCol().updateOne({ _id: userId }, { $set: until === "never" ? { never: true } : { homeAfter: new Date(Date.now() + 7 * 86_400_000) } }, { upsert: true });
}
/** Whether to ask for a review. Never again once they wrote one. */
export async function shouldAskReview(userId: string, place: "home" | "lesson") {
  const [review, prompt] = await Promise.all([getReview(userId), promptsCol().findOne({ _id: userId })]);
  return !review && !prompt?.never && (place === "lesson" || !prompt?.homeAfter || prompt.homeAfter < new Date());
}

// ---------- Support messages ----------

export type TicketDoc = { _id: string; userId: string; name: string; email: string; role: string; subject: string; message: string; reply: string; open: boolean; createdAt: Date };
const ticketsCol = () => db.collection<TicketDoc>("support_messages");

export async function createTicket(ticket: Omit<TicketDoc, "_id" | "reply" | "open" | "createdAt">) {
  await ticketsCol().insertOne({ _id: newId(), ...ticket, reply: "", open: true, createdAt: new Date() });
}
export async function listTickets(userId?: string) {
  return ticketsCol().find(userId ? { userId } : {}).sort({ createdAt: -1 }).limit(100).toArray();
}
export async function replyTicket(id: string, reply: string) {
  return ticketsCol().findOneAndUpdate({ _id: id }, { $set: { reply, open: false } }, { returnDocument: "after" });
}
