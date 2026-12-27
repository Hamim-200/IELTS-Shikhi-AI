"use client";

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { Plane } from "lucide-react";
import { gap, type GapProblem } from "@/content/home";
import { cn } from "@/lib/utils";
import { BAND, CONTENT, PIECE, RING, SLOTS, STEP, VIEW } from "@/components/sections/puzzle-geometry";

const INK = "#101c3d";
const LIFT = "-5.3%"; // the middle piece hovers this far above its gap, as if being placed
const TILT = -3; // and is tilted a little
const ENTER_STEPS = 4; // the wheel rolls in by this many pieces
const LOWER_S = 0.18; // the middle piece goes back into the wheel before it turns
const TOUR_MS = 5000;
const SHADOW = 26; // how far the wheel's shadow reaches
const SHADOW_END = BAND.outer + SHADOW;
const VIEW_BOX = `0 0 ${VIEW.width} ${VIEW.height}`;
/** Where the whole ring is, most of it below the visible part. */
const WHEEL_PLACE = {
  left: `${((RING.cx - BAND.outer) / VIEW.width) * 100}%`,
  top: `${((RING.cy - BAND.outer) / VIEW.height) * 100}%`,
  width: `${((BAND.outer * 2) / VIEW.width) * 100}%`,
  aspectRatio: "1",
};

// Around the wheel, starting in the middle: IELTS Shikhi AI, the three problems on its right, then the three on its left.
type Item = { id: string; title: string; answer: string; problem?: GapProblem };
const toItem = (problem: GapProblem): Item => ({ id: problem.id, title: problem.title, answer: problem.solution, problem });
const items: Item[] = [
  { id: "bridge", title: `${gap.bridge.title} ${gap.bridge.subtitle}`, answer: gap.bridge.text },
  ...gap.problems.slice(3).map(toItem),
  ...gap.problems.slice(0, 3).map(toItem),
];

const wrap = (value: number, size: number) => ((value % size) + size) % size;
const itemAt = (slot: number) => items[wrap(slot, items.length)];
/** How many places a slot is from the middle: negative on the left, positive on the right. */
const fromMiddle = (slot: number, turn: number) => wrap(slot - turn + (SLOTS - 1) / 2, SLOTS) - (SLOTS - 1) / 2;

