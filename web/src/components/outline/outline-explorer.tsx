"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { outlinePage, outlineTracks, type OutlineTrackId } from "@/content/outline";
import { useActiveSection } from "@/hooks/use-active-section";
import { getOutlineRows, scrollToSection } from "./outline-rows";
import { OutlineToggle } from "./outline-toggle";
import { OutlineToc } from "./outline-toc";
import { OutlineSteps } from "./outline-steps";

// The interactive part of the Outline page: track toggle, side list with the plane, and the steps.
export function OutlineExplorer() {
  const [trackId, setTrackId] = useState<OutlineTrackId>("basic");
  const reduceMotion = useReducedMotion();

  const track = outlineTracks.find((t) => t.id === trackId) ?? outlineTracks[0];
  const rows = useMemo(() => getOutlineRows(track), [track]);
  const ids = useMemo(() => rows.map((row) => row.id), [rows]);
  const indexOf = useMemo(() => new Map(ids.map((id, i) => [id, i])), [ids]);
  const active = useActiveSection(ids);

  // Links like /outline#ielts-step-01 open the other track first.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id.startsWith("ielts-")) return;
    const frame = requestAnimationFrame(() => {
      setTrackId("ielts");
      setTimeout(() => scrollToSection(id), 400); // after the tracks have changed places
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const continueToIelts = () => {
    setTrackId("ielts");
    // Wait one frame so the new list is on the page, then go back to its top.
    requestAnimationFrame(() => scrollToSection("outline-tracks"));
  };

  return (
    <div id="outline-tracks" className="scroll-mt-24">
      <OutlineToggle
        tracks={outlineTracks}
        value={trackId}
        onChange={setTrackId}
        label={outlinePage.toggleLabel}
      />

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={track.id}
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{ duration: reduceMotion ? 0 : 0.3, ease: "easeOut" }}
        >
          {/* Track intro */}
          <div className="mx-auto mt-14 max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {track.title}
            </h2>
            <p className="mt-3 text-white/70">{track.description}</p>
            <ul className="mt-5 flex flex-wrap justify-center gap-2">
              {track.facts.map((fact) => (
                <li
                  key={fact}
                  className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs font-medium text-white/80"
                >
                  {fact}
                </li>
              ))}
            </ul>
          </div>

          {/* Side list (desktop) + steps */}
          <div className="mt-14 grid gap-12 lg:mt-20 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-16">
            <aside className="hidden lg:block">
              <div className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto px-2 pb-4">
                <OutlineToc title={outlinePage.tocTitle} rows={rows} active={active} />
              </div>
            </aside>

            <OutlineSteps
              track={track}
              indexOf={indexOf}
              active={active}
              lastIndex={rows.length - 1}
              continueLabel={outlinePage.continueLabel}
              startLabel={outlinePage.startLabel}
              onContinue={continueToIelts}
            />
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
