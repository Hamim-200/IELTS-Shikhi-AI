import "server-only";
import type { AuthUser } from "@/lib/auth/auth";
import { listNotifications } from "@/lib/db/platform";
import { countUsersByStatus } from "@/lib/db/users";

// What the bell in the dashboard top bar shows.
// Account notices are built from the account itself. The rest (feedback, courses, schedule, messages)
// comes from the "notifications" collection, see notify() in lib/db/platform.ts.

export type DashboardNotification = {
  /** Changes when the message changes, so a new message shows as unread again. */
  id: string;
  title: string;
  body: string;
  tone: "info" | "success" | "warning" | "danger";
  href?: string;
  /** Who wrote it, for messages from the admin or a teacher. */
  from?: string;
  /** ISO date, shown as "17 Dec". */
  date?: string;
};

export async function getDashboardNotifications(user: AuthUser): Promise<DashboardNotification[]> {
  const list: DashboardNotification[] = [];

  if (user.role === "admin") {
    const { pending } = await countUsersByStatus();
    if (pending > 0) {
      list.push({
        id: `pending-${pending}`,
        title: `${pending} ${pending === 1 ? "account is" : "accounts are"} waiting for approval`,
        body: "New students and teachers can't use the dashboard until you approve them.",
        tone: "warning",
        href: "/dashboard/approvals",
      });
    }
    return list;
  }

  if (user.status === "approved") {
    for (const item of await listNotifications(user.id)) {
      list.push({ id: item._id, title: item.title, body: item.body, href: item.href || undefined, from: item.from, tone: "info", date: item.createdAt.toISOString() });
    }
    const approvedAt = (user as { approvedAt?: Date | string | null }).approvedAt;
    list.push({
      id: "approved",
      title: "Your account is approved",
      body: "Welcome! Start from your dashboard.",
      tone: "success",
      date: approvedAt ? new Date(approvedAt).toISOString() : undefined,
    });
  } else if (user.status === "rejected") {
    list.push({
      id: "rejected",
      title: "Your account wasn't approved",
      body: "Please contact us from Help & support if you think this is a mistake.",
      tone: "danger",
      href: "/dashboard/help",
    });
  } else {
    list.push({
      id: "pending",
      title: "Waiting for admin approval",
      body: "We'll email you as soon as the admin approves your account.",
      tone: "info",
    });
  }

  return list;
}
