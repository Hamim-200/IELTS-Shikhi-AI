import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Clock3, ShieldCheck, Sparkles, XCircle } from "lucide-react";
import { FormAlert } from "@/components/auth/form-parts";
import { UserAvatar } from "@/components/shared/user-avatar";
import { dashboardCopy } from "@/content/auth";
import { dashboardHref, dashboardNav } from "@/config/dashboard-nav";
import type { AuthUser } from "@/lib/auth/auth";
import { roleLabels, type Role } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";

type Props = {
  user: AuthUser;
  photoFailed?: boolean;
  /** Only for the admin: how many accounts are waiting. */
  pendingApprovals?: number;
  /** The live widgets for this role. */
  children?: ReactNode;
};

const statusStyle = {
  pending: { icon: Clock3, label: "Pending approval", badge: "bg-highlight/15 text-warning ring-highlight/40 dark:text-highlight", card: "border-highlight/40 bg-highlight/10", iconBox: "bg-highlight text-highlight-foreground" },
  rejected: { icon: XCircle, label: "Not approved", badge: "bg-destructive/10 text-destructive ring-destructive/30", card: "border-destructive/30 bg-destructive/5", iconBox: "bg-destructive text-white" },
  approved: { icon: Sparkles, label: "Approved", badge: "bg-success/10 text-success ring-success/30", card: "border-primary/20 bg-secondary", iconBox: "bg-primary text-primary-foreground" },
} as const;

// Dashboard home. The widgets for each role are in components/learning/home-widgets.tsx.
export function DashboardHome({ user, photoFailed, pendingApprovals, children }: Props) {
  const role = (user.role ?? "student") as Role;
  const status = role === "admin" ? "approved" : ((user.status ?? "pending") as keyof typeof statusStyle);
  const style = statusStyle[status] ?? statusStyle.pending;
  const copy = dashboardCopy[status] ?? dashboardCopy.pending;
  const Icon = style.icon;
  const shortcuts = dashboardNav[role].filter((item) => item.slug !== "").slice(0, 6);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {photoFailed && <FormAlert tone="info">{dashboardCopy.photoFailed}</FormAlert>}

      {/* Welcome */}
      <section className="relative overflow-hidden rounded-3xl bg-navy p-6 text-white shadow-card sm:p-8">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(60%_90%_at_100%_0%,rgba(49,88,200,0.55),transparent_70%),radial-gradient(40%_60%_at_0%_100%,rgba(45,212,191,0.18),transparent_70%)]"
        />
        <div className="relative flex flex-wrap items-center gap-5">
          <UserAvatar name={user.name} image={user.image} className="size-16 text-lg ring-4 ring-white/10" />
          <div className="min-w-0">
            <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">Welcome, {user.name.split(" ")[0]}</h1>
            <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
              <span className="rounded-full bg-white/10 px-2.5 py-1 ring-1 ring-white/15">{roleLabels[role]}</span>
              {role !== "admin" && (
                <span className={cn("rounded-full bg-white/10 px-2.5 py-1 ring-1 ring-white/15", status === "pending" && "text-highlight", status === "approved" && "text-emerald-300", status === "rejected" && "text-red-300")}>
                  {style.label}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Admin: waiting accounts */}
      {role === "admin" && (
        <Link
          href="/dashboard/approvals"
          className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-6 shadow-card transition-shadow hover:shadow-lift"
        >
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <ShieldCheck aria-hidden="true" className="size-6" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-heading text-lg font-bold text-foreground">{dashboardCopy.admin.title}</span>
            <span className="mt-0.5 block text-sm text-muted-foreground">
              {pendingApprovals
                ? `${pendingApprovals} ${pendingApprovals === 1 ? "account is" : "accounts are"} waiting for you.`
                : dashboardCopy.admin.empty}
            </span>
          </span>
          <ArrowRight aria-hidden="true" className="size-5 text-primary transition-transform group-hover:translate-x-1" />
        </Link>
      )}

      {children}

      {/* Status, until the account is approved */}
      {role !== "admin" && status !== "approved" && (
        <section aria-labelledby="dashboard-status" className={cn("flex flex-col gap-4 rounded-2xl border p-6 sm:flex-row sm:items-start", style.card)}>
          <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-xl", style.iconBox)}>
            <Icon aria-hidden="true" className="size-6" />
          </span>
          <div>
            <h2 id="dashboard-status" className="font-heading text-lg font-bold text-foreground">{copy.title}</h2>
            <p className="mt-1.5 max-w-2xl leading-relaxed text-muted-foreground">{copy.text}</p>
          </div>
        </section>
      )}

      {/* Shortcuts (open once approved) */}
      {(role === "admin" || status === "approved") && (
        <section aria-labelledby="dashboard-shortcuts">
          <h2 id="dashboard-shortcuts" className="font-heading text-lg font-bold text-foreground">Quick links</h2>
          <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shortcuts.map((item) => {
              const ItemIcon = item.icon;
              return (
                <li key={item.slug}>
                  <Link
                    href={dashboardHref(item.slug)}
                    className="group flex h-full items-start gap-3.5 rounded-2xl border border-border bg-card p-5 shadow-soft transition-[box-shadow,border-color] hover:border-primary/30 hover:shadow-card"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                      <ItemIcon aria-hidden="true" className="size-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 font-semibold text-foreground">
                        {item.label}
                        {!item.ready && (
                          <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">Soon</span>
                        )}
                      </span>
                      <span className="mt-1 line-clamp-2 block text-sm text-muted-foreground">{item.description}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
