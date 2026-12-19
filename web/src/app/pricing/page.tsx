import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Info } from "lucide-react";
import { CompareTable } from "@/components/pricing/compare-table";
import { PricingPlans } from "@/components/pricing/pricing-plans";
import { Reveal } from "@/components/shared/reveal";
import { getSession } from "@/lib/auth/session";
import { getActiveAccess } from "@/lib/db/payments";
import { formatAccessDate, pricingPage, type PlanId } from "@/content/pricing";

export const metadata: Metadata = {
  title: "Pricing",
  description: pricingPage.description,
};

/** End dates of the plans the signed-in student already has. Empty for everyone else. */
async function loadActiveUntil(): Promise<Partial<Record<PlanId, string>>> {
  const session = await getSession();
  if (!session || session.user.role !== "student") return {};
  try {
    const access = await getActiveAccess(session.user.id);
    return Object.fromEntries(
      Object.entries(access).map(([planId, date]) => [planId, formatAccessDate(date)]),
    );
  } catch (error) {
    // The page still works without the "Active until" labels.
    console.error("Pricing: couldn't load plan access", error);
    return {};
  }
}

type SearchParams = Promise<{ checkout?: string }>;

/** The plan cards. They read the address and the login, so they load inside <Suspense>. */
async function PlansWithAccess({ searchParams }: { searchParams: SearchParams }) {
  const [{ checkout }, activeUntil] = await Promise.all([searchParams, loadActiveUntil()]);
  return (
    <>
      {(checkout === "cancelled" || checkout === "failed") && (
        <p role="status" className="mx-auto mb-6 flex max-w-xl items-center justify-center gap-2 rounded-xl border border-highlight/40 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
          <Info aria-hidden className="size-4 shrink-0" />
          {checkout === "failed" ? pricingPage.failedNotice : pricingPage.cancelledNotice}
        </p>
      )}
      <PricingPlans activeUntil={activeUntil} />
    </>
  );
}

// The navbar and footer come from app/layout.tsx.
// The page itself is built ahead of time. Only the plan cards wait for the login check,
// and until then they show without the "Active until" labels.
export default function PricingPage({ searchParams }: { searchParams: SearchParams }) {
  const cta = pricingPage.cta;

  return (
    <main id="main-content" className="flex-1 bg-background">
      {/* Dark header, so the white navbar text stays readable at the top */}
      <header className="relative overflow-hidden bg-navy pt-28 pb-40 text-white sm:pt-32 sm:pb-44">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-primary/25 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] bg-size-[24px_24px] mask-[linear-gradient(to_bottom,black,transparent_80%)]" />
        </div>
        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-soft-blue">{pricingPage.eyebrow}</p>
          <h1 className="mt-3 bg-linear-to-r from-indigo-300 via-sky-300 to-teal-300 bg-clip-text pb-1 font-heading text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl">
            {pricingPage.title}
          </h1>
          <p className="mt-4 font-accent text-xl font-medium tracking-wide text-white/75 md:text-2xl">
            {pricingPage.description}
          </p>
          <ul className="mt-7 flex flex-wrap justify-center gap-2">
            {pricingPage.facts.map((fact) => (
              <li key={fact} className="rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-white/80 backdrop-blur-sm">
                {fact}
              </li>
            ))}
          </ul>
        </div>
      </header>

      {/* Cards overlap the dark header */}
      <section aria-label="Plans" className="relative -mt-28 pb-16 sm:pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Suspense fallback={<PricingPlans activeUntil={{}} />}>
            <PlansWithAccess searchParams={searchParams} />
          </Suspense>
          <p className="mx-auto mt-10 max-w-2xl text-center text-sm text-muted-foreground">{pricingPage.note}</p>
        </div>
      </section>

      <section aria-labelledby="compare-title" className="pb-16 sm:pb-20 lg:pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <div className="mb-8 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">{pricingPage.compare.eyebrow}</p>
              <h2 id="compare-title" className="mt-2 bg-linear-to-r from-primary via-indigo-500 to-violet-500 bg-clip-text pb-1 font-heading text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl">
                {pricingPage.compare.title}
              </h2>
            </div>
            <CompareTable />
          </Reveal>

          {/* Closing band */}
          <Reveal className="mt-14">
            <div className="relative overflow-hidden rounded-3xl bg-navy px-7 py-9 text-white shadow-lift sm:px-10">
              <div aria-hidden className="pointer-events-none absolute -top-20 right-10 size-72 rounded-full bg-primary/35 blur-3xl" />
              <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">{cta.title}</h2>
                  <p className="mt-2 font-accent text-lg tracking-wide text-white/70 sm:text-xl">{cta.text}</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link href={cta.primary.href} className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-navy transition-colors hover:bg-white/90 focus-visible:ring-4 focus-visible:ring-white/40 focus-visible:outline-none">
                    {cta.primary.label}
                    <ArrowRight aria-hidden className="size-4" />
                  </Link>
                  <Link href={cta.secondary.href} className="inline-flex h-11 items-center rounded-xl border border-white/20 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:ring-4 focus-visible:ring-white/30 focus-visible:outline-none">
                    {cta.secondary.label}
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
