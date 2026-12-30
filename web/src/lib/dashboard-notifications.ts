import "server-only";
import type { AuthUser } from "@/lib/auth/auth";
import { formatTime } from "@/components/learning/ui";
import { listSoonClasses } from "@/lib/db/live-classes";
import { waitingMaterials } from "@/lib/db/material-review";
import { listNotifications, markNotificationsRead, readNotificationIds } from "@/lib/db/platform";
import { countUsersByStatus, newestWaitingUser } from "@/lib/db/users";
import { countOf, materialHref, MATERIALS_HOME } from "@/lib/games/materials";
import { LIVE_CLASSES_PATH, REMIND_MINUTES, classState } from "@/lib/live-classes/types";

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
  /** This person opened it before, on any device. */
  read: boolean;
  /** ISO date, shown as "17 Dec". */
  date?: string;
};

/** Live classes that are on now or start within a day. Waiting accounts see none. */
export async function getDashboardClasses(user: AuthUser) {
  return user.role === "admin" || (user.role && user.status === "approved") ? listSoonClasses({ id: user.id, role: user.role }) : [];
}

/** Everything in the bell, with what this person already read. */
export async function getDashboardNotifications(user: AuthUser): Promise<DashboardNotification[]> {
  const [notices, read] = await Promise.all([collect(user), readNotificationIds(user.id)]);
  return notices.map((item) => ({ ...item, read: read.has(item.id) }));
}

/** Saves what this person read. Ids that aren't in their own bell are left out. */
export async function readDashboardNotifications(user: AuthUser, ids: string[]) {
  const own = new Set((await collect(user)).map((item) => item.id));
  await markNotificationsRead(user.id, ids.filter((id) => own.has(id)));
}

async function collect(user: AuthUser) {
  const list: Omit<DashboardNotification, "read">[] = [];

  if (user.role === "admin") {
    const [{ pending }, materials] = await Promise.all([countUsersByStatus(), waitingMaterials()]);
    if (pending > 0) {
      list.push({
        // A new account makes a new id, so the message is unread again.
        id: `pending-${await newestWaitingUser()}`,
        title: `${pending} ${pending === 1 ? "account is" : "accounts are"} waiting for approval`,
        body: "New students and teachers can't use the dashboard until you approve them.",
        tone: "warning",
        href: "/dashboard/approvals",
      });
    }
    if (materials.count > 0) {
      const [game] = materials.games;
      list.push({
        id: `materials-${materials.newest}`,
        title: materials.games.length === 1 ? `${countOf(game, materials.count)} waiting for approval` : `${materials.count} game materials waiting for approval`,
        body: "Students can't use what teachers uploaded until you approve it.",
        tone: "warning",
        href: materials.games.length === 1 ? materialHref(game) : MATERIALS_HOME,
      });
    }
    return list;
  }

  if (user.status === "approved") {
    // Made from the clock, so they come and go by themselves. A new time makes a new id, so it's unread again.
    const now = Date.now();
    for (const item of await getDashboardClasses(user)) {
      const start = Date.parse(item.startsAt);
      const live = classState(item, now) === "live";
      if (!live && start - now > REMIND_MINUTES * 60_000) continue;
      list.push({
        id: `${live ? "live" : "soon"}-${item.id}-${start}`,
        title: live ? `Live now: ${item.title}` : `Starting soon: ${item.title}`,
        body: `${user.role === "teacher" ? "You teach this class" : `With ${item.teacher.name}`}, ${formatTime(new Date(item.startsAt))} to ${formatTime(new Date(item.endsAt))}. Open Live classes to ${user.role === "teacher" ? "start" : "join"}.`,
        href: LIVE_CLASSES_PATH,
        tone: live ? "danger" : "warning",
        date: item.startsAt,
      });
    }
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
