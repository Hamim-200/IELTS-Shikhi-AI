import "server-only";
import { MongoServerError } from "mongodb";
import { db } from "@/lib/db/mongodb";
import { ACCESS_MONTHS, isPlanId, type PlanId } from "@/content/pricing";

// Payments and plan access.
//
// "payments": one document per checkout attempt:
//   { checkoutId, userId, planId, amount, status: "pending" | "paid" | "failed" | "cancelled", createdAt, paidAt, paymentIntentId, email }
// "planAccess": one document per student and plan:
//   { userId, planId, startedAt, expiresAt, checkoutIds: [...], updatedAt }
//
// checkoutId is the Stripe Checkout session id (cs_...).
// A plan is switched on only after Stripe confirms the payment on the server (lib/payments/confirm.ts).

const payments = () => db.collection("payments");
const planAccess = () => db.collection("planAccess");

let indexesReady: Promise<unknown> | null = null;
function ensureIndexes() {
  indexesReady ??= Promise.all([
    payments().createIndex({ checkoutId: 1 }, { unique: true }),
    payments().createIndex({ userId: 1, createdAt: -1 }),
    planAccess().createIndex({ userId: 1, planId: 1 }, { unique: true }),
  ]).catch((error) => {
    indexesReady = null;
    throw error;
  });
  return indexesReady;
}

export type PaymentStatus = "pending" | "paid" | "failed" | "cancelled";

export type PaymentDoc = {
  checkoutId: string;
  userId: string;
  planId: PlanId;
  /** Whole Taka */
  amount: number;
  status: PaymentStatus;
};

/** Saves a new checkout before the student is sent to Stripe. */
export async function createPayment(payment: Omit<PaymentDoc, "status">) {
  await ensureIndexes();
  await payments().insertOne({ ...payment, status: "pending", createdAt: new Date() });
}

export async function getPayment(checkoutId: string): Promise<PaymentDoc | null> {
  const doc = await payments().findOne({ checkoutId });
  if (!doc || !isPlanId(doc.planId)) return null;
  return { checkoutId: doc.checkoutId, userId: doc.userId, planId: doc.planId, amount: doc.amount, status: doc.status };
}

/** Marks a payment that never finished. A paid payment is never changed back. */
export async function markPaymentClosed(checkoutId: string, status: "failed" | "cancelled") {
  await payments().updateOne({ checkoutId, status: "pending" }, { $set: { status, closedAt: new Date() } });
}

/**
 * Marks the payment as paid and adds 6 months of access.
 * Safe to call more than once for the same payment (the webhook and the result page can both call it):
 * the extra calls change nothing.
 * If the plan is still active, the new 6 months start when the current access ends.
 */
export async function completePayment(payment: PaymentDoc, details: { paymentIntentId: string | null; email: string | null }) {
  await ensureIndexes();
  const now = new Date();

  await payments().updateOne(
    { checkoutId: payment.checkoutId, status: { $ne: "paid" } },
    { $set: { status: "paid", paidAt: now, ...details } },
  );

  // 1. Make sure the student has one access document for this plan.
  try {
    await planAccess().updateOne(
      { userId: payment.userId, planId: payment.planId },
      { $setOnInsert: { userId: payment.userId, planId: payment.planId, checkoutIds: [], createdAt: now } },
      { upsert: true },
    );
  } catch (error) {
    // Two calls at the same moment: the other one created it. Fine.
    if (!(error instanceof MongoServerError && error.code === 11000)) throw error;
  }

  // 2. Add 6 months, unless this payment was already counted.
  await planAccess().updateOne(
    { userId: payment.userId, planId: payment.planId, checkoutIds: { $ne: payment.checkoutId } },
    [
      {
        $set: {
          startedAt: { $ifNull: ["$startedAt", now] },
          expiresAt: {
            $dateAdd: {
              startDate: { $max: [now, { $ifNull: ["$expiresAt", now] }] },
              unit: "month",
              amount: ACCESS_MONTHS,
              timezone: "Asia/Dhaka",
            },
          },
          checkoutIds: { $concatArrays: [{ $ifNull: ["$checkoutIds", []] }, [payment.checkoutId]] },
          updatedAt: now,
        },
      },
    ],
  );
}

