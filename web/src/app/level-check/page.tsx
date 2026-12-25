import type { Metadata } from "next";
import { LevelCheck } from "@/components/level-check/level-check";

export const metadata: Metadata = {
  title: "Find your starting stage",
  description: "A free English level check from A1 to C1 that suggests which stage of IELTS Shikhi AI to start from.",
};

// The navbar and footer come from app/layout.tsx. The questions are in content/level-check.ts.
export default function LevelCheckPage() {
  return (
    <main id="main-content" className="relative min-h-[70vh] flex-1 overflow-hidden bg-navy pb-20 pt-28 text-white sm:pt-32">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-primary/25 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] bg-size-[24px_24px] mask-[linear-gradient(to_bottom,black,transparent_60%)]" />
      </div>
      <div className="relative mx-auto max-w-4xl px-4 sm:px-6"><LevelCheck /></div>
    </main>
  );
}
