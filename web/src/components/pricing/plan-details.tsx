"use client";

import Link from "next/link";
import { CalendarClock, Check, X } from "lucide-react";
import { CheckoutButton } from "@/components/pricing/checkout-button";
import { CompareCell } from "@/components/pricing/compare-cell";
import { planThemes } from "@/components/pricing/plan-themes";
import { compareGroups, formatTaka, pricingPage, type Plan } from "@/content/pricing";
import { cn } from "@/lib/utils";

type Props = {
  plan: Plan;
  /** Set when the student already has this plan: "Active until …". */
  activeUntil?: string;
  onClose: () => void;
};

// The panel that opens under "Check details": everything in the plan,
// and what the free plan gets next to it.
export function PlanDetails({ plan, activeUntil, onClose }: Props) {
  const text = pricingPage.details;
  const theme = planThemes[plan.id];

  // Only the rows that matter for this plan.
  const rows = compareGroups.flatMap((group) => group.rows).filter((row) => row.plans[plan.id] !== false);
  // What this plan has that the free plan doesn't (or only in a small way).
  const missing = rows.filter((row) => row.free === false || (typeof row.free === "string" && row.plans[plan.id] === true));

  return (
    <div
      id={`plan-details-${plan.id}`}
      className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-lift"
    >
      <div aria-hidden className={cn("h-1.5 bg-linear-to-r", theme.bar)} />

      <div className="flex items-start justify-between gap-4 px-6 pt-6 sm:px-8 sm:pt-8">
        <div>
          <p className={cn("text-xs font-semibold uppercase tracking-[0.2em]", theme.accentText)}>{plan.name}</p>
          <h3 className="mt-1.5 font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            What you get for {formatTaka(plan.price)}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="grid size-9 shrink-0 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-4 focus-visible:ring-ring/40 focus-visible:outline-none"
        >
          <X aria-hidden className="size-4" />
          <span className="sr-only">{text.close}</span>
        </button>
      </div>

      <div className="grid gap-8 px-6 py-6 sm:px-8 sm:py-8 lg:grid-cols-[1fr_1.15fr] lg:gap-10">
        {/* Left: full list and what free users miss */}
        <div>
          <h4 className="text-sm font-semibold text-foreground">{text.includedTitle}</h4>
          <ul className="mt-4 space-y-3">
            {plan.included.map((item) => (
              <li key={item.text} className="flex gap-3 text-sm leading-relaxed text-foreground/85">
                <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full", theme.check)}>
                  <Check aria-hidden className="size-3" strokeWidth={3} />
                </span>
                <span>
                  {item.text}
                  {item.soon && (
                    <span className="ml-2 inline-block rounded-full bg-highlight/20 px-2 py-0.5 align-middle text-[11px] font-semibold text-warning">
                      {pricingPage.soonLabel}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>

          {missing.length > 0 && (
            <div className="mt-7 rounded-2xl bg-muted/70 p-5">
              <h4 className="text-sm font-semibold text-foreground">{text.missingTitle}</h4>
              <ul className="mt-3 flex flex-wrap gap-2">
                {missing.map((row) => (
                  <li
                    key={row.feature}
                    className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground"
                  >
                    {row.feature}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right: free vs this plan */}
        <div>
          <h4 className="text-sm font-semibold text-foreground">{text.compareTitle(plan.name)}</h4>
          <div className="mt-4 overflow-hidden rounded-2xl border border-border">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/60 text-left text-xs text-muted-foreground">
                  <th scope="col" className="px-4 py-3 font-semibold">
                    {pricingPage.compare.featureColumn}
                  </th>
                  <th scope="col" className="w-24 px-2 py-3 text-center font-semibold">
                    {text.freeColumn}
                  </th>
                  <th scope="col" className={cn("w-28 px-2 py-3 text-center font-semibold", theme.accentText)}>
                    Premium
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.feature} className="border-t border-border">
                    <th scope="row" className="px-4 py-3 text-left font-medium text-foreground/85">
                      {row.feature}
                    </th>
                    <td className="px-2 py-3 text-center">
                      <CompareCell value={row.free} />
                    </td>
                    <td className="bg-primary/[0.03] px-2 py-3 text-center">
                      <CompareCell value={row.plans[plan.id]} strong />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Footer: renewal rule and checkout */}
      <div className="flex flex-col gap-4 border-t border-border bg-muted/40 px-6 py-5 sm:px-8 md:flex-row md:items-center md:justify-between">
        <p className="flex max-w-xl gap-3 text-sm text-muted-foreground">
          <CalendarClock aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
          <span>
            {activeUntil && (
              <span className="font-semibold text-success">{pricingPage.activeLabel(activeUntil)}. </span>
            )}
            {text.renewNote}{" "}
            <Link href={text.refund.href} className="font-medium text-primary underline-offset-4 hover:underline">
              {text.refund.label}
            </Link>
          </span>
        </p>
        <CheckoutButton
          planId={plan.id}
          renew={Boolean(activeUntil)}
          className="shrink-0 bg-linear-to-r from-primary to-royal px-6 text-white shadow-soft hover:shadow-lift focus-visible:ring-ring/50"
        />
      </div>
    </div>
  );
}
