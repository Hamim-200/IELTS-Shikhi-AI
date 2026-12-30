"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import type { Role } from "@/lib/auth/roles";
import { classState, type LiveClass } from "@/lib/live-classes/types";

// Today's live classes and a clock, for the whole dashboard. The clock runs in the browser,
// so "Live now" appears the moment a class starts, without reloading the page.

const LiveContext = createContext<{ classes: LiveClass[]; now: number }>({ classes: [], now: 0 });
const TICK = 5_000;

export function LiveProvider({ classes, serverNow, role, children }: { classes: LiveClass[]; serverNow: number; role: Role; children: ReactNode }) {
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, TICK);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, []);

  // One pop-up for each class that is on, once per tab.
  useEffect(() => {
    if (role === "admin") return;
    for (const item of classes) {
      const key = `live-seen-${item.id}-${item.startsAt}`;
      if (classState(item, now) !== "live" || sessionStorage.getItem(key)) continue;
      sessionStorage.setItem(key, "1");
      toast(`Live now: ${item.title}`, {
        id: key,
        duration: 20_000,
        description: role === "teacher" ? "Your class has started." : `${item.teacher.name} is teaching.`,
        action: { label: role === "teacher" ? "Start" : "Join", onClick: () => window.open(item.link, "_blank", "noopener,noreferrer") },
      });
    }
  }, [classes, now, role]);

  return <LiveContext.Provider value={{ classes, now }}>{children}</LiveContext.Provider>;
}

/** The clock, and today's classes split by what is on now. */
export function useLive() {
  const { classes, now } = useContext(LiveContext);
  return {
    now,
    live: classes.filter((item) => classState(item, now) === "live"),
    next: classes.find((item) => classState(item, now) === "coming"),
  };
}
