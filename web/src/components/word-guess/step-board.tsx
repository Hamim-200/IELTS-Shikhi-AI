"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { FlapBoard } from "@/components/word-guess/flap-board";
import { wordGuessCopy as copy } from "@/content/word-guess";

const steps = copy.learn.steps;

/** The board on the start page. It shows the four steps once, then the visitor can turn it to any step. */
export function StepBoard() {
  const [now, setNow] = useState(0);
  const [touched, setTouched] = useState(false);
  const still = useReducedMotion();

  useEffect(() => {
    if (touched || still || now === steps.length - 1) return;
    const timer = setTimeout(() => setNow(now + 1), 2200);
    return () => clearTimeout(timer);
  }, [now, touched, still]);

  return (
    <div>
      <FlapBoard roll flaps={[...steps[now].board].map((letter) => ({ letter }))} />
      <ol className="mx-auto mt-4 grid max-w-md grid-cols-4 gap-1">
        {steps.map((step, i) => (
          <li key={step.board}>
            <button
              type="button"
              aria-pressed={i === now}
              onClick={() => {
                setTouched(true);
                setNow(i);
              }}
              className={`h-11 w-full rounded-full text-sm font-semibold capitalize outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white ${i === now ? "bg-white text-navy" : "text-white/75 hover:bg-white/10 hover:text-white"}`}
            >
              {step.board}
            </button>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-center text-white/85">{steps[now].text}</p>
    </div>
  );
}
