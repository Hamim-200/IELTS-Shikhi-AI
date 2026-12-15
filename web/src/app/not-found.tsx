import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Plane } from "lucide-react";

export const metadata: Metadata = {
  title: "Page not found",
};

// Shown for any address that does not exist. The navbar and footer come from app/layout.tsx.
export default function NotFound() {
  return (
    <main
      id="main-content"
      className="relative isolate flex min-h-[80vh] flex-1 flex-col items-center justify-center overflow-hidden bg-navy px-4 pb-20 pt-32 text-center text-white"
    >
      {/* Glow, dot grid and a dashed route the plane lost */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 left-1/2 h-[480px] w-[760px] -translate-x-1/2 rounded-full bg-primary/30 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] bg-size-[24px_24px] mask-[radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      </div>

      <div aria-hidden className="relative">
        <p className="bg-linear-to-b from-white/90 to-white/10 bg-clip-text font-heading text-[7rem] leading-none font-extrabold tracking-tighter text-transparent sm:text-[10rem]">
          404
        </p>
        <svg
          className="absolute -top-6 left-1/2 h-16 w-72 -translate-x-1/2 sm:w-96"
          viewBox="0 0 400 60"
          fill="none"
        >
          <path d="M10 50 C 120 0, 260 0, 360 30" stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeDasharray="4 7" />
        </svg>
        <Plane className="absolute -top-4 right-2 size-7 rotate-[70deg] fill-white text-white drop-shadow-[0_0_10px_rgba(120,149,232,0.9)] sm:right-0" />
      </div>

      <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
        This page flew off course
      </h1>
      <p className="mt-3 max-w-md font-accent text-xl tracking-wide text-white/70">
        The link may be old, or the address may have a typo. Let&apos;s get you back on route.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-7 text-base font-semibold text-navy transition-colors hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-blue"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to home
        </Link>
        <Link
          href="/outline"
          className="inline-flex h-12 items-center justify-center rounded-full border border-white/25 px-7 text-base font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-blue"
        >
          See the outline
        </Link>
      </div>
    </main>
  );
}