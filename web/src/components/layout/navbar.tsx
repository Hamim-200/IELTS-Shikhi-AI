"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { LayoutDashboard, Menu, X, type LucideIcon } from "lucide-react";
import { AuthButtons } from "@/components/layout/auth-buttons";
import { Logo } from "@/components/layout/logo";
import { UserMenu } from "@/components/layout/user-menu";
import { useSession } from "@/lib/auth/auth-client";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";

type NavItem = { label: string; href: string; icon?: LucideIcon };

// Desktop links: no background. A gradient underline grows from the middle on hover,
// and stays under the link of the page you are on.
const linkStyle =
  "group relative whitespace-nowrap px-2 py-2 xl:px-3 text-sm font-medium text-white/70 outline-none transition-colors hover:text-white focus-visible:rounded-md focus-visible:ring-2 focus-visible:ring-soft-blue";
const underlineStyle =
  "absolute inset-x-2 xl:inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-linear-to-r from-soft-blue via-sky-300 to-teal-300";

// True when the link points to the page we are on (or a page inside it).
function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const panelId = useId();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const user = session?.user;

  // Signed-in users get a bright "Dashboard" button next to their photo instead of a plain link.
  const navItems: NavItem[] = [...siteConfig.nav];

  // Add a glass background once the page is scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll(); // the navbar now stays mounted between pages, so check right away too
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Let people close the mobile menu with the Escape key.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-navy"
      >
        Skip to main content
      </a>

      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300",
          scrolled || open
            ? "border-white/10 bg-navy/80 backdrop-blur-xl"
            : "border-transparent bg-transparent",
        )}
      >
        <nav
          aria-label="Main"
          className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6"
        >
          <Logo />

          <ul className="hidden items-center gap-1 lg:flex xl:gap-2">
            {navItems.map((item) => {
              const active = isActive(pathname, item.href);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(linkStyle, Icon && "inline-flex items-center gap-1.5", active && "text-white")}
                  >
                    {Icon && <Icon aria-hidden="true" className="size-4" />}
                    {item.label}
                    {active ? (
                      // Slides from the old link to the new one when you change page.
                      <motion.span
                        layoutId="nav-underline"
                        aria-hidden
                        className={underlineStyle}
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 380, damping: 32 }
                        }
                      />
                    ) : (
                      <span
                        aria-hidden
                        className={cn(
                          underlineStyle,
                          "origin-center scale-x-0 opacity-60 transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100",
                        )}
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            {isPending ? (
              // Keeps the space while we check if you are signed in, so nothing jumps.
              <span aria-hidden="true" className="hidden h-9 w-32 rounded-full bg-white/[0.06] sm:block" />
            ) : user ? (
              <>
                <DashboardButton compactOnPhone className="inline-flex" />
                <UserMenu user={user} />
              </>
            ) : (
              <AuthButtons className="hidden sm:flex" />
            )}

            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((value) => !value)}
              className="inline-flex size-10 items-center justify-center rounded-full text-white outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-soft-blue lg:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </nav>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id={panelId}
              key="mobile-menu"
              initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
              animate={reduceMotion ? { opacity: 1 } : { height: "auto", opacity: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="overflow-hidden lg:hidden"
            >
              <div className="mx-auto max-w-6xl px-4 pb-5 pt-1 sm:px-6">
                <ul className="flex flex-col">
                  {navItems.map((item) => {
                    const active = isActive(pathname, item.href);
                    const Icon = item.icon;
                    return (
                      <li key={item.href} className="border-b border-white/10 last:border-0">
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          onClick={() => setOpen(false)}
                          className={cn(
                            "group flex items-center py-3.5 text-base font-medium text-white/75 outline-none transition-colors hover:text-white focus-visible:text-white",
                            active && "text-white",
                          )}
                        >
                          {Icon && <Icon aria-hidden="true" className="mr-2 size-4" />}
                          <span className="relative">
                            {item.label}
                            <span
                              aria-hidden
                              className={cn(
                                "absolute inset-x-0 -bottom-1 h-0.5 origin-left rounded-full bg-linear-to-r from-soft-blue via-sky-300 to-teal-300 transition-transform duration-300",
                                active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                              )}
                            />
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                {user && (
                  <DashboardButton size="lg" onNavigate={() => setOpen(false)} className="mt-4 flex w-full sm:hidden" />
                )}
                {!user && !isPending && (
                  <AuthButtons
                    size="lg"
                    onNavigate={() => setOpen(false)}
                    className="mt-4 grid grid-cols-2 sm:hidden"
                  />
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}

// The Dashboard button for signed-in users: a glowing gradient pill so it's easy to spot.
function DashboardButton({
  size = "md",
  compactOnPhone = false,
  className,
  onNavigate,
}: {
  size?: "md" | "lg";
  /** On phones show only the icon, so it fits next to the photo and menu button. */
  compactOnPhone?: boolean;
  className?: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const { href, label } = siteConfig.account.dashboard;
  const active = isActive(pathname, href);
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative items-center justify-center gap-2 overflow-hidden rounded-full bg-linear-to-r from-soft-blue via-sky-400 to-teal-300 font-semibold text-navy shadow-[0_0_24px_-4px] shadow-sky-400/70 outline-none ring-1 ring-white/30 transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_32px_-2px] hover:shadow-sky-300/80 focus-visible:ring-2 focus-visible:ring-white",
        size === "lg" ? "h-12 px-6 text-base" : "h-9 px-4 text-sm",
        compactOnPhone && "max-sm:w-9 max-sm:px-0",
        className,
      )}
    >
      {/* A soft shine that sweeps across the button every few seconds. */}
      {!reduceMotion && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-linear-to-r from-transparent via-white/60 to-transparent"
          animate={{ x: ["0%", "400%"] }}
          transition={{ duration: 1.6, ease: "easeInOut", repeat: Infinity, repeatDelay: 3.5 }}
        />
      )}
      <LayoutDashboard aria-hidden="true" className="relative size-4" />
      <span className={cn("relative", compactOnPhone && "max-sm:sr-only")}>{label}</span>
    </Link>
  );
}
