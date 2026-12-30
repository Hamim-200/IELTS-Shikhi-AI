import type { ReactNode } from "react";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { needsProfile, requireUser } from "@/lib/auth/session";
import type { Role } from "@/lib/auth/roles";
import { getDashboardNotifications, getDashboardClasses } from "@/lib/dashboard-notifications";
import {
  DASHBOARD_SIDEBAR_COOKIE,
  DASHBOARD_THEME_COOKIE,
  parseDashboardTheme,
  parseSidebarCollapsed,
} from "@/lib/dashboard-theme";

// Every page under /dashboard gets the sidebar and top bar.
// The site navbar and footer are hidden here (see components/layout/site-chrome.tsx).
async function DashboardFrame({ children }: { children: ReactNode }) {
  const user = await requireUser("/dashboard");
  if (needsProfile(user)) redirect("/complete-profile");

  const role = user.role as Role;
  const [cookieStore, notifications, liveClasses] = await Promise.all([cookies(), getDashboardNotifications(user), getDashboardClasses(user)]);
  const theme = parseDashboardTheme(cookieStore.get(DASHBOARD_THEME_COOKIE)?.value);
  const collapsed = parseSidebarCollapsed(cookieStore.get(DASHBOARD_SIDEBAR_COOKIE)?.value);
  // Students and teachers can only use Dashboard, Profile and Help until the admin approves them.
  const locked = role !== "admin" && user.status !== "approved";

  return (
    <DashboardShell
      user={{ name: user.name, email: user.email, image: user.image ?? null, role, status: user.status ?? null }}
      role={role}
      locked={locked}
      initialTheme={theme}
      initialCollapsed={collapsed}
      notifications={notifications}
      liveClasses={liveClasses}
      serverNow={new Date().getTime()}
    >
      {children}
    </DashboardShell>
  );
}

function DashboardSkeleton() {
  return (
    <div className="min-h-dvh flex-1 bg-background">
      <div className="fixed inset-y-0 left-0 hidden w-64 border-r border-border bg-card lg:block" />
      <div className="lg:pl-64">
        <div className="h-16 border-b border-border bg-card" />
        <div className="space-y-6 p-4 sm:p-6 lg:p-8">
          <div className="h-36 animate-pulse rounded-3xl bg-muted" />
          <div className="h-28 animate-pulse rounded-2xl bg-muted" />
        </div>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardFrame>{children}</DashboardFrame>
    </Suspense>
  );
}
