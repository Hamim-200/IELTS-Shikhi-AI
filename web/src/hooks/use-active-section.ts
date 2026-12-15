"use client";

import { useEffect, useState } from "react";

/**
 * Returns the index of the section the reader has reached.
 * A section counts as reached when its top passes a line at `offset` of the screen height.
 * Used by the Outline page to move the plane along the timeline.
 */
export function useActiveSection(ids: string[], offset = 0.35) {
  const [active, setActive] = useState(0);
  // A string key, so a new array with the same ids does not restart the effect.
  const key = ids.join("|");

  useEffect(() => {
    const list = key ? key.split("|") : [];
    let frame = 0;

    const update = () => {
      frame = 0;
      const line = window.innerHeight * offset;
      let next = 0;
      for (let i = 0; i < list.length; i++) {
        const el = document.getElementById(list[i]);
        if (el && el.getBoundingClientRect().top <= line) next = i;
        else break;
      }
      // At the very bottom of the page, the last section is active even if it is short.
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const lastTop = document.getElementById(list[list.length - 1])?.getBoundingClientRect().top;
      if (atBottom && lastTop !== undefined && lastTop < window.innerHeight) {
        next = list.length - 1;
      }
      setActive(next);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [key, offset]);

  return active;
}
