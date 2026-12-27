"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Popover } from "radix-ui";
import { Bell, BellOff, CheckCheck, CircleAlert, CircleCheck, Clock, Info, Megaphone, type LucideIcon } from "lucide-react";
import type { DashboardNotification } from "@/lib/dashboard-notifications";
import { cn } from "@/lib/utils";

// The bell in the top bar. Opens a small panel under it instead of a separate page.
// Which messages you've seen is saved in this browser (localStorage).

const SEEN_KEY = "dashboard-notifications-seen";
const listeners = new Set<() => void>();

function readSeen(): string {
  try {
    return localStorage.getItem(SEEN_KEY) ?? "";
  } catch {
    return "";
  }
}

function saveSeen(ids: string[]) {
  try {
    localStorage.setItem(SEEN_KEY, ids.join(","));
  } catch {
    // Private mode or storage full: the dot just stays.
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  window.addEventListener("storage", notify);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", notify);
  };
}

const toneStyle: Record<DashboardNotification["tone"], { icon: LucideIcon; className: string }> = {
  info: { icon: Clock, className: "bg-primary/10 text-primary" },
  success: { icon: CircleCheck, className: "bg-success/12 text-success" },
  warning: { icon: Info, className: "bg-highlight/20 text-warning dark:text-highlight" },
  danger: { icon: CircleAlert, className: "bg-destructive/10 text-destructive" },
};

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Dhaka" });

const CHECK_EVERY = 60_000;

/** The page brings the first list. After that we look for new messages every minute, and when the tab is opened again. */
function useLatest(fromPage: DashboardNotification[]) {
  const [latest, setLatest] = useState({ fromPage, items: fromPage });
  useEffect(() => {
    let active = true;
    const check = async () => {
      if (document.hidden) return;
      try {
        const response = await fetch("/api/notifications");
        if (!response.ok) return;
        const { items } = (await response.json()) as { items: DashboardNotification[] };
        if (active) setLatest({ fromPage, items });
      } catch {
        // Offline: keep the old list and try again later.
      }
    };
    const timer = setInterval(check, CHECK_EVERY);
    document.addEventListener("visibilitychange", check);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [fromPage]);
  // A newer list from the page wins.
  return latest.fromPage === fromPage ? latest.items : fromPage;
}

export function DashboardNotifications({ items: fromPage }: { items: DashboardNotification[] }) {
  const items = useLatest(fromPage);
  // The server renders "nothing seen yet" ("" below); the browser then reads the real list.
  const seenRaw = useSyncExternalStore(subscribe, readSeen, () => "");
  const seen = new Set(seenRaw.split(",").filter(Boolean));
  const unread = items.filter((item) => !seen.has(item.id)).length;

  const markAllRead = () => saveSeen(items.map((item) => item.id));

  return (
    <Popover.Root onOpenChange={(open) => !open && unread > 0 && markAllRead()}>
      <Popover.Trigger
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
        className="relative inline-flex size-10 items-center justify-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-muted data-[state=open]:text-foreground"
      >
        <Bell className="size-5" />
        {unread > 0 && (
          <span className="absolute right-1.5 top-1.5 flex min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold leading-4 text-white ring-2 ring-card">
            {unread}
          </span>
        )}
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          collisionPadding={12}
          className="z-[60] w-[min(22rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-lift outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-2"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <p className="font-heading text-sm font-bold">Notifications</p>
            {unread > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 rounded-md text-xs font-semibold text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                <CheckCheck aria-hidden="true" className="size-3.5" />
                Mark all as read
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-10 text-center">
              <BellOff aria-hidden="true" className="size-8 text-muted-foreground/50" />
              <p className="mt-3 text-sm font-semibold">You&apos;re all caught up</p>
              <p className="mt-1 text-xs text-muted-foreground">New messages will show up here.</p>
            </div>
          ) : (
            <ul className="max-h-80 divide-y divide-border overflow-y-auto">
              {items.map((item) => {
                const { icon, className } = toneStyle[item.tone];
                const Icon = item.from ? Megaphone : icon;
                const isUnread = !seen.has(item.id);
                const body = (
                  <div className="flex gap-3 px-4 py-3.5">
                    <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl", className)}>
                      <Icon aria-hidden="true" className="size-[18px]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-start gap-2 text-sm font-semibold leading-snug">
                        <span className="min-w-0 flex-1 break-words">{item.title}</span>
                        {isUnread && <span aria-label="Unread" className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />}
                      </p>
                      <p className="mt-0.5 whitespace-pre-line break-words text-xs leading-relaxed text-muted-foreground">{item.body}</p>
                      {item.date && (
                        <p className="mt-1 text-[11px] font-medium text-muted-foreground/80">
                          {item.from && `From ${item.from} · `}
                          {dateFormat.format(new Date(item.date))}
                        </p>
                      )}
                    </div>
                  </div>
                );
                return (
                  <li key={item.id}>
                    {item.href ? (
                      <Popover.Close asChild>
                        <Link href={item.href} className="block outline-none transition-colors hover:bg-muted focus-visible:bg-muted">
                          {body}
                        </Link>
                      </Popover.Close>
                    ) : (
                      body
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          <p className="border-t border-border bg-muted/40 px-4 py-2.5 text-center text-[11px] text-muted-foreground">
            New messages show up here by themselves.
          </p>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
