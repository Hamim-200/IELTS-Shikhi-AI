"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Lock, LogOut } from "lucide-react";
import { toast } from "sonner";
import { DashboardBrand } from "@/components/dashboard/dashboard-brand";
import { useLive } from "@/components/live-classes/live-provider";
import { LiveDot } from "@/components/live-classes/live-signs";
import { useSignOut } from "@/components/layout/user-menu";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Tooltip } from "@/components/ui/tooltip";
import { dashboardFooterNav, dashboardHref, dashboardNav, type DashboardNavItem } from "@/config/dashboard-nav";
import type { Role } from "@/lib/auth/roles";
import { LIVE_CLASSES_PATH } from "@/lib/live-classes/types";
import { cn } from "@/lib/utils";

type Props = {
  role: Role;
  /** Pending or rejected users can only open Dashboard, Profile and Help. */
  locked: boolean;
  /** Folded to an icon rail. Names show in a tooltip on hover. */
  collapsed?: boolean;
  onNavigate?: () => void;
};

const ALWAYS_OPEN = new Set(["", "profile", "help"]);

function itemStyle(collapsed: boolean) {
  return cn(
    "group relative flex items-center rounded-xl text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
    collapsed ? "mx-auto size-11 justify-center" : "gap-3 px-3 py-2.5",
  );
}

function isActive(pathname: string, item: DashboardNavItem) {
  if (item.slug === "") return pathname === dashboardHref("");
  return [item.slug, ...(item.also ?? [])].map(dashboardHref).some((href) => pathname === href || pathname.startsWith(`${href}/`));
}

type NavLinkProps = {
  item: DashboardNavItem;
  active: boolean;
  locked: boolean;
  collapsed: boolean;
  onNavigate?: () => void;
};

function NavLink({ item, active, locked, collapsed, onNavigate }: NavLinkProps) {
  const Icon = item.icon;
  // A class is on right now.
  const live = useLive().live.length > 0 && dashboardHref(item.slug) === LIVE_CLASSES_PATH;
  const content = (
    <>
      <Icon
        aria-hidden="true"
        className={cn("size-[18px] shrink-0", active ? "text-primary" : "text-muted-foreground group-hover:text-foreground")}
      />
      <span className={cn("flex-1 truncate", collapsed && "sr-only")}>{item.label}</span>
      {live &&
        (collapsed ? (
          <LiveDot className="absolute right-2 top-2 text-red-600 dark:text-red-500" />
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-white"><LiveDot className="size-1.5" />Live</span>
        ))}
      {item.badge &&
        (collapsed ? (
          // Folded: a small coloured dot on the icon, like the reference.
          <span aria-hidden="true" className="absolute right-2 top-2 size-2 rounded-full bg-highlight ring-2 ring-card" />
        ) : (
          <span className="rounded-md bg-highlight/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-warning dark:text-highlight">
            {item.badge}
          </span>
        ))}
      {locked &&
        (collapsed ? (
          <Lock aria-hidden="true" className="absolute bottom-1.5 right-1.5 size-3 text-muted-foreground/80" />
        ) : (
          <Lock aria-hidden="true" className="size-3.5 text-muted-foreground/70" />
        ))}
    </>
  );

  const tooltip = locked ? `${item.label} (opens after approval)` : item.label;

  if (locked) {
    return (
      <Tooltip label={tooltip} disabled={!collapsed}>
        <button
          type="button"
          aria-disabled="true"
          onClick={() =>
            toast.info(`${item.label} is locked for now`, {
              id: "locked-item",
              description: "It opens once the admin approves your account. We'll email you.",
            })
          }
          className={cn(itemStyle(collapsed), !collapsed && "w-full", "cursor-not-allowed text-left text-muted-foreground/60")}
        >
          {content}
        </button>
      </Tooltip>
    );
  }

  return (
    <Tooltip label={tooltip} disabled={!collapsed}>
      <Link
        href={dashboardHref(item.slug)}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={cn(
          itemStyle(collapsed),
          active
            ? "bg-secondary text-secondary-foreground dark:bg-primary/20"
            : "text-foreground/75 hover:bg-muted hover:text-foreground",
        )}
      >
        {content}
      </Link>
    </Tooltip>
  );
}

// Sidebar: logo, the role's pages, then Profile, Help and Log out at the bottom.
export function DashboardSidebar({ role, locked, collapsed = false, onNavigate }: Props) {
  const pathname = usePathname();
  const { signOut, pending } = useSignOut();
  const [confirmLogout, setConfirmLogout] = useState(false);

  return (
    <div className="flex h-full flex-col bg-card">
      <div className={cn("flex h-16 shrink-0 items-center", collapsed ? "justify-center" : "px-5")}>
        <DashboardBrand onNavigate={onNavigate} compact={collapsed} />
      </div>

      <nav
        aria-label="Dashboard"
        className={cn("flex flex-1 flex-col overflow-y-auto overflow-x-hidden pb-4 pt-2", collapsed ? "px-2" : "px-3")}
      >
        <ul className="space-y-1">
          {dashboardNav[role].map((item) => (
            <li key={item.slug}>
              <NavLink
                item={item}
                active={isActive(pathname, item)}
                locked={locked && !ALWAYS_OPEN.has(item.slug)}
                collapsed={collapsed}
                onNavigate={onNavigate}
              />
            </li>
          ))}
        </ul>

        <ul className="mt-auto space-y-1 border-t border-border pt-4">
          {dashboardFooterNav.map((item) => (
            <li key={item.slug}>
              <NavLink
                item={item}
                active={isActive(pathname, item)}
                locked={false}
                collapsed={collapsed}
                onNavigate={onNavigate}
              />
            </li>
          ))}
          <li>
            <Tooltip label="Log out" disabled={!collapsed}>
              <button
                type="button"
                disabled={pending}
                onClick={() => setConfirmLogout(true)}
                className={cn(
                  itemStyle(collapsed),
                  !collapsed && "w-full",
                  "text-foreground/75 hover:bg-destructive/10 hover:text-destructive disabled:opacity-60",
                )}
              >
                <LogOut aria-hidden="true" className="size-[18px] shrink-0" />
                <span className={cn(collapsed && "sr-only")}>{pending ? "Logging out..." : "Log out"}</span>
              </button>
            </Tooltip>
            <ConfirmDialog
              open={confirmLogout}
              onOpenChange={setConfirmLogout}
              title="Log out?"
              description="You'll need to log in again to open your dashboard."
              confirmLabel="Log out"
              destructive
              onConfirm={() => void signOut()}
            />
          </li>
        </ul>
      </nav>
    </div>
  );
}
