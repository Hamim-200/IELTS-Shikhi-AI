"use server";

import { getSession } from "@/lib/auth/session";
import { createPayment } from "@/lib/db/payments";
import { getStripe, siteUrl } from "@/lib/stripe/stripe";
import { ACCESS_MONTHS, CURRENCY, getPlan, isPlanId, pricingPage } from "@/content/pricing";

export type CheckoutResult =
  | { ok: true; url: string }
  | { ok: false; login: string }
  | { ok: false; message: string };

/**
 * Opens a Stripe Checkout page for one plan and returns its address.
 * The price comes from content/pricing.ts on the server, never from the browser.
 * Paying here does not unlock anything by itself: lib/payments/confirm.ts does that
 * once Stripe confirms the payment.
 */
export async function startCheckout(planId: unknown): Promise<CheckoutResult> {
  if (!isPlanId(planId)) return { ok: false, message: pricingPage.errors.generic };

  const session = await getSession();
  if (!session) return { ok: false, login: `/login?next=${encodeURIComponent("/pricing")}` };

  const user = session.user;
  const errors = pricingPage.errors;
  if (!user.role) return { ok: false, message: errors.noProfile };
  if (user.role !== "student") return { ok: false, message: errors.notStudent };
  if (user.status === "pending") return { ok: false, message: errors.pending };
  if (user.status !== "approved") return { ok: false, message: errors.rejected };

  const stripe = getStripe();
  if (!stripe) return { ok: false, message: errors.unavailable };

  const plan = getPlan(planId);
  const base = siteUrl();

  try {
    const checkout = await stripe.checkout.sessions.create({
      mode: "payment",
      client_reference_id: user.id,
      customer_email: user.email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: CURRENCY,
            // Stripe counts in the smallest unit (poisha), so ৳2,000 is 200000.
            unit_amount: plan.price * 100,
            product_data: {
              name: `${plan.name} (${ACCESS_MONTHS} months)`,
              description: plan.checkoutDescription,
            },
          },
        },
      ],
      metadata: { userId: user.id, planId: plan.id },
      payment_intent_data: { metadata: { userId: user.id, planId: plan.id } },
      success_url: `${base}/pricing/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/pricing?checkout=cancelled`,
    });

    if (!checkout.url) return { ok: false, message: errors.generic };
    // Saved before the student pays, so the webhook can check the amount against it.
    await createPayment({ checkoutId: checkout.id, userId: user.id, planId: plan.id, amount: plan.price });
    return { ok: true, url: checkout.url };
  } catch (error) {
    console.error("Stripe checkout failed:", error);
    return { ok: false, message: errors.generic };
  }
}
