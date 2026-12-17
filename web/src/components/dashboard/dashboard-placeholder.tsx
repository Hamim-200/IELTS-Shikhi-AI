import Link from "next/link";
import { ArrowRight, Clock3, ShieldCheck, Sparkles, XCircle } from "lucide-react";
import { FormAlert } from "@/components/auth/form-parts";
import { DashboardTopbar } from "@/components/dashboard/dashboard-topbar";
import { UserAvatar } from "@/components/shared/user-avatar";
import { dashboardCopy } from "@/content/auth";
import type { AuthUser } from "@/lib/auth/auth";
import { roleLabels, type Role } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";

type Props = {
  user: AuthUser;
  photoFailed?: boolean;
  /** Only for the admin: how many accounts are waiting. */
  pendingApprovals?: number;
};

const statusStyle = {
  pending: { icon: Clock3, label: "Pending approval", badge: "bg-highlight/15 text-highlight ring-highlight/30", card: "border-highlight/40 bg-highlight/10", iconBox: "bg-highlight text-highlight-foreground" },
  rejected: { icon: XCircle, label: "Not approved", badge: "bg-red-400/15 text-red-300 ring-red-400/30", card: "border-destructive/30 bg-destructive/5", iconBox: "bg-destructive text-white" },
  approved: { icon: Sparkles, label: "Approved", badge: "bg-emerald-400/15 text-emerald-300 ring-emerald-400/30", card: "border-primary/20 bg-secondary", iconBox: "bg-primary text-white" },
} as const;

// Placeholder dashboard. The real student, teacher and admin dashboards come in a later phase.
export function DashboardPlaceholder({ user, photoFailed, pendingApprovals }: Props) {
  const status = (user.status ?? "pending") as keyof typeof statusStyle;
  const style = statusStyle[status] ?? statusStyle.pending;
  const copy = dashboardCopy[status] ?? dashboardCopy.pending;
  const Icon = style.icon;
  const firstName = user.name.split(" ")[0];
  const role = user.role as Role | null | undefined;

  return (
    <>
      <header className="bg-navy bg-[radial-gradient(60%_80%_at_100%_0%,rgba(49,88,200,0.35),transparent_70%)] text-white">
        <DashboardTopbar user={user} />
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 pb-12 pt-10 sm:px-6 sm:pb-14 sm:pt-12">
          <UserAvatar name={user.name} image={user.image} className="size-16 text-lg ring-4 ring-white/10" />
          <div className="min-w-0">
            <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">Hi, {firstName}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-semibold">
              {role && <span className="rounded-full bg-white/10 px-2.5 py-1 ring-1 ring-white/15">{roleLabels[role]}</span>}
              <span className={cn("rounded-full px-2.5 py-1 ring-1", style.badge)}>{style.label}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-10 sm:px-6 sm:py-14">
        {photoFailed && <FormAlert tone="info">{dashboardCopy.photoFailed}</FormAlert>}

        {role === "admin" && (
          <Link
            href="/admin/approvals"
            className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-6 shadow-card transition-shadow hover:shadow-lift sm:p-8"
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-navy text-white">
              <ShieldCheck aria-hidden="true" className="size-6" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-heading text-xl font-bold text-foreground">{dashboardCopy.admin.title}</span>
              <span className="mt-1 block text-muted-foreground">
                {pendingApprovals
                  ? `${pendingApprovals} ${pendingApprovals === 1 ? "account is" : "accounts are"} waiting for you.`
                  : dashboardCopy.admin.empty}
              </span>
            </span>
            <ArrowRight aria-hidden="true" className="size-5 text-primary transition-transform group-hover:translate-x-1" />
          </Link>
        )}

        <section aria-labelledby="dashboard-status" className={cn("flex flex-col gap-4 rounded-2xl border p-6 sm:flex-row sm:items-start sm:p-8", style.card)}>
          <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-xl", style.iconBox)}>
            <Icon aria-hidden="true" className="size-6" />
          </span>
          <div>
            <h2 id="dashboard-status" className="font-heading text-xl font-bold text-foreground">{copy.title}</h2>
            <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground">{copy.text}</p>
            {status === "pending" && (
              <p className="mt-3 text-sm text-muted-foreground">
                Email on file: <span className="font-semibold text-foreground">{user.email}</span>
              </p>
            )}
            <Link href="/outline" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline">
              Explore the course outline
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}