export type ActiveAccess = Partial<Record<PlanId, Date>>;

/** The plans a student can use right now, with the date each one ends. */
export async function getActiveAccess(userId: string): Promise<ActiveAccess> {
  const docs = await planAccess()
    .find({ userId, expiresAt: { $gt: new Date() } })
    .project<{ planId: string; expiresAt: Date }>({ planId: 1, expiresAt: 1 })
    .toArray();

  const access: ActiveAccess = {};
  for (const doc of docs) if (isPlanId(doc.planId)) access[doc.planId] = doc.expiresAt;
  return access;
}

/** True if the student can use this plan right now. Use it to protect paid lessons and tests on the server. */
export async function hasPlanAccess(userId: string, planId: PlanId) {
  const doc = await planAccess().findOne(
    { userId, planId, expiresAt: { $gt: new Date() } },
    { projection: { _id: 1 } },
  );
  return doc !== null;
}

/** For the result page: the payment's status and, once counted, when the access ends. */
export async function getPaymentResult(userId: string, checkoutId: string) {
  const payment = await payments().findOne({ checkoutId, userId });
  if (!payment || !isPlanId(payment.planId)) return null;
  const access = await planAccess().findOne(
    { userId, checkoutIds: checkoutId },
    { projection: { expiresAt: 1 } },
  );
  return {
    planId: payment.planId,
    status: payment.status as PaymentStatus,
    expiresAt: (access?.expiresAt as Date | undefined) ?? null,
  };
}

// ---------- For the admin's Subscriptions page ----------

/** Opens a plan without an online payment, for example after a bank or cash payment. Time left is kept. */
export async function grantPlan(userId: string, planId: PlanId, months: number) {
  await ensureIndexes();
  const now = new Date();
  const current = await planAccess().findOne({ userId, planId });
  const from = current?.expiresAt instanceof Date && current.expiresAt > now ? current.expiresAt : now;
  const expiresAt = new Date(from);
  const day = expiresAt.getUTCDate();
  expiresAt.setUTCMonth(expiresAt.getUTCMonth() + months);
  if (expiresAt.getUTCDate() !== day) expiresAt.setUTCDate(0); // 31 August + 6 months = 28 February
  await planAccess().updateOne(
    { userId, planId },
    { $set: { expiresAt, startedAt: current?.startedAt ?? now, updatedAt: now }, $setOnInsert: { checkoutIds: [], createdAt: now } },
    { upsert: true },
  );
}

export async function removePlan(userId: string, planId: PlanId) {
  const now = new Date();
  const result = await planAccess().updateOne({ userId, planId, expiresAt: { $gt: now } }, { $set: { expiresAt: now, updatedAt: now } });
  return result.matchedCount === 1;
}

export type PaymentRow = { id: string; userId: string; planId: PlanId; amount: number; status: PaymentStatus; createdAt: Date };
export async function listPayments(limit = 200): Promise<PaymentRow[]> {
  const docs = await payments().find({}).sort({ createdAt: -1 }).limit(limit).toArray();
  return docs.filter((doc) => isPlanId(doc.planId)).map((doc) => ({ id: doc.checkoutId, userId: doc.userId, planId: doc.planId, amount: doc.amount, status: doc.status, createdAt: doc.createdAt }));
}

export async function listActivePlans(): Promise<{ userId: string; planId: PlanId; expiresAt: Date }[]> {
  const docs = await planAccess().find({ expiresAt: { $gt: new Date() } }).sort({ expiresAt: 1 }).limit(1000).toArray();
  return docs.filter((doc) => isPlanId(doc.planId)).map((doc) => ({ userId: doc.userId, planId: doc.planId, expiresAt: doc.expiresAt }));
}
