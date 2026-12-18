import "server-only";
import Stripe from "stripe";

// One Stripe client for the server. The secret key never reaches the browser.
// Test keys start with sk_test_. Use them until the payment flow is checked end to end.

let client: Stripe | null = null;

/** The Stripe client, or null when STRIPE_SECRET_KEY isn't set yet. */
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  client ??= new Stripe(key);
  return client;
}

/** The site's own address, for Stripe's return links. Same value Better Auth uses. */
export function siteUrl() {
  return (process.env.BETTER_AUTH_URL ?? "http://localhost:3000").replace(/\/$/, "");
}
