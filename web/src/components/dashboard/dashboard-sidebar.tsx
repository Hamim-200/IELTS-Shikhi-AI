"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lock, LogOut } from "lucide-react";
import { DashboardBrand } from "@/components/dashboard/dashboard-brand";
import { useSignOut } from "@/components/layout/user-menu";
import { dashboardFooterNav, dashboardHref, dashboardNav, type DashboardNavItem } from "@/config/dashboard-nav";
import type { Role } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";

type Props = {
  role: Role;
  /** Pending or rejected users can only open Dashboard, Profile and Help. */
  locked: boolean;
  onNavigate?: () => void;
};

const ALWAYS_OPEN = new Set(["", "profile", "help"]);

const itemStyle =
  "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring";

function isActive(pathname: string, slug: string) {
  const href = dashboardHref(slug);
  return slug === "" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

function NavLink({ item, active, locked, onNavigate }: { item: DashboardNavItem; active: boolean; locked: boolean; onNavigate?: () => void }) {
  const Icon = item.icon;
  const content = (
    <>
      <Icon aria-hidden="true" className={cn("size-[18px] shrink-0", active ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
      <span className="flex-1 truncate">{item.label}</span>
      {item.badge && (
        <span className="rounded-md bg-highlight/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-warning dark:text-highlight">
          {item.badge}
        </span>
      )}
      {locked && <Lock aria-hidden="true" className="size-3.5 text-muted-foreground/70" />}
    </>
  );

  if (locked) {
    return (
      <span
        aria-disabled="true"
        title="Opens after the admin approves your account"
        className={cn(itemStyle, "cursor-not-allowed text-muted-foreground/60")}
      >
        {content}
      </span>
    );
  }

  return (
    <Link
      href={dashboardHref(item.slug)}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        itemStyle,
        active ? "bg-secondary text-secondary-foreground" : "text-foreground/75 hover:bg-muted hover:text-foreground",
      )}
    >
      {content}
    </Link>
  );
}

// Sidebar: logo, the role's pages, then Profile, Help and Log out at the bottom.
export function DashboardSidebar({ role, locked, onNavigate }: Props) {
  const pathname = usePathname();
  const { signOut, pending } = useSignOut();

  return (
    <div className="flex h-full flex-col bg-card">
      <div className="flex h-16 shrink-0 items-center px-5">
        <DashboardBrand onNavigate={onNavigate} />
      </div>

      <nav aria-label="Dashboard" className="flex flex-1 flex-col overflow-y-auto px-3 pb-4 pt-2">
        <ul className="space-y-1">
          {dashboardNav[role].map((item) => (
            <li key={item.slug}>
              <NavLink
                item={item}
                active={isActive(pathname, item.slug)}
                locked={locked && !ALWAYS_OPEN.has(item.slug)}
                onNavigate={onNavigate}
              />
            </li>
          ))}
        </ul>

        <ul className="mt-auto space-y-1 border-t border-border pt-4">
          {dashboardFooterNav.map((item) => (
            <li key={item.slug}>
              <NavLink item={item} active={isActive(pathname, item.slug)} locked={false} onNavigate={onNavigate} />
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => void signOut()}
              disabled={pending}
              className={cn(itemStyle, "w-full text-foreground/75 hover:bg-destructive/10 hover:text-destructive disabled:opacity-60")}
            >
              <LogOut aria-hidden="true" className="size-[18px] shrink-0" />
              {pending ? "Logging out..." : "Log out"}
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}
