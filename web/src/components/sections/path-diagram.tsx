"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { choosePath, type TrackId } from "@/content/home";
import {
  PathConnectors,
  TIMING,
  type Geometry,
  type Point,
} from "@/components/sections/path-connectors";
import { FoundationCard, GoalNode, StartNode, TrackCard } from "@/components/sections/path-cards";

// Position of an element inside the diagram. We use offsetLeft/offsetTop instead of
// getBoundingClientRect so the entrance animation (which moves elements) cannot throw it off.
function positionIn(wrap: HTMLElement, el: HTMLElement) {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== wrap) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

// A short vertical line used on small screens, where the drawn connectors are hidden.
function Stem({ show, delay, reduce, className }: { show: boolean; delay: number; reduce: boolean; className: string }) {
  return (
    <div className={className}>
      <motion.span
        className="block size-full origin-top bg-linear-to-b from-soft-blue to-indigo-400"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: show ? 1 : 0 }}
        transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : delay }}
      />
    </div>
  );
}

export function PathDiagram() {
  const reduce = useReducedMotion() ?? false;
  const wrapRef = useRef<HTMLDivElement>(null);
  const startRef = useRef<HTMLDivElement>(null);
  const foundationRef = useRef<HTMLDivElement>(null);
  const basicRef = useRef<HTMLDivElement>(null);
  const ieltsRef = useRef<HTMLDivElement>(null);
  const goalRef = useRef<HTMLDivElement>(null);

  const inView = useInView(wrapRef, { once: true, amount: 0.1 });
  const [geo, setGeo] = useState<Geometry | null>(null);
  const [active, setActive] = useState<TrackId | null>(null);
  const [pulsing, setPulsing] = useState(false);

  // Measure the cards so the lines can connect them exactly. Only on large screens.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const desktop = window.matchMedia("(min-width: 1024px)");

    const measure = () => {
      const start = startRef.current;
      const foundation = foundationRef.current;
      const basic = basicRef.current;
      const ielts = ieltsRef.current;
      const goal = goalRef.current;
      if (!desktop.matches || !start || !foundation || !basic || !ielts || !goal) {
        setGeo(null);
        return;
      }
      const s = positionIn(wrap, start);
      const f = positionIn(wrap, foundation);
      const b = positionIn(wrap, basic);
      const i = positionIn(wrap, ielts);
      const g = positionIn(wrap, goal);
      const topCenter = (r: { x: number; y: number; w: number }): Point => ({ x: r.x + r.w / 2, y: r.y });
      const bottomCenter = (r: { x: number; y: number; w: number; h: number }): Point => ({
        x: r.x + r.w / 2,
        y: r.y + r.h,
      });
      setGeo({
        width: wrap.offsetWidth,
        height: wrap.offsetHeight,
        startBottom: bottomCenter(s),
        foundationTop: topCenter(f),
        foundationBottom: bottomCenter(f),
        tracksTop: { basic: topCenter(b), ielts: topCenter(i) },
        tracksBottom: { basic: bottomCenter(b), ielts: bottomCenter(i) },
        goalTop: topCenter(g),
      });
    };

    // The observer runs once at the start and again whenever the size changes.
    const observer = new ResizeObserver(measure);
    observer.observe(wrap);
    desktop.addEventListener("change", measure);
    return () => {
      observer.disconnect();
      desktop.removeEventListener("change", measure);
    };
  }, []);

  // Start the traveling dots after the lines have finished drawing.
  useEffect(() => {
    if (!inView || reduce) return;
    const timer = setTimeout(() => setPulsing(true), TIMING.desktop.pulsesAt * 1000);
    return () => clearTimeout(timer);
  }, [inView, reduce]);

  // Text and card data come from the content file. Timing depends on the screen size.
  const { startLabel, chooseLabel, foundation, goal } = choosePath;
  const [basic, ielts] = choosePath.tracks;
  const delays = geo ? TIMING.desktop : TIMING.compact;

  return (
    <div ref={wrapRef} className="relative mt-14">
      {geo && <PathConnectors geo={geo} show={inView} pulsing={pulsing} active={active} />}

      <div className="flex justify-center">
        <StartNode ref={startRef} label={startLabel} show={inView} delay={0} reduce={reduce} />
      </div>

      <Stem show={inView} delay={0.2} reduce={reduce} className="mx-auto h-12 w-px lg:h-16 [&>span]:lg:hidden" />

      <FoundationCard
        ref={foundationRef}
        title={foundation.title}
        badge={foundation.badge}
        steps={foundation.steps}
        show={inView}
        delay={delays.foundation}
        reduce={reduce}
      />

      {/* Between the foundation and the tracks: a label on small screens, space for the lines on large ones */}
      <div className="flex flex-col items-center lg:h-20">
        <div className="flex flex-col items-center lg:hidden">
          <Stem show={inView} delay={0.5} reduce={reduce} className="h-8 w-px" />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-white/70">
            {chooseLabel}
            <ChevronDown className="size-3.5" aria-hidden="true" />
          </span>
          <Stem show={inView} delay={0.6} reduce={reduce} className="h-8 w-px" />
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:gap-6">
        <TrackCard
          ref={basicRef}
          track={basic}
          onActiveChange={setActive}
          show={inView}
          delay={delays.tracks[0]}
          reduce={reduce}
        />
        <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-wider text-white/40 lg:hidden" aria-hidden="true">
          <span className="h-px flex-1 bg-white/10" />
          or
          <span className="h-px flex-1 bg-white/10" />
        </div>
        <TrackCard
          ref={ieltsRef}
          track={ielts}
          onActiveChange={setActive}
          show={inView}
          delay={delays.tracks[1]}
          reduce={reduce}
        />
      </div>

      <Stem show={inView} delay={delays.goal - 0.3} reduce={reduce} className="mx-auto h-10 w-px lg:h-20 [&>span]:lg:hidden" />

      <div className="flex justify-center">
        <GoalNode
          ref={goalRef}
          title={goal.title}
          text={goal.text}
          show={inView}
          delay={delays.goal}
          reduce={reduce}
        />
      </div>
    </div>
  );
}