"use client";

import { Suspense, type ReactNode } from "react";
import { usePathname } from "next/navigation";

// Pages that use the whole screen and have their own top bar,
// so the site navbar and footer are hidden there.
const FULL_SCREEN_PAGES = ["/login", "/register", "/forgot-password", "/reset-password", "/complete-profile", "/dashboard"];

export function isFullScreenPage(pathname: string) {
  return FULL_SCREEN_PAGES.some((page) => pathname === page || pathname.startsWith(`${page}/`));
}

/** Shows its children (the navbar or footer) everywhere except the full-screen pages. */
export function SiteChrome({ children }: { children: ReactNode }) {
  // Suspense lets pages with a changing URL part (like /dashboard/[...slug]) still build ahead of time.
  return (
    <Suspense fallback={null}>
      <ChromeGate>{children}</ChromeGate>
    </Suspense>
  );
}

function ChromeGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return isFullScreenPage(pathname) ? null : children;
}
