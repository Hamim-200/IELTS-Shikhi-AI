import { GapCards } from "@/components/sections/gap-cards";
import { GapPuzzle } from "@/components/sections/gap-puzzle";
import { Scribble } from "@/components/shared/scribble";
import { Section } from "@/components/shared/section";
import { gap } from "@/content/home";

// A faint grid, a few soft squares and a curved navy edge that flows down from the hero.
function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(49,88,200,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(49,88,200,0.07)_1px,transparent_1px)] [background-size:96px_96px] [mask-image:radial-gradient(75%_70%_at_50%_45%,black,transparent)]" />
      <div className="absolute inset-x-0 top-0 h-72 bg-[radial-gradient(50%_100%_at_50%_0%,rgba(120,149,232,0.2),transparent)]" />
      <span className="absolute left-[10%] top-[16%] size-10 rounded-sm bg-primary/[0.07]" />
      <span className="absolute right-[14%] top-[30%] size-10 rounded-sm bg-primary/[0.07]" />
      <span className="absolute bottom-[22%] left-[28%] size-10 rounded-sm bg-primary/[0.05]" />
      <svg
        viewBox="0 0 1440 48"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 h-8 w-full text-navy sm:h-12"
      >
        <path fill="currentColor" d="M0 0H1440V8C1100 56 340 56 0 8Z" />
      </svg>
    </div>
  );
}

export function GapSection() {
  return (
    <Section
      id="why"
      labelledBy="gap-heading"
      tone="white"
      className="relative isolate overflow-hidden pt-24 sm:pt-28 lg:pt-32"
    >
      <Backdrop />

      <h2 id="gap-heading" className="mx-auto max-w-3xl text-center">
        <span className="block font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {gap.lead}
        </span>
        <span className="relative mt-3 inline-block bg-linear-to-r from-primary via-indigo-500 to-violet-500 bg-clip-text pb-2 font-heading text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl lg:text-5xl">
          {gap.accent}
          <Scribble className="absolute -bottom-1 left-[6%] h-3 w-[88%] text-indigo-500" />
        </span>
      </h2>

      <GapPuzzle />
      <GapCards />
    </Section>
  );
}