"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown, LayoutDashboard, LogOut, ShieldCheck, UserRoundPen } from "lucide-react";
import { UserAvatar } from "@/components/shared/user-avatar";
import { siteConfig } from "@/config/site";
import { signOut } from "@/lib/auth/auth-client";
import { roleLabels, type Role } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";

export type MenuUser = {
    name: string;
    email: string;
    image?: string | null;
    role?: string | null;
    status?: string | null;
};

const itemStyle =
    "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-white/80 outline-none transition-colors hover:bg-white/10 hover:text-white focus-visible:bg-white/10 focus-visible:text-white";

/** Signs out, then goes home and refreshes the page data. */
export function useSignOut() {
    const router = useRouter();
    const [pending, setPending] = useState(false);
    const run = async () => {
        setPending(true);
        await signOut();
        router.push("/");
        router.refresh();
        setPending(false);
    };
    return { signOut: run, pending };
}

// Desktop: photo + first name. Opens a small menu with Edit profile and Sign out.
export function UserMenu({ user }: { user: MenuUser }) {
    const [open, setOpen] = useState(false);
    const menuId = useId();
    const rootRef = useRef<HTMLDivElement>(null);
    const reduceMotion = useReducedMotion();
    const { signOut, pending } = useSignOut();
    const firstName = user.name.split(" ")[0];
    const role = user.role as Role | null | undefined;

    // Close on Escape or a click outside.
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
                className="flex items-center gap-2 rounded-full bg-white/[0.08] py-1 pl-1 pr-2 text-sm sm:pr-3 font-medium text-white ring-1 ring-white/15 outline-none transition-colors hover:bg-white/[0.14] focus-visible:ring-2 focus-visible:ring-soft-blue"
            >
                <UserAvatar name={user.name} image={user.image} className="size-7" />
                <span className="hidden max-w-28 truncate sm:inline">{firstName}</span>
                <ChevronDown aria-hidden="true" className={cn("size-4 text-white/60 transition-transform", open && "rotate-180")} />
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
                        className="absolute right-0 top-full z-50 mt-2 w-64 origin-top-right rounded-2xl border border-white/10 bg-navy/95 p-2 shadow-lift backdrop-blur-xl"
                    >
                        <div className="flex items-center gap-3 px-3 pb-3 pt-2">
                            <UserAvatar name={user.name} image={user.image} className="size-10" />
                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-white">{user.name}</p>
                                <p className="truncate text-xs text-white/55">{user.email}</p>
                                {role && (
                                    <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                                        {roleLabels[role]}
                                        {user.status === "pending" && <span className="text-highlight"> · Pending</span>}
                                    </p>
                                )}
                            </div>
                        </div>
                        <div className="h-px bg-white/10" />
                        <div className="pt-2">
                            <Link role="menuitem" href={siteConfig.account.dashboard.href} onClick={() => setOpen(false)} className={itemStyle}>
                                <LayoutDashboard aria-hidden="true" className="size-4" />
                                {siteConfig.account.dashboard.label}
                            </Link>
                            {role === "admin" && (
                                <Link role="menuitem" href={siteConfig.account.approvals.href} onClick={() => setOpen(false)} className={itemStyle}>
                                    <ShieldCheck aria-hidden="true" className="size-4" />
                                    {siteConfig.account.approvals.label}
                                </Link>
                            )}
                            <Link role="menuitem" href={siteConfig.account.profile.href} onClick={() => setOpen(false)} className={itemStyle}>
                                <UserRoundPen aria-hidden="true" className="size-4" />
                                {siteConfig.account.profile.label}
                            </Link>
                            <button
                                type="button"
                                role="menuitem"
                                disabled={pending}
                                onClick={() => void signOut()}
                                className={cn(itemStyle, "text-red-300 hover:text-red-200 disabled:opacity-60")}
                            >
                                <LogOut aria-hidden="true" className="size-4" />
                                {pending ? "Signing out..." : "Sign out"}
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}