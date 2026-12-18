"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Reloads the page data every few seconds, a limited number of times.
// Used on the payment page while the webhook switches the plan on.
export function AutoRefresh({ everyMs = 3000, times = 10 }: { everyMs?: number; times?: number }) {
  const router = useRouter();
  useEffect(() => {
    let count = 0;
    const timer = window.setInterval(() => {
      count += 1;
      router.refresh();
      if (count >= times) window.clearInterval(timer);
    }, everyMs);
    return () => window.clearInterval(timer);
  }, [router, everyMs, times]);
  return null;
}
