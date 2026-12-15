import Link from "next/link";
import { ArrowRight, Check, Plane } from "lucide-react";
import { Reveal } from "@/components/shared/reveal";
import { Section } from "@/components/shared/section";
import { levelCheck } from "@/content/home";
import { cn } from "@/lib/utils";

// "Find your starting stage": invites visitors to the level check (/level-check).
export function LevelCheckSection() {
  const { preview } = levelCheck;
  const stages = Array.from({ length: preview.total }, (_, i) => i + 1);

  return (
    <Section id="level-check" labelledBy="level-check-title" tone="white" className="relative overflow-hidden">
      {/* Faint grid, like the puzzle section */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(36,73,165,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(36,73,165,0.06)_1px,transparent_1px)] bg-size-[48px_48px] mask-[radial-gradient(ellipse_at_center,black,transparent_75%)]"
      />

      <div className="relative grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
            {levelCheck.eyebrow}
          </p>
          <h2
            id="level-check-title"
            className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
          >
            {levelCheck.title}
            <span className="block bg-linear-to-r from-primary via-indigo-500 to-violet-500 bg-clip-text pb-1 text-transparent">
              {levelCheck.accent}
            </span>
          </h2>
          <p className="mt-4 max-w-xl font-accent text-xl font-medium tracking-wide text-muted-foreground md:text-2xl">
            {levelCheck.description}
          </p>

          <ul className="mt-6 space-y-2.5">
            {levelCheck.points.map((point) => (
              <li key={point} className="flex gap-3 text-foreground">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-secondary text-primary">
                  <Check className="size-3.5" aria-hidden />
                </span>
                {point}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link
              href={levelCheck.cta.href}
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-linear-to-r from-primary to-royal px-7 text-base font-semibold text-white shadow-lift transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-blue"
            >
              {levelCheck.cta.label}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <span className="text-sm text-muted-foreground">{levelCheck.note}</span>
          </div>
        </Reveal>

        {/* Picture: the 12 stages with an example starting point */}
        <Reveal delay={0.15}>
          <div
            aria-hidden
            className="relative overflow-hidden rounded-3xl bg-navy p-6 text-white shadow-lift sm:p-8"
          >
            <div className="absolute -top-24 -right-16 size-64 rounded-full bg-primary/40 blur-3xl" />
            <div className="absolute -bottom-24 -left-16 size-56 rounded-full bg-teal-400/20 blur-3xl" />

            <div className="relative">
              <span className="rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 text-xs font-medium text-white/70">
                {preview.label}
              </span>
              <p className="mt-5 text-white/70">{preview.result}</p>
              <p className="font-heading text-3xl font-extrabold tracking-tight">
                Stage {String(preview.stage).padStart(2, "0")}
              </p>

              <ol className="mt-6 grid grid-cols-6 gap-2 sm:gap-3">
                {stages.map((stage) => {
                  const before = stage < preview.stage;
                  const here = stage === preview.stage;
                  return (
                    <li
                      key={stage}
                      className={cn(
                        "relative grid aspect-square place-items-center rounded-xl text-sm font-semibold ring-1",
                        before && "bg-white/[0.04] text-white/35 ring-white/10",
                        here &&
                          "bg-linear-to-br from-primary to-indigo-500 text-white ring-white/40 shadow-[0_0_24px_rgba(120,149,232,0.6)]",
                        !before && !here && "bg-white/[0.08] text-white/80 ring-white/15",
                      )}
                    >
                      {here ? <Plane className="size-4 rotate-45 fill-white" /> : stage}
                    </li>
                  );
                })}
              </ol>

              <div className="mt-6 flex items-center gap-4 text-xs text-white/60">
                <span className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-white/[0.06] ring-1 ring-white/15" />
                  Already known
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-primary" />
                  Start here
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-sm bg-white/25" />
                  Next stages
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}