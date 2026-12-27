import "server-only";
import { randomBytes } from "node:crypto";
import { MongoServerError } from "mongodb";
import { db } from "@/lib/db/mongodb";
import { newId } from "@/lib/db/platform";
import type { NewsletterContent } from "@/lib/newsletter/email";

// The newsletter in MongoDB:
// "newsletter_subscribers": everyone who signed up. Who unsubscribed stays in the list, but gets nothing.
// "newsletters": what the admin sent.
// "newsletter_deliveries": one entry for each newsletter and subscriber, so nobody gets it twice and a stopped
// newsletter can go on where it was.

type SubscriberDoc = { _id: string; email: string; /** The secret in the unsubscribe link. */ token: string; active: boolean; subscribedAt: Date; unsubscribedAt?: Date };
/** limit: enough emails for today. email: the email service refused. time: the host allows no longer run. failed: only some addresses are left. */
export type StopReason = "limit" | "email" | "time" | "failed";
type NewsletterDoc = NewsletterContent & {
  _id: string;
  by: string;
  createdAt: Date;
  /** The last time an email went out. */
  activeAt: Date;
  stopped: StopReason | null;
};
type DeliveryState = "waiting" | "sending" | "sent" | "failed" | "skipped";
type DeliveryDoc = { _id: string; newsletterId: string; subscriberId: string; state: DeliveryState; at: Date };

const subscribers = () => db.collection<SubscriberDoc>("newsletter_subscribers");
const newsletters = () => db.collection<NewsletterDoc>("newsletters");
const deliveries = () => db.collection<DeliveryDoc>("newsletter_deliveries");

let indexes: Promise<unknown> | null = null;
function ensureIndexes() {
  indexes ??= Promise.all([
    subscribers().createIndex({ email: 1 }, { unique: true }),
    subscribers().createIndex({ token: 1 }, { unique: true }),
    deliveries().createIndex({ newsletterId: 1, state: 1 }),
    deliveries().createIndex({ state: 1, at: 1 }),
  ]).catch((error) => {
    indexes = null;
    throw error;
  });
  return indexes;
}

// ---------- Subscribers ----------

/** Saves the email. Returns the subscriber when they are new or came back, and null when they were subscribed already. */
export async function subscribe(email: string) {
  await ensureIndexes();
  try {
    // Finds only someone who isn't active. For an active one the new entry hits the unique email, see below.
    return await subscribers().findOneAndUpdate(
      { email, active: false },
      { $set: { active: true, subscribedAt: new Date() }, $unset: { unsubscribedAt: "" }, $setOnInsert: { _id: newId(), token: randomBytes(24).toString("hex") } },
      { upsert: true, returnDocument: "after" },
    );
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) return null;
    throw error;
  }
}

const isToken = (token: string) => /^[a-f0-9]{48}$/.test(token);

export async function subscriberByToken(token: string) {
  return isToken(token) ? subscribers().findOne({ token }) : null;
}

export async function unsubscribe(token: string) {
  if (isToken(token)) await subscribers().updateOne({ token, active: true }, { $set: { active: false, unsubscribedAt: new Date() } });
}

export async function subscriberCounts() {
  const week = new Date(Date.now() - 7 * 86_400_000);
  const [active, fresh, left] = await Promise.all([
    subscribers().countDocuments({ active: true }),
    subscribers().countDocuments({ active: true, subscribedAt: { $gte: week } }),
    subscribers().countDocuments({ active: false }),
  ]);
  return { active, fresh, left };
}

export const SUBSCRIBERS_PER_PAGE = 50;

