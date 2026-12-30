"use client";

import { useEffect, useState } from "react";
import type { DashboardNotification } from "@/lib/dashboard-notifications";
import type { LiveClass } from "@/lib/live-classes/types";

export type DashboardUpdates = { items: DashboardNotification[]; classes: LiveClass[] };

const CHECK_EVERY = 60_000;

/** The page brings the first lists. After that we look for news every minute, and when the tab is opened again. */
export function useLatest(notifications: DashboardNotification[], liveClasses: LiveClass[]): DashboardUpdates {
  const [latest, setLatest] = useState<DashboardUpdates & { from: DashboardNotification[] }>({ from: notifications, items: notifications, classes: liveClasses });
  useEffect(() => {
    let active = true;
    const check = async () => {
      if (document.hidden) return;
      try {
        const response = await fetch("/api/notifications");
        if (!response.ok) return;
        const news = (await response.json()) as DashboardUpdates;
        if (active) setLatest({ from: notifications, ...news });
      } catch {
        // Offline: keep the old lists and try again later.
      }
    };
    const timer = setInterval(check, CHECK_EVERY);
    document.addEventListener("visibilitychange", check);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [notifications]);
  // Newer lists from the page win.
  return latest.from === notifications ? latest : { items: notifications, classes: liveClasses };
}
