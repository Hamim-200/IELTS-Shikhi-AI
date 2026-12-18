import "server-only";
import type Stripe from "stripe";
import { completePayment, getPayment, markPaymentClosed } from "@/lib/db/payments";
import { CURRENCY } from "@/content/pricing";

/**
 * Switches the plan on for a paid Stripe Checkout session.
 * The session must come from Stripe itself (the signed webhook, or a server-side retrieve),
 * never from the browser. Safe to run more than once: the payment is counted once.
 * Returns true when the plan is on.
 */
export async function confirmCheckoutSession(session: Stripe.Checkout.Session): Promise<boolean> {
  if (session.payment_status !== "paid") return false; // Not paid yet (slow payment methods pay later).

  const payment = await getPayment(session.id);
  if (!payment) {
    console.error("Payment: Stripe confirmed an unknown checkout", session.id);
    return false;
  }

  // The amount and currency must match what we asked for, so a cheaper payment can't unlock a plan.
  if (session.currency !== CURRENCY || session.amount_total !== payment.amount * 100) {
    console.error("Payment: amount or currency doesn't match", session.id, session.amount_total, session.currency);
    return false;
  }

  await completePayment(payment, {
    paymentIntentId:
      typeof session.payment_intent === "string" ? session.payment_intent : (session.payment_intent?.id ?? null),
    email: session.customer_details?.email ?? null,
  });
  return true;
}

/** A checkout that will never be paid (expired or failed). */
export async function closeCheckoutSession(session: Stripe.Checkout.Session, status: "failed" | "cancelled") {
  await markPaymentClosed(session.id, status);
}
