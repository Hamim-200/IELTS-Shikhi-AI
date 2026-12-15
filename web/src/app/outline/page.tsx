import type { Metadata } from "next";
import { OutlineExplorer } from "@/components/outline/outline-explorer";
import { outlinePage } from "@/content/outline";

export const metadata: Metadata = {
  title: "Outline",
  description: outlinePage.description,
};

export default function OutlinePage() {
  // The navbar and footer come from app/layout.tsx.
  return (
    <main
      id="main-content"
      className="relative flex-1 overflow-x-clip bg-navy pb-24 pt-28 text-white sm:pt-32"
    >
      {/* Background: soft glows and a faint dot grid, like the homepage dark sections */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-primary/25 blur-3xl" />
        <div className="absolute top-[40%] -left-40 h-[420px] w-[420px] rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="absolute top-[70%] -right-40 h-[420px] w-[420px] rounded-full bg-sky-500/10 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] bg-size-[24px_24px] mask-[linear-gradient(to_bottom,black,transparent_60%)]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <header className="mx-auto max-w-3xl text-center">
          <h1 className="bg-linear-to-r from-indigo-300 via-sky-300 to-teal-300 bg-clip-text pb-1 text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl">
            {outlinePage.title}
          </h1>
          <p className="mt-4 font-accent text-xl font-medium tracking-wide text-white/75 md:text-2xl">
            {outlinePage.description}
          </p>
        </header>

        <div className="mt-12">
          <OutlineExplorer />
        </div>
      </div>
  </main>
  );
}