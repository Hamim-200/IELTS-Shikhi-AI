"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, BookOpen, Headphones, Mic, PenLine } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { heroOrigin, heroRoutes, siteConfig } from "@/config/site";

// The globe is drawn on a canvas and only works in the browser, so it loads on its own.
const HeroGlobe = dynamic(() => import("./hero-globe").then((m) => m.HeroGlobe), {
  ssr: false,
  loading: () => <GlobePlaceholder />,
});

function GlobePlaceholder() {
  return (
    <div className="absolute inset-[10%] rounded-full bg-[radial-gradient(circle_at_35%_30%,#1f3d8f,#0a1330_70%)] opacity-70" />
  );
}

const stars = [
  [8, 22, 2, 0.5],
  [16, 58, 1.5, 0.35],
  [24, 12, 1.5, 0.6],
  [33, 40, 1, 0.4],
  [44, 8, 2, 0.5],
  [58, 16, 1.5, 0.45],
  [67, 6, 1, 0.6],
  [76, 30, 2, 0.4],
  [84, 14, 1.5, 0.55],
  [91, 44, 1.5, 0.35],
  [95, 20, 1, 0.5],
  [4, 46, 1, 0.4],
] as const;

const skills = [
  { name: "Listening", icon: Headphones },
  { name: "Reading", icon: BookOpen },
  { name: "Writing", icon: PenLine },
  { name: "Speaking", icon: Mic },
] as const;

const facts = [
  { value: "4", label: "IELTS skills" },
  { value: "2", label: "Languages" },
  { value: "12", label: "Learning stages" },
] as const;

const delay = (ms: number) => ({ animationDelay: `${ms}ms` });

export function Hero() {
  const [routeIndex, setRouteIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const route = heroRoutes[routeIndex];
  const allFocuses = heroRoutes.map((r) => r.focus).join(", ");

  const swap = reduceMotion
    ? { initial: false as const, exit: { opacity: 0 } }
    : { initial: { opacity: 0, y: 14 }, exit: { opacity: 0, y: -14 } };

  return (
    <section className="relative isolate overflow-hidden bg-navy text-white">
      {/* Background: soft blue glows and a few stars */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(60%_45%_at_50%_0%,rgba(49,88,200,0.38),transparent_70%),radial-gradient(45%_40%_at_50%_72%,rgba(120,149,232,0.2),transparent_70%)]"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        {stars.map(([x, y, r, o], i) => (
          <span
            key={i}
            className="absolute rounded-full bg-white"
            style={{ left: `${x}%`, top: `${y}%`, width: r, height: r, opacity: o }}
          />
        ))}
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-28 sm:px-6 sm:pt-32 lg:pt-36">
        <div className="mx-auto max-w-3xl text-center">
          <h1
            className="animate-rise font-heading text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl"
            style={delay(100)}
          >
            <span className="sr-only">Prepare for IELTS. Practice {allFocuses}.</span>
            <span aria-hidden="true" className="block">
              Prepare for IELTS.
            </span>
            <span aria-hidden="true" className="block">
              Practice{" "}
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={route.focus}
                  initial={swap.initial}
                  animate={{ opacity: 1, y: 0 }}
                  exit={swap.exit}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="inline-block bg-linear-to-r from-soft-blue via-white to-soft-blue bg-clip-text pb-1 text-transparent"
                >
                  {route.focus}
                </motion.span>
              </AnimatePresence>
              .
            </span>
          </h1>

          <p
                       className="animate-rise mx-auto mt-5 max-w-3xl font-accent text-xl font-medium tracking-wide text-white/75 md:text-2xl"
            style={delay(280)}
          >
            Learn English from the very first letter, then train for Listening, Reading,{" "}
            <br className="hidden md:block" />
            Writing and Speaking with clear explanations in Bangla and English.
          </p>

          <div
            className="animate-rise mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
            style={delay(360)}
          >
            <Link
              href={siteConfig.auth.register.href}
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-12 w-full rounded-full bg-white px-7 text-base font-semibold text-navy shadow-lift hover:bg-white/90 sm:w-auto",
              )}
            >
              Get started
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/outline"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-12 w-full rounded-full border-white/20 bg-white/5 px-7 text-base text-white hover:bg-white/10 hover:text-white sm:w-auto",
              )}
            >
              See the learning path
            </Link>
          </div>
        </div>

        {/* Globe with two floating cards (cards show on large screens only) */}
        <div className="animate-fade-in relative mx-auto mt-8 max-w-5xl" style={delay(500)}>
          <div className="relative mx-auto -mb-24 aspect-square w-[min(94vw,620px)] sm:-mb-32 lg:-mb-44">
            <HeroGlobe onRouteChange={setRouteIndex} />
          </div>

          <div className="glass absolute left-0 top-[16%] hidden w-52 p-4 lg:block">
            <p className="flex items-center gap-2 text-xs font-medium text-white/60">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-highlight/70" />
                <span className="relative inline-flex size-2 rounded-full bg-highlight" />
              </span>
              Now flying
            </p>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={route.city}
                initial={swap.initial}
                animate={{ opacity: 1, y: 0 }}
                exit={swap.exit}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="mt-2 flex items-center gap-2 font-heading text-lg font-semibold"
              >
                {heroOrigin.city}
                <ArrowRight className="size-4 text-soft-blue" aria-hidden="true" />
                {route.city}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="glass absolute right-0 top-[40%] hidden w-52 p-4 lg:block">
            <p className="text-xs font-medium text-white/60">Train all four skills</p>
            <ul className="mt-3 grid grid-cols-2 gap-2">
              {skills.map(({ name, icon: Icon }) => (
                <li
                  key={name}
                  className="flex items-center gap-1.5 rounded-lg bg-white/[0.07] px-2 py-1.5 text-xs font-medium text-white/90"
                >
                  <Icon className="size-3.5 shrink-0 text-soft-blue" aria-hidden="true" />
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Fade the cropped bottom of the globe into the page, then a facts bar on top */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-navy to-transparent"
      />
      <div className="animate-rise absolute inset-x-0 bottom-4 z-10 px-4 sm:bottom-8" style={delay(650)}>
        <dl className="glass mx-auto grid max-w-xl grid-cols-3 divide-x divide-white/10 py-3">
          {facts.map((fact) => (
            <div key={fact.label} className="flex flex-col-reverse px-2 text-center">
              <dt className="text-xs text-white/60 sm:text-sm">{fact.label}</dt>
              <dd className="font-heading text-xl font-bold sm:text-2xl">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}