"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Bell, Menu, X } from "lucide-react";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { DashboardUserMenu } from "@/components/dashboard/dashboard-user-menu";
import { ThemeToggle } from "@/components/dashboard/theme-toggle";
import type { MenuUser } from "@/components/layout/user-menu";
import { findDashboardPage } from "@/config/dashboard-nav";
import type { Role } from "@/lib/auth/roles";
import { DASHBOARD_THEME_COOKIE, type DashboardTheme } from "@/lib/dashboard-theme";
import { cn } from "@/lib/utils";

type Props = {
  user: MenuUser;
  role: Role;
  locked: boolean;
  initialTheme: DashboardTheme;
  children: ReactNode;
};

// The dashboard frame: sidebar on the left (a drawer on phones), top bar with the page title,
// theme toggle, notifications and account menu, and the page in the middle.
export function DashboardShell({ user, role, locked, initialTheme, children }: Props) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [theme, setTheme] = useState<DashboardTheme>(initialTheme);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const page = findDashboardPage(role, pathname);
  const isHome = pathname === "/dashboard";

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.cookie = `${DASHBOARD_THEME_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
  };

  // Close the drawer with Escape.
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  return (
    <div className={cn(theme === "dark" && "dark", "flex-1")}>
      <div className="min-h-dvh bg-background text-foreground transition-colors">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border lg:block">
          <DashboardSidebar role={role} locked={locked} />
        </aside>

        {/* Phone and tablet drawer */}
        <AnimatePresence>
          {drawerOpen && (
            <>
              <motion.div
                key="backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setDrawerOpen(false)}
                className="fixed inset-0 z-40 bg-navy/50 backdrop-blur-sm lg:hidden"
              />
              <motion.aside
                key="drawer"
                initial={reduceMotion ? { opacity: 0 } : { x: "-100%" }}
                animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { x: "-100%" }}
                transition={{ type: "tween", duration: 0.25, ease: "easeOut" }}
                className="fixed inset-y-0 left-0 z-50 w-72 border-r border-border shadow-lift lg:hidden"
              >
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close menu"
                  className="absolute right-3 top-3.5 z-10 inline-flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
                >
                  <X className="size-5" />
                </button>
                <DashboardSidebar role={role} locked={locked} onNavigate={() => setDrawerOpen(false)} />
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <div className="lg:pl-64">
          <header className="sticky top-0 z-20 border-b border-border bg-card/85 backdrop-blur-xl">
            <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open menu"
                className="-ml-1 inline-flex size-10 items-center justify-center rounded-full text-foreground hover:bg-muted lg:hidden"
              >
                <Menu className="size-5" />
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate font-heading text-lg font-bold leading-tight text-foreground">
                  {isHome ? `Hi, ${user.name.split(" ")[0]}` : (page?.label ?? "Dashboard")}
                </p>
                <p className="hidden truncate text-xs text-muted-foreground sm:block">
                  {isHome ? "Welcome to your dashboard" : page?.description}
                </p>
              </div>
              <ThemeToggle theme={theme} onToggle={toggleTheme} />
              <Link
                href="/dashboard/notifications"
                aria-label="Notifications"
                className="inline-flex size-10 items-center justify-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Bell className="size-5" />
              </Link>
              <DashboardUserMenu user={user} />
            </div>
          </header>

          <main id="main-content" className="px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
