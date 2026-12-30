"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { DashboardNotifications } from "@/components/dashboard/dashboard-notifications";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { DashboardUserMenu } from "@/components/dashboard/dashboard-user-menu";
import { useLatest } from "@/components/dashboard/use-latest";
import { LiveProvider } from "@/components/live-classes/live-provider";
import { LivePill } from "@/components/live-classes/live-signs";
import { ThemeToggle } from "@/components/dashboard/theme-toggle";
import { Tooltip, TooltipProvider } from "@/components/ui/tooltip";
import type { MenuUser } from "@/components/layout/user-menu";
import { findDashboardPage } from "@/config/dashboard-nav";
import type { Role } from "@/lib/auth/roles";
import type { DashboardNotification } from "@/lib/dashboard-notifications";
import type { LiveClass } from "@/lib/live-classes/types";
import {
  DASHBOARD_SIDEBAR_COOKIE,
  DASHBOARD_THEME_COOKIE,
  type DashboardTheme,
} from "@/lib/dashboard-theme";
import { cn } from "@/lib/utils";

type Props = {
  user: MenuUser;
  role: Role;
  locked: boolean;
  initialTheme: DashboardTheme;
  initialCollapsed: boolean;
  notifications: DashboardNotification[];
  /** Live classes that are on now or start within a day. */
  liveClasses: LiveClass[];
  serverNow: number;
  children: ReactNode;
};

const YEAR = 60 * 60 * 24 * 365;

// The dashboard frame: sidebar on the left (a drawer on phones), top bar with the page title,
// theme toggle, notifications and account menu, and the page in the middle.
export function DashboardShell({
  user,
  role,
  locked,
  initialTheme,
  initialCollapsed,
  notifications,
  liveClasses,
  serverNow,
  children,
}: Props) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [theme, setTheme] = useState<DashboardTheme>(initialTheme);
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const latest = useLatest(notifications, liveClasses);
  const page = findDashboardPage(role, pathname);
  const isHome = pathname === "/dashboard";

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.cookie = `${DASHBOARD_THEME_COOKIE}=${next}; path=/; max-age=${YEAR}; samesite=lax`;
  };

  const toggleSidebar = () => {
    setCollapsed((value) => {
      document.cookie = `${DASHBOARD_SIDEBAR_COOKIE}=${value ? "open" : "collapsed"}; path=/; max-age=${YEAR}; samesite=lax`;
      return !value;
    });
  };

  // Pop-ups (notifications, tooltips, "Log out?") open at the end of <body>, outside this frame.
  // Putting the theme on <html> too lets them follow light/dark. Removed again when you leave the dashboard.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    return () => root.classList.remove("dark");
  }, [theme]);

  // Ctrl+B (or Cmd+B on Mac) folds and opens the sidebar.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "b") {
        event.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Close the drawer with Escape.
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event: KeyboardEvent) =>
      event.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  return (
    <LiveProvider classes={latest.classes} serverNow={serverNow} role={role}>
    <TooltipProvider>
      <div className={cn(theme === "dark" && "dark", "flex-1")}>
        <div className="min-h-dvh bg-background text-foreground transition-colors">
          {/* Desktop sidebar */}
          <aside
            className={cn(
              "fixed inset-y-0 left-0 z-30 hidden border-r border-border transition-[width] duration-300 ease-out lg:block",
              collapsed ? "w-[76px]" : "w-64",
            )}
          >
            <DashboardSidebar
              role={role}
              locked={locked}
              collapsed={collapsed}
            />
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
                  transition={{
                    type: "tween",
                    duration: 0.25,
                    ease: "easeOut",
                  }}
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
                  <DashboardSidebar
                    role={role}
                    locked={locked}
                    onNavigate={() => setDrawerOpen(false)}
                  />
                </motion.aside>
              </>
            )}
          </AnimatePresence>

          <div
            className={cn(
              "transition-[padding] duration-300 ease-out",
              collapsed ? "lg:pl-[76px]" : "lg:pl-64",
            )}
          >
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
                <Tooltip
                  label={
                    collapsed
                      ? "Open sidebar (Ctrl+B)"
                      : "Fold sidebar (Ctrl+B)"
                  }
                  side="bottom"
                >
                  <button
                    type="button"
                    onClick={toggleSidebar}
                    aria-label={collapsed ? "Open sidebar" : "Fold sidebar"}
                    aria-expanded={!collapsed}
                    className="-ml-2 hidden size-10 items-center justify-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring lg:inline-flex"
                  >
                    {collapsed ? (
                      <PanelLeftOpen className="size-5" />
                    ) : (
                      <PanelLeftClose className="size-5" />
                    )}
                  </button>
                </Tooltip>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-heading text-lg font-bold leading-tight text-foreground">
                    {isHome
                      ? `Hi, ${user.name.split(" ")[0]}`
                      : (page?.label ?? "Dashboard")}
                  </p>
                  <p className="hidden truncate text-xs text-muted-foreground sm:block">
                    {isHome ? "Welcome to your dashboard" : page?.description}
                  </p>
                </div>
                <LivePill />
                <ThemeToggle theme={theme} onToggle={toggleTheme} />
                <DashboardNotifications key={user.email} items={latest.items} />
                <DashboardUserMenu user={user} />
              </div>
            </header>

            <main
              id="main-content"
              className="px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
            >
              {children}
            </main>
          </div>
        </div>
      </div>
    </TooltipProvider>
    </LiveProvider>
  );
}