// The big puzzle wheel for large screens. Click a piece and the wheel rolls until it is in the middle.
// There it rises out of the wheel, and its answer shows below. Until the first click, the wheel moves on by itself.
export function GapPuzzle() {
  const uid = useId().replace(/:/g, "");
  const reduceMotion = useReducedMotion() ?? false;
  const wrapRef = useRef<HTMLDivElement>(null);
  const entered = useInView(wrapRef, { once: true, amount: 0.3 });
  const onScreen = useInView(wrapRef, { amount: 0.3 });

  /** How many pieces the wheel has turned. It keeps counting up or down, so it never spins back. */
  const [turn, setTurn] = useState(0);
  const [phase, setPhase] = useState<"turning" | "lifted" | "lowering">("turning");
  const [touched, setTouched] = useState(false); // someone chose a piece: the tour is over
  const [resting, setResting] = useState(false); // mouse or focus on the wheel: the tour waits

  const position = useMotionValue(-ENTER_STEPS);
  const rotate = useTransform(position, (value) => -value * STEP);

  // Rolls the wheel to the chosen piece, then lifts that piece. A new choice on the way takes over from where the wheel is.
  useEffect(() => {
    if (!entered || phase !== "turning") return;
    const distance = Math.abs(turn - position.get());
    const roll = animate(position, turn, {
      duration: reduceMotion ? 0 : 0.7 + 0.22 * distance,
      ease: [0.45, 0, 0.15, 1],
      onComplete: () => setPhase("lifted"),
    });
    return () => roll.stop();
  }, [entered, phase, turn, position, reduceMotion]);

  // Give the piece a moment to go down first.
  useEffect(() => {
    if (phase !== "lowering") return;
    const timer = setTimeout(() => setPhase("turning"), reduceMotion ? 0 : LOWER_S * 1000);
    return () => clearTimeout(timer);
  }, [phase, reduceMotion]);

  const [lifted, setLifted] = useState(0); // the slot of the piece that is up, while the wheel gets its next one
  const rollTo = useCallback(
    (next: number) => {
      if (next === turn) return;
      if (phase === "lifted") {
        setLifted(turn);
        setPhase("lowering");
      }
      setTurn(next);
    },
    [phase, turn],
  );
  const choose = (slot: number) => {
    setTouched(true);
    rollTo(turn + fromMiddle(slot, turn));
  };

  useEffect(() => {
    if (phase !== "lifted" || touched || resting || !onScreen || reduceMotion) return;
    const timer = setTimeout(() => rollTo(turn + 1), TOUR_MS);
    return () => clearTimeout(timer);
  }, [phase, touched, resting, onScreen, reduceMotion, turn, rollTo]);

  const upSlot = phase === "lifted" ? turn : phase === "lowering" ? lifted : null;
  const chosen = itemAt(turn);

  return (
    <div
      ref={wrapRef}
      className="relative left-1/2 mt-10 hidden w-[min(100vw,1360px)] -translate-x-1/2 lg:block"
      onMouseEnter={() => setResting(true)}
      onMouseLeave={() => setResting(false)}
      onFocus={() => setResting(true)}
      onBlur={() => setResting(false)}
    >
      {/* The wheel and the piece in the middle are layers of their own. The browser turns a layer without drawing it again. */}
      <div
        role="group"
        aria-label="A wheel with six common problems when learning English. Choose one to see how IELTS Shikhi AI helps."
        className={cn("group/wheel relative overflow-hidden transition-opacity duration-700 motion-reduce:transition-none", entered ? "opacity-100" : "opacity-0")}
        style={{ aspectRatio: `${VIEW.width} / ${VIEW.height}` }}
      >
        <svg viewBox={VIEW_BOX} aria-hidden="true" className="absolute inset-0 size-full">
          <defs>
            {gap.problems.map((problem) => (
              <linearGradient key={problem.id} id={`${uid}-${problem.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={problem.colors[1]} />
                <stop offset="1" stopColor={problem.colors[0]} />
              </linearGradient>
            ))}
            <linearGradient id={`${uid}-bridge`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#4a6fe3" />
              <stop offset="1" stopColor="#2449a5" />
            </linearGradient>
            <radialGradient id={`${uid}-shadow`} gradientUnits="userSpaceOnUse" cx={RING.cx} cy={RING.cy + 8} r={SHADOW_END}>
              <stop offset={(BAND.inner - SHADOW) / SHADOW_END} stopColor={INK} stopOpacity="0" />
              <stop offset={BAND.inner / SHADOW_END} stopColor={INK} stopOpacity="0.12" />
              <stop offset={BAND.outer / SHADOW_END} stopColor={INK} stopOpacity="0.12" />
              <stop offset="1" stopColor={INK} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* One still shadow for the whole ring. Gradients and strokes, because blur filters make Firefox slow. */}
          <circle cx={RING.cx} cy={RING.cy + 8} r={SHADOW_END} fill={`url(#${uid}-shadow)`} />
          {/* The gap under the piece in the middle */}
          <path d={PIECE} fill="#e9eefb" stroke="#7895e8" strokeWidth={2} strokeDasharray="7 7" />
        </svg>

        <motion.div className="absolute" style={{ ...WHEEL_PLACE, rotate, willChange: phase === "turning" ? "transform" : "auto" }}>
          <svg viewBox={`${RING.cx - BAND.outer} ${RING.cy - BAND.outer} ${BAND.outer * 2} ${BAND.outer * 2}`} className="size-full overflow-visible">
            {Array.from({ length: SLOTS }, (_, slot) => {
              const item = itemAt(slot);
              const away = fromMiddle(slot, turn);
              // The other pieces are below the page, or are a second copy at the edge.
              const reachable = Math.abs(away) <= 3;
              // The piece in the middle is drawn again below, on top. This one only keeps the keyboard's place.
              const up = upSlot !== null && wrap(upSlot, SLOTS) === slot;
              return (
                <g key={slot} transform={`rotate(${slot * STEP} ${RING.cx} ${RING.cy})`} {...(up && { "data-up": true, opacity: 0 })}>
                  <g
                    {...(reachable
                      ? {
                          role: "button",
                          tabIndex: 0,
                          "aria-label": item.title,
                          onKeyDown: (event: KeyboardEvent) => {
                            if (event.key !== "Enter" && event.key !== " ") return;
                            event.preventDefault();
                            choose(slot);
                          },
                        }
                      : { "aria-hidden": true })}
                    onClick={() => choose(slot)}
                    className="group cursor-pointer outline-none"
                  >
                    <PieceFace item={item} uid={uid} />
                  </g>
                </g>
              );
            })}
          </svg>
        </motion.div>

        {/* The piece in the middle, up and floating a little */}
        {upSlot !== null && (
          <motion.div
            key={upSlot}
            className="pointer-events-none absolute inset-0"
            style={{ transformOrigin: "50% 41%" }}
            initial={{ y: "0%", rotate: 0 }}
            animate={phase === "lifted" ? { y: LIFT, rotate: TILT } : { y: "0%", rotate: 0 }}
            transition={reduceMotion ? { duration: 0 } : phase === "lifted" ? { type: "spring", stiffness: 170, damping: 13 } : { duration: LOWER_S, ease: "easeIn" }}
          >
            <motion.div
              className="absolute inset-0"
              animate={reduceMotion || phase !== "lifted" ? { y: "0%" } : { y: ["0%", "-1.25%", "0%"] }}
              transition={phase === "lifted" ? { duration: 3.4, repeat: Infinity, ease: "easeInOut", delay: 0.8 } : { duration: LOWER_S }}
            >
              <svg viewBox={VIEW_BOX} aria-hidden="true" className="size-full">
                {[6, 16, 28, 42].map((width) => (
                  <path key={width} d={PIECE} transform="translate(0 14)" fill={INK} fillOpacity={0.05} stroke={INK} strokeOpacity={0.045} strokeWidth={width} strokeLinejoin="round" />
                ))}
                <PieceFace item={itemAt(upSlot)} uid={uid} className="group-has-[[data-up]_:focus-visible]/wheel:stroke-primary" />
              </svg>
            </motion.div>
          </motion.div>
        )}
      </div>

      {/* Soft fades so the wheel melts into the page at the edges and bottom */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-linear-to-r from-card to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-linear-to-l from-card to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-card to-transparent" />

      {/* The answer, inside the arc. All of them stay on the page and crossfade, so nothing jumps. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[2%] mx-auto w-[42%] text-center">
        {/* Read out only what someone chose, not every step of the tour. */}
        <p className="sr-only" aria-live="polite">{touched ? `${chosen.title}. ${chosen.answer}` : ""}</p>
        <div aria-hidden="true" className="relative min-h-36">
          {items.map((item) => {
            const on = phase === "lifted" && item.id === chosen.id;
            return (
              <div
                key={item.id}
                className={cn(
                  "absolute inset-x-0 top-0 ease-out motion-reduce:translate-y-0 motion-reduce:transition-none",
                  on ? "translate-y-0 opacity-100 transition-[opacity,transform] duration-400" : "translate-y-3 opacity-0 transition-[opacity,transform] duration-150",
                )}
              >
                <p className="font-heading text-base font-bold text-primary">{item.title}</p>
                <p className="mt-1.5 font-accent text-xl font-medium tracking-wide text-foreground md:text-2xl">{item.answer}</p>
                {!touched && <p className="mt-2 text-sm text-muted-foreground">{gap.hint}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** One piece as if it sat at the top of the ring: its shape, icon and words. */
function PieceFace({ item, uid, className }: { item: Item; uid: string; className?: string }) {
  const { problem } = item;
  const Icon = problem?.icon ?? Plane;
  const top = problem ? CONTENT.iconTop : CONTENT.iconTop - 6;
  return (
    <>
      <path
        d={PIECE}
        fill={`url(#${uid}-${item.id})`}
        strokeLinejoin="round"
        className={cn("stroke-white stroke-3 transition-[filter] group-hover:brightness-95 group-focus-visible:stroke-primary group-focus-visible:stroke-4", className)}
      />
      <Icon x={RING.cx - CONTENT.iconSize / 2} y={top} width={CONTENT.iconSize} height={CONTENT.iconSize} stroke={problem ? INK : "#ffffff"} strokeWidth={1.7} />
      {problem ? (
        problem.lines.map((line, index) => (
          <text key={line} x={RING.cx} y={CONTENT.textTop + index * CONTENT.lineHeight} textAnchor="middle" fontSize={19} fontWeight={700} fill={INK} className="font-heading">
            {line}
          </text>
        ))
      ) : (
        <>
          <text x={RING.cx} y={CONTENT.textTop + 14} textAnchor="middle" fontSize={36} fontWeight={800} fill="#ffffff" className="font-heading">{gap.bridge.title}</text>
          <text x={RING.cx} y={CONTENT.textTop + 46} textAnchor="middle" fontSize={23} fontWeight={700} fill="#dbe4ff" className="font-heading">{gap.bridge.subtitle}</text>
        </>
      )}
    </>
  );
}
