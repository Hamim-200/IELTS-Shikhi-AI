import Link from "next/link";
import { ArrowRight, Plane } from "lucide-react";
import { Reveal } from "@/components/shared/reveal";
import { Section } from "@/components/shared/section";
import { finalCta } from "@/content/home";

// The last band before the footer: one clear ask to get started.
export function FinalCta() {
  return (
    <Section labelledBy="final-cta-title" tone="light">
      <Reveal>
        <div className="relative isolate overflow-hidden rounded-3xl bg-navy px-6 py-14 text-center text-white shadow-lift sm:px-12 sm:py-16 lg:py-20">
          {/* Glows, dot grid and a dotted flight path */}
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -top-32 left-1/2 h-72 w-[38rem] -translate-x-1/2 rounded-full bg-primary/40 blur-3xl" />
            <div className="absolute -bottom-32 -left-20 size-72 rounded-full bg-teal-400/15 blur-3xl" />
            <div className="absolute -right-20 -bottom-32 size-72 rounded-full bg-indigo-500/25 blur-3xl" />
            <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] bg-size-[22px_22px] mask-[radial-gradient(ellipse_at_center,black,transparent_70%)]" />
            <svg className="absolute inset-x-0 top-8 hidden h-24 w-full sm:block" viewBox="0 0 1000 100" preserveAspectRatio="none">
              <path d="M0 90 C 250 10, 750 10, 1000 80" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="2" strokeDasharray="4 8" />
            </svg>
            <Plane className="absolute top-8 right-[14%] hidden size-6 rotate-45 fill-white/80 text-white/80 sm:block" />
          </div>

          <h2 id="final-cta-title" className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            <span className="bg-linear-to-r from-indigo-300 via-sky-300 to-teal-300 bg-clip-text pb-1 text-transparent">
              {finalCta.title}
            </span>
          </h2>
          <p lang="bn" className="mt-4 text-lg font-medium text-white/85 sm:text-xl">
            {finalCta.bangla}
          </p>
          <p className="mx-auto mt-3 max-w-xl font-accent text-lg tracking-wide text-white/65 md:text-xl">
            {finalCta.text}
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href={finalCta.primary.href}
              className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-white px-7 text-base font-semibold text-navy transition-colors hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-blue sm:w-auto"
            >
              {finalCta.primary.label}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <Link
              href={finalCta.secondary.href}
              className="inline-flex h-12 w-full items-center justify-center rounded-full border border-white/25 px-7 text-base font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-soft-blue sm:w-auto"
            >
              {finalCta.secondary.label}
            </Link>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}