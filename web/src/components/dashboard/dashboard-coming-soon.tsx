import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import type { DashboardNavItem } from "@/config/dashboard-nav";

// Shown for dashboard pages that aren't built yet.
export function DashboardComingSoon({ item }: { item: DashboardNavItem }) {
  const Icon = item.icon;
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-border bg-card px-6 py-14 text-center shadow-card sm:px-10">
      <div className="relative">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-secondary text-primary">
          <Icon aria-hidden="true" className="size-8" />
        </span>
        <span className="absolute -right-2 -top-2 flex size-7 items-center justify-center rounded-full bg-highlight text-highlight-foreground shadow-card">
          <Sparkles aria-hidden="true" className="size-3.5" />
        </span>
      </div>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-primary">Coming soon</p>
      <h1 className="mt-2 font-heading text-2xl font-bold text-foreground">{item.label} opens soon</h1>
      <p className="mt-3 max-w-md leading-relaxed text-muted-foreground">{item.description}</p>
      <p className="mt-2 text-sm text-muted-foreground">We&apos;re building this part of the dashboard now.</p>
      <Link
        href="/dashboard"
        className="mt-8 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground outline-none transition-[filter] hover:brightness-110 focus-visible:ring-4 focus-visible:ring-ring/40"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to dashboard
      </Link>
    </div>
  );
}
