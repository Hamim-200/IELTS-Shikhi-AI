"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronDown, Sparkles } from "lucide-react";
import { CheckoutButton } from "@/components/pricing/checkout-button";
import { PlanDetails } from "@/components/pricing/plan-details";
import { planThemes } from "@/components/pricing/plan-themes";
import { formatTaka, plans, pricingPage, type Plan, type PlanId } from "@/content/pricing";
import { cn } from "@/lib/utils";

type Props = {
  /** Plans the signed-in student already has, with the end date already written out. */
  activeUntil: Partial<Record<PlanId, string>>;
};

// The three plan cards. "Check details" opens the details panel:
// under the clicked card on phones, under all three cards on large screens.
export function PricingPlans({ activeUntil }: Props) {
  const [openId, setOpenId] = useState<PlanId | null>(null);
  const reduceMotion = useReducedMotion();
  const desktopPanel = useRef<HTMLDivElement>(null);
  const mobilePanels = useRef<Partial<Record<PlanId, HTMLDivElement | null>>>({});

  const openPlan = openId ? plans.find((plan) => plan.id === openId) : undefined;

  // Bring the panel into view once it starts opening.
  useEffect(() => {
    if (!openId) return;
    const timer = window.setTimeout(() => {
      const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
      const target = isDesktop ? desktopPanel.current : mobilePanels.current[openId];
      target?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: isDesktop ? "nearest" : "start" });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [openId, reduceMotion]);

  const toggle = (id: PlanId) => setOpenId((current) => (current === id ? null : id));

  const panelMotion = {
    initial: { height: 0, opacity: 0 },
    animate: { height: "auto", opacity: 1 },
    exit: { height: 0, opacity: 0 },
    transition: { duration: reduceMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] as const },
  };

  return (
    <div>
      <ul className="grid items-stretch gap-6 lg:grid-cols-3">
        {plans.map((plan, index) => (
          <li key={plan.id} className="flex flex-col">
            <motion.div
              className="flex h-full flex-col"
              initial={{ opacity: 0, y: reduceMotion ? 0 : 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.6, delay: 0.1 + index * 0.1, ease: "easeOut" }}
            >
              <PlanCard
                plan={plan}
                activeUntil={activeUntil[plan.id]}
                open={openId === plan.id}
                onToggle={() => toggle(plan.id)}
              />
            </motion.div>

            {/* Phones and tablets: details right under this card */}
            <div ref={(node) => void (mobilePanels.current[plan.id] = node)} className="scroll-mt-24 lg:hidden">
              <AnimatePresence initial={false}>
                {openId === plan.id && (
                  <motion.div key={plan.id} {...panelMotion} className="overflow-hidden">
                    <div className="pt-4">
                      <PlanDetails plan={plan} activeUntil={activeUntil[plan.id]} onClose={() => setOpenId(null)} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </li>
        ))}
      </ul>

      {/* Large screens: one panel under all three cards */}
      <div ref={desktopPanel} className="hidden scroll-mb-8 lg:block">
        <AnimatePresence initial={false} mode="wait">
          {openPlan && (
            <motion.div key={openPlan.id} {...panelMotion} className="overflow-hidden">
              <div className="pt-8">
                <PlanDetails plan={openPlan} activeUntil={activeUntil[openPlan.id]} onClose={() => setOpenId(null)} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

type CardProps = {
  plan: Plan;
  activeUntil?: string;
  open: boolean;
  onToggle: () => void;
};

function PlanCard({ plan, activeUntil, open, onToggle }: CardProps) {
  const theme = planThemes[plan.id];
  const Icon = theme.icon;
  const dark = Boolean(plan.featured);

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-3xl p-7 transition-all duration-300 sm:p-8",
        dark
          ? "bg-navy text-white shadow-lift ring-1 ring-white/10 lg:-mt-4 lg:pb-12"
          : "border border-border bg-card text-foreground shadow-card hover:-translate-y-1 hover:shadow-lift",
        open && (dark ? "ring-2 ring-sky-300/70" : "ring-2 ring-primary/60"),
      )}
    >
      {dark && (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 -right-16 size-64 rounded-full bg-primary/40 blur-3xl transition-transform duration-700 group-hover:scale-110" />
          <div className="absolute -bottom-28 -left-20 size-64 rounded-full bg-sky-400/15 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] bg-size-[22px_22px] mask-[linear-gradient(to_bottom,black,transparent_70%)]" />
        </div>
      )}

      <div className="relative flex items-start justify-between gap-3">
        <span className={cn("grid size-12 place-items-center rounded-2xl ring-1", theme.iconBox)}>
          <Icon aria-hidden className="size-6" />
        </span>
        <div className="flex flex-col items-end gap-2">
          {dark && (
            <span className="inline-flex items-center gap-1 rounded-full bg-highlight px-3 py-1 text-xs font-bold text-highlight-foreground">
              <Sparkles aria-hidden className="size-3.5" />
              {pricingPage.popularLabel}
            </span>
          )}
          {activeUntil && (
            <span
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold",
                dark ? "bg-emerald-400/15 text-emerald-300" : "bg-success/10 text-success",
              )}
            >
              {pricingPage.activeLabel(activeUntil)}
            </span>
          )}
        </div>
      </div>

      <h2 className="relative mt-6 font-heading text-xl font-extrabold tracking-tight sm:text-2xl">{plan.name}</h2>
      <p className={cn("relative mt-1.5 text-sm", dark ? "text-white/65" : "text-muted-foreground")}>{plan.tagline}</p>

      <p className="relative mt-6 flex items-baseline gap-2">
        <span className="font-heading text-5xl font-extrabold tracking-tight">{formatTaka(plan.price)}</span>
        <span className={cn("text-sm font-medium", dark ? "text-white/60" : "text-muted-foreground")}>
          {pricingPage.perPeriod}
        </span>
      </p>

      <div className="relative mt-6 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`plan-details-${plan.id}`}
          className={cn(
            "inline-flex h-11 items-center justify-center gap-1 rounded-xl border px-2.5 text-sm whitespace-nowrap font-semibold outline-none transition-colors duration-200 focus-visible:ring-4",
            dark
              ? "border-white/20 bg-white/5 text-white hover:bg-white/10 focus-visible:ring-white/30"
              : "border-border bg-card text-foreground hover:bg-muted focus-visible:ring-ring/40",
          )}
        >
          {open ? pricingPage.hideDetailsButton : pricingPage.detailsButton}
          <ChevronDown
            aria-hidden
            className={cn("size-4 transition-transform duration-300", open && "rotate-180")}
          />
        </button>
        <CheckoutButton
          planId={plan.id}
          renew={Boolean(activeUntil)}
          className={
            dark
              ? "bg-white text-navy hover:bg-white/90 focus-visible:ring-white/40"
              : "bg-linear-to-r from-primary to-royal text-white shadow-soft hover:shadow-lift focus-visible:ring-ring/50"
          }
        />
      </div>

      <div className={cn("relative my-7 h-px", dark ? "bg-white/10" : "bg-border")} />

      <ul className="relative space-y-3.5">
        {plan.highlights.map((point) => (
          <li key={point} className="flex items-start gap-3 text-sm">
            <span
              className={cn(
                "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
                dark ? "bg-sky-300/15 text-sky-300" : theme.check,
              )}
            >
              <Check aria-hidden className="size-3" strokeWidth={3} />
            </span>
            <span className={dark ? "text-white/85" : "text-foreground/85"}>{point}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
