import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe/stripe";
import { readBody, TOO_BIG } from "@/lib/security/request";
import { closeCheckoutSession, confirmCheckoutSession } from "@/lib/payments/confirm";

// Stripe calls this address after a payment, even if the student closed the browser.
// The signature check proves the message really comes from Stripe.
export async function POST(request: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) {
    return new Response("Stripe is not set up", { status: 500 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) return new Response("Missing signature", { status: 400 });

  // The raw text is needed: the signature is checked against the exact bytes Stripe sent.
  const bytes = await readBody(request, 1_000_000);
  if (bytes === TOO_BIG) return new Response("Too big", { status: 413 });
  const body = Buffer.from(bytes);

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, secret);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  try {
    switch (event.type) {
      // Card payments: paid straight away. Slower methods: paid a little later.
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded":
        await confirmCheckoutSession(event.data.object);
        break;
      case "checkout.session.async_payment_failed":
        await closeCheckoutSession(event.data.object, "failed");
        break;
      case "checkout.session.expired":
        await closeCheckoutSession(event.data.object, "cancelled");
        break;
    }
  } catch (error) {
    console.error("Stripe webhook: couldn't save", event.id, error);
    // 500 makes Stripe try again later. Saving twice is safe.
    return new Response("Could not save payment", { status: 500 });
  }

  return Response.json({ received: true });
}
