"use client";

import { useRef, useState, type PointerEvent } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { Check } from "lucide-react";
import { Reveal } from "@/components/shared/reveal";
import { features, type Feature } from "@/content/home";
import { cn } from "@/lib/utils";

const items = features.items;
const CARD_HEIGHT = 280; // px
const PEEK = 40; // px of each earlier card that shows above the front card
const SCROLL_PER_ITEM = 40; // vh of scrolling for each feature: one scroll gesture moves one card

const cardStyle =
  "group relative overflow-hidden rounded-3xl text-white shadow-[0_30px_60px_-24px_rgba(16,28,61,0.55)] ring-1 ring-white/15";

// A dark base with two soft glows, which looks richer than a plain two-color gradient.
function paletteBackground([base, glowA, glowB]: Feature["palette"]) {
  return `radial-gradient(110% 85% at 0% 0%, ${glowA} 0%, transparent 55%), radial-gradient(90% 70% at 100% 100%, ${glowB} 0%, transparent 55%), ${base}`;
}

// Moves a soft light across the card, following the mouse.
function followPointer(event: PointerEvent<HTMLElement>) {
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--mx", `${event.clientX - box.left}px`);
  event.currentTarget.style.setProperty("--my", `${event.clientY - box.top}px`);
}

function CardEffects() {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/30 via-transparent to-transparent"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(220px circle at var(--mx, 50%) var(--my, 30%), rgba(255,255,255,0.22), transparent 65%)",
        }}
      />
    </>
  );
}

function Bullets({ points, className }: { points: string[]; className?: string }) {
  return (
    <ul className={cn("space-y-2.5", className)}>
      {points.map((point) => (
        <li key={point} className="flex items-start gap-2.5 text-sm leading-snug text-white/90">
          <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-white/20">
            <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
          </span>
          {point}
        </li>
      ))}
    </ul>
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
        {items.map((item, index) => (
          <li key={item.id}>
            <Reveal delay={index * 0.05} className="h-full">
              <article
                onPointerMove={followPointer}
                className={cn(cardStyle, "flex h-full flex-col p-6")}
                style={{ background: paletteBackground(item.palette) }}
              >
                <CardEffects />
                <p className="relative font-heading text-sm font-bold text-highlight">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="relative mt-1 font-heading text-xl font-semibold">{item.title}</h3>
                <Bullets points={item.points} className="relative mt-4" />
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

  // Jump to a card by scrolling to the middle of its part of the page.
  const goTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const distance = track.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: top + ((index + 0.5) / items.length) * distance,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  const spring = reduceMotion ? { duration: 0 } : { type: "spring" as const, stiffness: 170, damping: 22 };

  return (
    <section id="features" className="relative bg-background">
      {/* Large screens: pinned scroll story */}
      <div
        ref={trackRef}
        className="relative hidden lg:block"
        style={{ height: `calc(100vh + ${items.length * SCROLL_PER_ITEM}vh)` }}
      >
        <div className="sticky top-0 flex h-screen min-h-[640px] flex-col justify-center overflow-hidden pt-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(49,88,200,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(49,88,200,0.06)_1px,transparent_1px)] [background-size:96px_96px] [mask-image:radial-gradient(70%_70%_at_50%_50%,black,transparent)]"
          />

          <div className="relative mx-auto w-full max-w-6xl px-6">
            <Heading id="features-heading" />

            <div className="mt-10 grid grid-cols-[1fr_minmax(0,420px)_32px] items-center gap-12">
              {/* Left: the number and statement for the front card */}
              <div className="min-h-44">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={active}
                    initial={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: reduceMotion ? 0 : -16 }}
                    transition={{ duration: reduceMotion ? 0 : 0.2 }}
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
                      onPointerMove={followPointer}
                      onClick={() => rel < 0 && goTo(index)}
                      style={{
                        zIndex: index,
                        height: CARD_HEIGHT,
                        background: paletteBackground(item.palette),
                      }}
                      className={cn(cardStyle, "absolute inset-x-0 bottom-0 p-6", rel < 0 && "cursor-pointer")}
                    >
                      <CardEffects />
                      <h3 className="relative font-heading text-xl font-semibold leading-tight">
                        {item.title}
                      </h3>
                      <motion.div
                        animate={{ opacity: rel === 0 ? 1 : 0, y: rel === 0 ? 0 : 12 }}
                        transition={reduceMotion ? { duration: 0 } : { duration: 0.3, delay: rel === 0 ? 0.1 : 0 }}
                        className="relative mt-5"
                      >
                        <Bullets points={item.points} />
                      </motion.div>
                    </motion.article>
                  );
                })}
              </div>

              {/* Right: progress line with a clickable dot for each feature */}
              <div className="relative h-[calc(100%-1rem)] self-stretch">
                <div aria-hidden="true" className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-border" />
                <motion.div
                  aria-hidden="true"
                  style={{ scaleY: scrollYProgress }}
                  className="absolute left-1/2 top-0 h-full w-px origin-top -translate-x-1/2 bg-highlight"
                />
                <ol className="relative flex h-full flex-col justify-between">
                  {items.map((item, index) => (
                    <li key={item.id} className="mx-auto">
                      <button
                        type="button"
                        onClick={() => goTo(index)}
                        aria-label={`Show ${item.title}`}
                        aria-current={index === active}
                        className="group/dot grid size-6 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <span
                          className={cn(
                            "size-2.5 rounded-full transition-all duration-300 group-hover/dot:scale-150",
                            index <= active ? "bg-highlight" : "bg-border",
                          )}
                        />
                      </button>
                    </li>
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