import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Building2, CalendarDays, Inbox, Phone } from "lucide-react";
import { ApprovalActions } from "@/components/admin/approval-actions";
import { UserAvatar } from "@/components/shared/user-avatar";
import { requireAdmin } from "@/lib/auth/session";
import { ACCOUNT_STATUSES, roleLabels, type AccountStatus } from "@/lib/auth/roles";
import { countUsersByStatus, listUsersByStatus } from "@/lib/db/users";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Account approvals",
  robots: { index: false, follow: false },
};

// Admin only. The approve/reject actions live in app/admin/approvals/actions.ts.

const tabLabels: Record<AccountStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Not approved",
};

const emptyText: Record<AccountStatus, string> = {
  pending: "No accounts are waiting. New students and teachers will appear here.",
  approved: "No approved accounts yet.",
  rejected: "No rejected accounts.",
};

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Dhaka",
});

type SearchParams = Promise<{ status?: string | string[] }>;

async function ApprovalsContent({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const { status: rawStatus } = await searchParams;
  const status: AccountStatus = (ACCOUNT_STATUSES as readonly string[]).includes(String(rawStatus))
    ? (rawStatus as AccountStatus)
    : "pending";

  const [users, counts] = await Promise.all([listUsersByStatus(status), countUsersByStatus()]);

  return (
    <>
      <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
        {ACCOUNT_STATUSES.map((value) => (
          <Link
            key={value}
            href={`/dashboard/approvals?status=${value}`}
            aria-current={value === status ? "page" : undefined}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors",
              value === status
                ? "border-primary bg-primary text-white"
                : "border-border bg-card text-foreground hover:border-primary/40",
            )}
          >
            {tabLabels[value]}
            <span
              className={cn(
                "rounded-full px-2 text-xs",
                value === status ? "bg-white/20" : value === "pending" && counts.pending > 0 ? "bg-highlight text-highlight-foreground" : "bg-muted",
              )}
            >
              {counts[value]}
            </span>
          </Link>
        ))}
      </nav>

      {users.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <Inbox aria-hidden="true" className="size-10 text-primary/50" />
          <p className="mt-3 text-muted-foreground">{emptyText[status]}</p>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {users.map((user) => (
            <li
              key={user.id}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-4">
                <UserAvatar name={user.name} image={user.image} className="size-12" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-foreground">{user.name}</p>
                    {user.role && (
                      <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground">
                        {roleLabels[user.role]}
                      </span>
                    )}
                  </div>
                  <p className="truncate text-sm text-muted-foreground">{user.email}</p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    {user.phone && (
                      <span className="inline-flex items-center gap-1">
                        <Phone aria-hidden="true" className="size-3.5" />
                        {user.phone}
                      </span>
                    )}
                    {user.institution && (
                      <span className="inline-flex items-center gap-1">
                        <Building2 aria-hidden="true" className="size-3.5" />
                        {user.institution}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays aria-hidden="true" className="size-3.5" />
                      {dateFormat.format(user.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
              <ApprovalActions userId={user.id} name={user.name} status={user.status} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function DashboardApprovalsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="mx-auto max-w-5xl">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-muted" />}>
        <ApprovalsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
