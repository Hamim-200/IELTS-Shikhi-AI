import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Lock } from "lucide-react";
import { DashboardComingSoon } from "@/components/dashboard/dashboard-coming-soon";
import { dashboardPagesFor } from "@/config/dashboard-nav";
import { requireUser } from "@/lib/auth/session";
import type { Role } from "@/lib/auth/roles";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

// Pages open to pending users too.
const ALWAYS_OPEN = new Set(["help", "notifications"]);

// Every sidebar page that isn't built yet lands here and shows "coming soon".
// A page that belongs to another role (for example a student opening /dashboard/approvals) gives 404.
export default async function DashboardSectionPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const [{ slug }, user] = await Promise.all([params, requireUser("/dashboard")]);
  const role = user.role as Role;
  const item = slug.length === 1 ? dashboardPagesFor(role).find((page) => page.slug === slug[0]) : undefined;
  if (!item) notFound();

  const locked = role !== "admin" && user.status !== "approved" && !ALWAYS_OPEN.has(item.slug);
  if (locked) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-border bg-card px-6 py-14 text-center shadow-card">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-highlight/15 text-warning dark:text-highlight">
          <Lock aria-hidden="true" className="size-7" />
        </span>
        <h1 className="mt-5 font-heading text-2xl font-bold text-foreground">Waiting for admin approval</h1>
        <p className="mt-3 text-muted-foreground">{item.label} opens once the admin approves your account. We&apos;ll email you.</p>
        <Link href="/dashboard" className="mt-6 text-sm font-semibold text-primary underline-offset-4 hover:underline">
          Back to dashboard
        </Link>
      </div>
    );
  }

  return <DashboardComingSoon item={item} />;
}
