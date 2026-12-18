# Pricing page with Stripe checkout

Paths start from `N:\IELTS_SHIKHI_AI\`. There are 15 new files. Nothing else is replaced. One new package (`stripe`).
All files are in `pricing-page/web/src/...` (same folders as in your project), and in `pricing-page.zip`.

Previews in `pricing-page/preview/`:
`1-pricing-desktop.png`, `2-pricing-full.png`, `3-details-ielts.png`, `4-details-mock.png`, `5-signed-in-active.png`, `7-pending-toast.png`, `8-mobile.png`, `9-mobile-details.png`, `10-payment-success.png`, `11-cancelled.png`.
(The navbar and footer in the previews are simple stand-ins. Your real ones come from `layout.tsx`.)

## What you get

- **`/pricing`**: dark header like the Games page, then 3 cards:
  - **Start Your English Journey**: ৳2,000 / 6 months
  - **IELTS Preparation**: ৳5,000 / 6 months (dark "Most popular" card in the middle)
  - **10 Mock Test Bundle**: ৳600 / 6 months
- Each card has **Check details** and **Checkout**.
- **Check details** opens a panel: everything in the plan, a "Not in the free plan" list, and a **Free vs Premium** table. On large screens it opens under the three cards; on phones right under the card you tapped. The panel has its own Checkout button and the renewal rule.
- Below the cards: **Free plan and all plans side by side** (like your reference), then a dark band with "Find your starting stage" and "See the outline".
- **Checkout** opens Stripe's own payment page. Signed-out visitors go to Log in first and come back to `/pricing`.
- Only **approved students** can pay. Pending students, teachers and the admin see a short message instead.
- A student who already has a plan sees **"Active until 18 June 2027"** on that card, and the button says **Renew**.
- **6 months, renewable:** paying again adds 6 more months. If the plan is still active, the new 6 months start when the current ones end, so nobody loses days by renewing early.
- After paying, the student lands on **`/pricing/success`**: "Payment received … active until …". If the plan isn't on yet, the page checks again every 3 seconds.
- Cancel on Stripe's page brings the student back to `/pricing` with "Payment was cancelled. You were not charged."

## How the payment is kept safe

- The price comes from `content/pricing.ts` **on the server**. The browser only sends the plan name.
- Each checkout is saved with its amount before the student pays.
- A plan is switched on only when **Stripe itself** confirms the payment:
  - by the **webhook** (`/api/stripe/webhook`), after checking Stripe's signature, or
  - by the result page asking Stripe directly with the secret key, if the webhook hasn't arrived yet.
  Nothing the browser sends can unlock a plan.
- The amount and currency Stripe confirms must match the saved checkout. A smaller payment doesn't unlock anything.
- If Stripe sends the same payment twice, it's counted once. If saving fails, the webhook answers with an error and Stripe tries again later.

## Database

Two new MongoDB collections, created automatically:

- `payments`: one document per checkout: `checkoutId` (Stripe's `cs_...`), `userId`, `planId`, `amount`, `status` (`pending`, `paid`, `failed`, `cancelled`), dates, `paymentIntentId`, `email`. Useful for an admin payments page later.
- `planAccess`: one document per student and plan: `startedAt`, `expiresAt`, `checkoutIds` (payments counted).

To protect paid lessons later, use `hasPlanAccess(userId, "ielts")` from `lib/db/payments.ts` on the server.

---

## Step 1: Install Stripe

In PowerShell, inside `web\`:

```
npm install stripe
```

(I tested with `stripe` 23.4.0.)

## Step 2: Add the keys to `web/.env.local`

```
# Stripe (test mode). Dashboard > Developers > API keys
STRIPE_SECRET_KEY=sk_test_PASTE_YOUR_KEY
# From "stripe listen" (Step 4) on your PC, or from the webhook endpoint in the Dashboard once the site is online
STRIPE_WEBHOOK_SECRET=whsec_PASTE_YOUR_SECRET
```

`BETTER_AUTH_URL` (already in your file) is used for Stripe's return links, so keep it correct (`http://localhost:3000` on your PC).

Never put these keys in a file that goes to GitHub.

## Step 3: Copy the files

