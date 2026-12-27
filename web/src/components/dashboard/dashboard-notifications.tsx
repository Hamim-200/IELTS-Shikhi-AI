"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Dialog, Popover } from "radix-ui";
import { Bell, BellOff, CheckCheck, CircleAlert, CircleCheck, Clock, Info, Megaphone, X, type LucideIcon } from "lucide-react";
import type { DashboardNotification } from "@/lib/dashboard-notifications";
import { cn } from "@/lib/utils";

// The bell in the top bar. Opens a small panel under it. Clicking a message opens it in a pop-up.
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

const dateTimeFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" });

function NotificationIcon({ item }: { item: DashboardNotification }) {
  const { icon, className } = toneStyle[item.tone];
  const Icon = item.from ? Megaphone : icon;
  return (
    <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl", className)}>
      <Icon aria-hidden="true" className="size-[18px]" />
    </span>
  );
}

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

  const [listOpen, setListOpen] = useState(false);
  // The message in the pop-up. It stays here while the pop-up closes, so the text doesn't vanish early.
  const [reading, setReading] = useState<DashboardNotification | null>(null);
  const [readingOpen, setReadingOpen] = useState(false);
  const bell = useRef<HTMLButtonElement>(null);

  const markAllRead = () => saveSeen(items.map((item) => item.id));
  const read = (item: DashboardNotification) => {
    saveSeen(items.map(({ id }) => id).filter((id) => id === item.id || seen.has(id)));
    setReading(item);
    setReadingOpen(true);
    setListOpen(false);
  };

  return (
    <>
      <Popover.Root open={listOpen} onOpenChange={setListOpen}>
        <Popover.Trigger
          ref={bell}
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
            // When a message opens, the keyboard focus belongs in the pop-up, not back on the bell.
            onCloseAutoFocus={(event) => readingOpen && event.preventDefault()}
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
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => read(item)}
                      className="flex w-full gap-3 px-4 py-3.5 text-left outline-none transition-colors hover:bg-muted focus-visible:bg-muted"
                    >
                      <NotificationIcon item={item} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start gap-2 text-sm font-semibold leading-snug">
                          <span className="min-w-0 flex-1 break-words">{item.title}</span>
                          {!seen.has(item.id) && <span role="img" aria-label="Unread" className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />}
                        </span>
                        <span className="mt-0.5 line-clamp-2 break-words text-xs leading-relaxed text-muted-foreground">{item.body}</span>
                        {item.date && (
                          <span className="mt-1 block text-[11px] font-medium text-muted-foreground/80">
                            {item.from && `From ${item.from} · `}
                            {dateFormat.format(new Date(item.date))}
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <p className="border-t border-border bg-muted/40 px-4 py-2.5 text-center text-[11px] text-muted-foreground">
              New messages show up here by themselves.
            </p>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>

      <Dialog.Root open={readingOpen} onOpenChange={setReadingOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[80] bg-navy/50 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
          {reading && (
            <Dialog.Content
              onCloseAutoFocus={(event) => {
                event.preventDefault();
                bell.current?.focus();
              }}
              className="fixed left-1/2 top-1/2 z-[81] flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-lift outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
            >
              <div className="flex items-start gap-3">
                <NotificationIcon item={reading} />
                <div className="min-w-0 flex-1">
                  <Dialog.Title className="break-words font-heading text-lg font-bold leading-snug">{reading.title}</Dialog.Title>
                  {(reading.from || reading.date) && (
                    <p className="mt-1 text-xs font-medium text-muted-foreground">
                      {[reading.from && `From ${reading.from}`, reading.date && dateTimeFormat.format(new Date(reading.date))].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </div>
                <Dialog.Close
                  aria-label="Close"
                  className="-mr-2 -mt-2 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X aria-hidden="true" className="size-5" />
                </Dialog.Close>
              </div>
              <Dialog.Description className="mt-4 min-h-0 overflow-y-auto whitespace-pre-line break-words text-sm leading-relaxed">{reading.body}</Dialog.Description>
              {reading.href && (
                <div className="mt-6 flex justify-end">
                  <Dialog.Close asChild>
                    <Link href={reading.href} className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-white outline-none transition-[filter] hover:brightness-110 focus-visible:ring-2 focus-visible:ring-ring">
                      Go to page
                    </Link>
                  </Dialog.Close>
                </div>
              )}
            </Dialog.Content>
          )}
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
