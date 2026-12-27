"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Shows the newest numbers while a newsletter goes out. */
export function RefreshWhileSending() {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => router.refresh(), 3000);
    return () => clearInterval(timer);
  }, [router]);
  return null;
}