| File | What it is |
|---|---|
| `web/src/content/pricing.ts` | **All wording and prices.** Plan names, prices, card points, details lists, comparison table, messages. Change a price here and that's what students pay. |
| `web/src/app/pricing/page.tsx` | **Replaces** the "opens soon" page. The Pricing page. |
| `web/src/app/pricing/actions.ts` | Server action: checks the student, opens Stripe Checkout and saves the checkout. |
| `web/src/app/pricing/success/page.tsx` | `/pricing/success`, shown after paying. |
| `web/src/app/api/stripe/webhook/route.ts` | Stripe webhook: checks the signature, then confirms paid, failed or expired checkouts. |
| `web/src/lib/stripe/stripe.ts` | Stripe client (server only). |
| `web/src/lib/payments/confirm.ts` | Checks the amount and switches the plan on. |
| `web/src/lib/db/payments.ts` | Saves payments, adds 6 months, checks access. |
| `web/src/components/pricing/pricing-plans.tsx` | The 3 cards and the opening details panel. |
| `web/src/components/pricing/plan-details.tsx` | The details panel. |
| `web/src/components/pricing/compare-table.tsx` | The "side by side" table. |
| `web/src/components/pricing/compare-cell.tsx` | One table cell: tick, dash or a label like "Limited". |
| `web/src/components/pricing/checkout-button.tsx` | Checkout / Renew button with spinner and error toast. |
| `web/src/components/pricing/plan-themes.ts` | Icon and colours per plan (teal, blue, amber). |
| `web/src/components/pricing/auto-refresh.tsx` | Re-checks the success page while the plan is switched on. |

It uses things you already have: `Reveal`, `getSession`, the MongoDB `db`, `sonner` toasts and `lucide-react`.

## Step 4: Test a payment on your PC

1. Install the Stripe CLI for Windows (stripe.com/docs/stripe-cli), then run `stripe login`.
2. In a second PowerShell window:
   ```
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```
   It prints `whsec_...`. Put that in `STRIPE_WEBHOOK_SECRET`, then restart `npm run dev`.
   (Without this step payments still switch on through the result page, but test the webhook too: it's what catches students who close the browser.)
3. Log in as an **approved student**, open `/pricing`, click **Checkout**.
4. Pay with the test card `4242 4242 4242 4242`, any future date, any CVC.
5. You land on `/pricing/success` with "… is active until …". Back on `/pricing`, the card shows "Active until" and **Renew**.
6. Click **Renew** and pay again: the end date moves 6 months later.

**When the site is online:** Stripe Dashboard > Developers > Webhooks > add endpoint `https://YOUR-DOMAIN/api/stripe/webhook` with the events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed` and `checkout.session.expired`, and use that endpoint's `whsec_...`.

## What I checked

On a copy of the project (Next 16.5, same design tokens; navbar, footer and login replaced by simple stand-ins) with a real MongoDB 8:

- `npx tsc --noEmit` and `npm run build` pass.
- Webhook with signed Stripe test events:
  - wrong signature → refused
  - paid checkout → 6 months on; the same event again → counted once
  - second payment → 12 months in total
  - paid with the wrong amount (৳10 instead of ৳5,000) → **not** switched on
  - not paid yet → nothing; expired → saved as `cancelled`
  - a checkout we never created → ignored
- In a real browser: cards, details panel (desktop and phone), comparison table, "Active until / Renew", the result page, the cancelled notice, the pending-student message, and signed-out Checkout going to `/login?next=/pricing`.
- **Not checked:** a real Stripe checkout page, because I don't have your Stripe keys and my test machine can't reach Stripe. Please do Step 4.

Please also run `npm run lint` on your PC; my copy had no lint setup.

## Things to decide

- **Stripe account country.** Stripe doesn't open accounts for businesses registered in Bangladesh (check stripe.com/global). You need a company in a supported country (for example a US LLC or UK Ltd). Test mode works without that, so you can build and test now.
- **Currency.** Prices are charged in Taka (`bdt`). If your Stripe account settles in another currency, Stripe converts it. To charge in USD instead, change `CURRENCY` and the prices in `content/pricing.ts`.
- **Does IELTS Preparation include the 10 mock tests?** Right now it says "Full-length mock tests" without a number.
- **Free plan contents** in the comparison table (Stage 1 demo, 1 sample mock test, some games…) are my suggestion. Edit `compareGroups` in `content/pricing.ts`.
- **AI feedback** is marked "Coming soon" here, because people are paying for it.
- **Pending students can't pay** until the admin approves them. To let them pay right away, remove the `pending` line in `app/pricing/actions.ts`.
- Update `docs/PROGRESS.md`, the FAQ answer "Is it free?" (it still says prices aren't decided), and the Refund Policy placeholders before going live.
