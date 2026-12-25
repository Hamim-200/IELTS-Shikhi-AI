import { useCallback, useRef, useState } from "react";
import { tellError } from "@/lib/dialogs";

/** Runs one thing at a time, so a double tap can't send twice, and shows what went wrong. */
export function useTask() {
  const [busy, setBusy] = useState(false);
  const running = useRef(false);
  const run = useCallback(async (job: () => Promise<unknown>) => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    try {
      await job();
    } catch (error) {
      tellError(error);
    } finally {
      running.current = false;
      setBusy(false);
    }
  }, []);
  return { busy, run };
}
