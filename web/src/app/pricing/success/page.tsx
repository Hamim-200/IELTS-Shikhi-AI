import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import { AutoRefresh } from "@/components/pricing/auto-refresh";
import { getSession } from "@/lib/auth/session";
import { getPaymentResult } from "@/lib/db/payments";
import { confirmCheckoutSession } from "@/lib/payments/confirm";
import { getStripe } from "@/lib/stripe/stripe";
import { formatAccessDate, getPlan, successPage } from "@/content/pricing";

export const metadata: Metadata = {
  title: "Payment",
  robots: { index: false, follow: false },
};

type View =
  | { kind: "active"; planName: string; until: string }
  | { kind: "waiting"; planName: string }
  | { kind: "unpaid" }
  | { kind: "missing" };

// Stripe sends the student here after paying. Normally the webhook has already switched
// the plan on. If it hasn't yet, we ask Stripe directly (server to server, with the secret key),
// so the student isn't left waiting. Nothing the browser sends can unlock a plan.
async function loadView(sessionId: string | undefined, userId: string): Promise<View> {
  if (!sessionId) return { kind: "missing" };
  try {
    // Only the person who paid can see this payment.
    let result = await getPaymentResult(userId, sessionId);
    if (!result) return { kind: "missing" };

    const stripe = getStripe();
    if (!result.expiresAt && result.status === "pending" && stripe) {
      const checkout = await stripe.checkout.sessions.retrieve(sessionId);
      if (await confirmCheckoutSession(checkout)) result = await getPaymentResult(userId, sessionId);
      else if (checkout.status === "expired") return { kind: "unpaid" };
    }
    if (!result) return { kind: "missing" };

    const planName = getPlan(result.planId).name;
    if (result.expiresAt) return { kind: "active", planName, until: formatAccessDate(result.expiresAt) };
    if (result.status === "failed" || result.status === "cancelled") return { kind: "unpaid" };
    return { kind: "waiting", planName };
  } catch (error) {
    console.error("Payment page: couldn't load the payment", error);
    return { kind: "missing" };
  }
}

type SearchParams = Promise<{ session_id?: string }>;

// The result depends on the address and the login, so it loads inside <Suspense>.
export default function PaymentSuccessPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<main id="main-content" className="flex min-h-[70vh] flex-1 bg-navy" />}>
      <PaymentResult searchParams={searchParams} />
    </Suspense>
  );
}

async function PaymentResult({ searchParams }: { searchParams: SearchParams }) {
  const [{ session_id }, session] = await Promise.all([searchParams, getSession()]);
  // Not logged in: show "not found" with a link back to Pricing, instead of redirecting.
  const view: View = session ? await loadView(session_id, session.user.id) : { kind: "missing" };
  const text = successPage;

  const icon =
    view.kind === "active" ? (
      <CircleCheck aria-hidden className="size-8 text-emerald-300" />
    ) : view.kind === "waiting" ? (
      <LoaderCircle aria-hidden className="size-8 animate-spin text-sky-300" />
    ) : (
      <CircleAlert aria-hidden className="size-8 text-amber-300" />
    );

  const title = view.kind === "active" || view.kind === "waiting" ? text.paidTitle : view.kind === "unpaid" ? text.unpaidTitle : text.notFoundTitle;
  const body =
    view.kind === "active"
      ? text.activeText(view.planName, view.until)
      : view.kind === "waiting"
        ? text.pendingText
        : view.kind === "unpaid"
          ? text.unpaidText
          : text.notFoundText;

  return (
    <main id="main-content" className="relative flex flex-1 items-center overflow-hidden bg-navy px-4 pt-28 pb-20 text-white">
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-primary/25 blur-3xl" />
      {view.kind === "waiting" && <AutoRefresh />}
      <div className="glass relative mx-auto w-full max-w-md p-8 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-white/10">{icon}</span>
        <h1 className="mt-5 font-heading text-2xl font-extrabold tracking-tight">{title}</h1>
        <p role="status" className="mt-3 text-sm leading-relaxed text-white/75">{body}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {view.kind === "active" || view.kind === "waiting" ? (
            <Link href={text.dashboard.href} className="inline-flex h-11 items-center rounded-xl bg-white px-5 text-sm font-semibold text-navy hover:bg-white/90">
              {text.dashboard.label}
            </Link>
          ) : null}
          <Link href={text.pricing.href} className="inline-flex h-11 items-center rounded-xl border border-white/20 px-5 text-sm font-semibold hover:bg-white/10">
            {text.pricing.label}
          </Link>
        </div>
      </div>
    </main>
  );
}