/** Newest first. search: a part of the email. */
export async function listSubscribers(search: string, page: number) {
  const filter = search ? { email: { $regex: search.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&") } } : {};
  const [list, total] = await Promise.all([
    subscribers().find(filter, { projection: { token: 0 } }).sort({ subscribedAt: -1, _id: 1 }).skip((page - 1) * SUBSCRIBERS_PER_PAGE).limit(SUBSCRIBERS_PER_PAGE).toArray(),
    subscribers().countDocuments(filter),
  ]);
  return { list, total };
}

export async function removeSubscriber(id: string) {
  return (await subscribers().deleteOne({ _id: id })).deletedCount === 1;
}

// ---------- Newsletters ----------

/** Saves the newsletter and one waiting entry for each subscriber. id comes from the form, so a double click can't send twice. */
export async function createNewsletter(id: string, content: NewsletterContent, by: string): Promise<number | "exists"> {
  await ensureIndexes();
  const people = await subscribers().find({ active: true }, { projection: { _id: 1 } }).toArray();
  if (!people.length) return 0;
  const now = new Date();
  try {
    await newsletters().insertOne({ _id: id, ...content, by, createdAt: now, activeAt: now, stopped: null });
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) return "exists";
    throw error;
  }
  await deliveries().insertMany(people.map((person) => ({ _id: `${id}:${person._id}`, newsletterId: id, subscriberId: person._id, state: "waiting", at: now })));
  return people.length;
}

export const countNewsletters = () => newsletters().countDocuments();
export const getNewsletter = (id: string) => newsletters().findOne({ _id: id });

/** No email for this long: the sending has stopped, for example because the server was restarted. */
const QUIET_MS = 90_000;

export type SentNewsletter = Omit<NewsletterDoc, "_id"> & { id: string; total: number; sent: number; failed: number; left: number; sending: boolean };

export async function listNewsletters(limit = 50): Promise<SentNewsletter[]> {
  const docs = await newsletters().find().sort({ createdAt: -1 }).limit(limit).toArray();
  const rows = await deliveries()
    .aggregate<{ _id: { id: string; state: DeliveryState }; count: number }>([
      { $match: { newsletterId: { $in: docs.map((doc) => doc._id) } } },
      { $group: { _id: { id: "$newsletterId", state: "$state" }, count: { $sum: 1 } } },
    ])
    .toArray();
  return docs.map(({ _id, ...doc }) => {
    const of = (...states: DeliveryState[]) => rows.filter((row) => row._id.id === _id && states.includes(row._id.state)).reduce((sum, row) => sum + row.count, 0);
    const left = of("waiting", "sending");
    return { id: _id, ...doc, total: of("waiting", "sending", "sent", "failed"), sent: of("sent"), failed: of("failed"), left, sending: left > 0 && !doc.stopped && Date.now() - doc.activeAt.getTime() < QUIET_MS };
  });
}

/** Gets a stopped newsletter ready to go on. False while it is still being sent. */
export async function restartNewsletter(id: string) {
  const now = new Date();
  // Only one request can restart it.
  const { modifiedCount } = await newsletters().updateOne(
    { _id: id, $or: [{ stopped: { $ne: null } }, { activeAt: { $lt: new Date(now.getTime() - QUIET_MS) } }] },
    { $set: { stopped: null, activeAt: now } },
  );
  if (!modifiedCount) return false;
  // "sending" is left over when the server stopped in the middle of an email.
  await deliveries().updateMany({ newsletterId: id, state: { $in: ["failed", "sending"] } }, { $set: { state: "waiting" } });
  return true;
}

/** The next person to send to. Two workers never get the same one. */
export async function takeDelivery(newsletterId: string) {
  const now = new Date();
  const [delivery] = await Promise.all([
    deliveries().findOneAndUpdate({ newsletterId, state: "waiting" }, { $set: { state: "sending", at: now } }, { returnDocument: "after" }),
    newsletters().updateOne({ _id: newsletterId }, { $set: { activeAt: now } }),
  ]);
  if (!delivery) return null;
  // Someone may have unsubscribed after the newsletter was started.
  return { id: delivery._id, person: await subscribers().findOne({ _id: delivery.subscriberId, active: true }) };
}

export async function setDelivery(id: string, state: DeliveryState) {
  await deliveries().updateOne({ _id: id }, { $set: { state, at: new Date() } });
}

/** Without a reason to stop, everyone was tried. */
export async function endNewsletter(id: string, stopped: StopReason | null) {
  const failed = !stopped && (await deliveries().countDocuments({ newsletterId: id, state: "failed" }));
  await newsletters().updateOne({ _id: id }, { $set: { stopped: stopped ?? (failed ? "failed" : null) } });
}

/** Newsletter emails of the last 24 hours. */
export const sentToday = () => deliveries().countDocuments({ state: "sent", at: { $gte: new Date(Date.now() - 86_400_000) } });
