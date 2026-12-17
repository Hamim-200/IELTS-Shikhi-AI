"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown, Home, LogOut, UserRound } from "lucide-react";
import { UserAvatar } from "@/components/shared/user-avatar";
import { useSignOut, type MenuUser } from "@/components/layout/user-menu";
import { roleLabels, type Role } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";

const itemStyle =
  "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-foreground/80 outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:bg-muted";

// Account menu in the dashboard top bar. Follows the light or dark theme.
export function DashboardUserMenu({ user }: { user: MenuUser }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { signOut, pending } = useSignOut();
  const role = user.role as Role | null | undefined;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    const onClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2.5 rounded-full p-1 pr-2 outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
      >
        <UserAvatar name={user.name} image={user.image} className="size-9" />
        <span className="hidden text-left leading-tight md:block">
          <span className="block max-w-36 truncate text-sm font-semibold text-foreground">{user.name}</span>
          {role && <span className="block text-xs text-muted-foreground">{roleLabels[role]}</span>}
        </span>
        <ChevronDown aria-hidden="true" className={cn("size-4 text-muted-foreground transition-transform", open && "rotate-180")} />
        <span className="sr-only">Open account menu</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={menuId}
            role="menu"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="absolute right-0 top-full z-50 mt-2 w-60 origin-top-right rounded-2xl border border-border bg-popover p-2 shadow-lift"
          >
            <div className="px-3 pb-2.5 pt-1.5">
              <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
            <div className="h-px bg-border" />
            <div className="pt-1.5">
              <Link role="menuitem" href="/dashboard/profile" onClick={() => setOpen(false)} className={itemStyle}>
                <UserRound aria-hidden="true" className="size-4" />
                Profile
              </Link>
              <Link role="menuitem" href="/" onClick={() => setOpen(false)} className={itemStyle}>
                <Home aria-hidden="true" className="size-4" />
                Back to website
              </Link>
              <button
                type="button"
                role="menuitem"
                disabled={pending}
                onClick={() => void signOut()}
                className={cn(itemStyle, "text-destructive hover:bg-destructive/10 hover:text-destructive disabled:opacity-60")}
              >
                <LogOut aria-hidden="true" className="size-4" />
                {pending ? "Logging out..." : "Log out"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
