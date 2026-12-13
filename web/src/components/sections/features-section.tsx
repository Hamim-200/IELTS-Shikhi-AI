"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { Reveal } from "@/components/shared/reveal";
import { features, type Feature } from "@/content/home";
import { cn } from "@/lib/utils";

const items = features.items;
const CARD_HEIGHT = 340; // px
const PEEK = 48; // px of each earlier card that shows above the front card
const SCROLL_PER_ITEM = 70; // vh of scrolling for each feature

const cardStyle =
  "relative overflow-hidden rounded-3xl bg-linear-to-br text-white shadow-[0_30px_60px_-24px_rgba(16,28,61,0.55)] ring-1 ring-white/15";

function SoonBadge() {
  return (
    <span className="ml-2 inline-block rounded-full bg-highlight px-2 py-0.5 align-middle text-[11px] font-semibold text-highlight-foreground">
      Coming soon
    </span>
  );
}

// A soft shine in the corner of every card.
function Shine() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-white/15 blur-3xl"
    />
  );
}

function Heading({ id }: { id: string }) {
  return (
    <div className="text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
        {features.eyebrow}
      </p>
      <h2
        id={id}
        className="mt-3 font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
      >
        {features.lead}{" "}
        <span className="bg-linear-to-r from-primary via-indigo-500 to-violet-500 bg-clip-text text-transparent">
          {features.accent}
        </span>
      </h2>
    </div>
  );
}

// Small screens: a plain list of cards.
function FeatureList() {
  return (
    <div className="px-4 py-16 sm:px-6 lg:hidden">
      <Heading id="features-heading-small" />
      <ol className="mx-auto mt-10 grid max-w-3xl gap-5 sm:grid-cols-2">
        {items.map((item: Feature, index) => (
          <li key={item.id}>
            <Reveal delay={index * 0.05} className="h-full">
              <article className={cn(cardStyle, "flex h-full min-h-56 flex-col p-6", item.gradient)}>
                <Shine />
                <p className="relative font-heading text-sm font-bold text-highlight">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="relative mt-2 font-heading text-xl font-semibold">
                  {item.title}
                  {item.soon && <SoonBadge />}
                </h3>
                <p className="relative mt-3 text-sm leading-relaxed text-white/90">{item.description}</p>
              </article>
            </Reveal>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function FeaturesSection() {
  const reduceMotion = useReducedMotion() ?? false;
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  // The page scrolls while the section stays pinned. Scroll progress picks the front card.
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    const next = Math.min(items.length - 1, Math.max(0, Math.floor(progress * items.length)));
    setActive((current) => (current === next ? current : next));
  });

  const spring = reduceMotion ? { duration: 0 } : { type: "spring" as const, stiffness: 150, damping: 22 };

  return (
    <section id="features" className="relative bg-background">
      {/* Large screens: pinned scroll story */}
      <div
        ref={trackRef}
        className="relative hidden lg:block"
        style={{ height: `calc(100vh + ${items.length * SCROLL_PER_ITEM}vh)` }}
      >
        <div className="sticky top-0 flex h-screen min-h-[700px] flex-col justify-center overflow-hidden pt-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(49,88,200,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(49,88,200,0.06)_1px,transparent_1px)] [background-size:96px_96px] [mask-image:radial-gradient(70%_70%_at_50%_50%,black,transparent)]"
          />

          <div className="relative mx-auto w-full max-w-6xl px-6">
            <Heading id="features-heading" />

            <div className="mt-10 grid grid-cols-[1fr_minmax(0,520px)_24px] items-center gap-12">
              {/* Left: the number and statement for the front card */}
              <div className="min-h-48">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={active}
                    initial={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: reduceMotion ? 0 : -16 }}
                    transition={{ duration: reduceMotion ? 0 : 0.25 }}
                  >
                    <p className="font-heading text-6xl font-extrabold text-highlight">
                      {String(active + 1).padStart(2, "0")}
                    </p>
                    <p className="mt-4 max-w-sm font-heading text-3xl font-bold leading-tight text-foreground">
                      {items[active].statement}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Middle: the stack of cards */}
              <div className="relative" style={{ height: CARD_HEIGHT + PEEK * 4 }}>
                {items.map((item, index) => {
                  const rel = index - active; // below 0: behind the front card, above 0: not shown yet
                  return (
                    <motion.article
                      key={item.id}
                      initial={false}
                      animate={{
                        y: rel > 0 ? CARD_HEIGHT * 0.6 : rel * PEEK,
                        scale: rel < 0 ? 1 + rel * 0.04 : 1,
                        opacity: rel > 0 || rel < -4 ? 0 : 1,
                      }}
                      transition={spring}
                      style={{ zIndex: index, height: CARD_HEIGHT }}
                      className={cn(cardStyle, "absolute inset-x-0 bottom-0 p-7", item.gradient)}
                    >
                      <Shine />
                      <h3 className="relative font-heading text-2xl font-semibold leading-tight">
                        {item.title}
                        {item.soon && <SoonBadge />}
                      </h3>
                      <motion.p
                        animate={{ opacity: rel === 0 ? 1 : 0, y: rel === 0 ? 0 : 12 }}
                        transition={reduceMotion ? { duration: 0 } : { duration: 0.35, delay: rel === 0 ? 0.15 : 0 }}
                        className="absolute inset-x-7 bottom-7 text-[15px] leading-relaxed text-white/90"
                      >
                        {item.description}
                      </motion.p>
                    </motion.article>
                  );
                })}
              </div>

              {/* Right: progress line with a dot for each feature */}
              <div className="relative h-[calc(100%-1rem)] self-stretch" aria-hidden="true">
                <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-border" />
                <motion.div
                  style={{ scaleY: scrollYProgress }}
                  className="absolute left-1/2 top-0 h-full w-px origin-top -translate-x-1/2 bg-highlight"
                />
                <ol className="relative flex h-full flex-col justify-between">
                  {items.map((item, index) => (
                    <li
                      key={item.id}
                      className={cn(
                        "mx-auto size-2.5 rounded-full transition-colors duration-300",
                        index <= active ? "bg-highlight" : "bg-border",
                      )}
                    />
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>

      <FeatureList />
    </section>
  );
}