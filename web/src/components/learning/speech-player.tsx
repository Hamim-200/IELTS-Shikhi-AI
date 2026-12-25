"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Square } from "lucide-react";
import { button, buttonOutline } from "@/components/learning/ui";

// Reads a listening script aloud with the voices built into the browser or Windows,
// so no audio files are needed and it also works without internet.

type Props = {
  script: string;
  /** Mock tests play the recording once, like the real test. */
  once?: boolean;
  onPlayed?: () => void;
  played?: boolean;
};

export function SpeechPlayer({ script, once, onPlayed, played }: Props) {
  const [state, setState] = useState<"idle" | "playing" | "paused">("idle");
  const [line, setLine] = useState(0);
  const [slow, setSlow] = useState(false);
  const [problem, setProblem] = useState("");
  const run = useRef(0); // a new number stops callbacks from an older playback

  const lines = script.split("\n").map((item) => item.trim()).filter(Boolean).map((item) => {
    const match = item.match(/^([A-Z][\w .']{0,24}):\s*(.+)$/);
    return match ? { speaker: match[1], text: match[2] } : { speaker: "", text: item };
  });

  useEffect(() => {
    const stopRun = run;
    window.speechSynthesis?.getVoices(); // starts loading the voices early
    return () => {
      stopRun.current++;
      window.speechSynthesis?.cancel();
    };
  }, []);

  function play() {
    const synth = window.speechSynthesis;
    if (!synth) {
      setProblem("This browser can't read text aloud. Please use Chrome or Edge.");
      return;
    }
    synth.cancel();
    const id = ++run.current;
    const english = synth.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith("en"));
    // Voices stored on the computer first: they work offline.
    const voices = [...english].sort((a, b) => Number(b.localService) - Number(a.localService) || Number(b.lang === "en-GB") - Number(a.lang === "en-GB"));
    const speakers = [...new Set(lines.map((item) => item.speaker))];
    setProblem("");
    setState("playing");
    onPlayed?.();

    const speak = (index: number) => {
      if (run.current !== id) return;
      if (index >= lines.length) {
        setState("idle");
        return;
      }
      setLine(index);
      const who = Math.max(0, speakers.indexOf(lines[index].speaker));
      // Short pieces: Chrome stops long ones after about 15 seconds.
      const pieces = lines[index].text.match(/[^.!?]+[.!?]*/g) ?? [lines[index].text];
      pieces.forEach((piece, n) => {
        const utterance = new SpeechSynthesisUtterance(piece.trim());
        utterance.lang = "en-GB";
        if (voices.length) utterance.voice = voices[who % voices.length];
        // With only one voice, a different pitch still separates the speakers.
        utterance.pitch = voices.length > 1 ? 1 : who % 2 ? 0.8 : 1.15;
        utterance.rate = slow ? 0.8 : 0.95;
        utterance.onerror = (event) => {
          if (run.current !== id || event.error === "canceled" || event.error === "interrupted") return;
          run.current++;
          setState("idle");
          setProblem("The voice couldn't start. Check that your computer has an English voice, then try again.");
        };
        if (n === pieces.length - 1) utterance.onend = () => speak(index + 1);
        synth.speak(utterance);
      });
    };
    speak(0);
  }

  function stop() {
    run.current++;
    window.speechSynthesis.cancel();
    setState("idle");
  }

  const finished = once && played && state === "idle";
  return (
    <div className="rounded-2xl border border-border bg-muted/40 p-4">
      <div className="flex flex-wrap items-center gap-3">
        {state === "idle" && (
          <button type="button" onClick={play} disabled={finished} className={button}>
            <Play aria-hidden="true" className="size-4" />
            {finished ? "Already played" : "Play recording"}
          </button>
        )}
        {state !== "idle" && !once && (
          <>
            <button
              type="button"
              className={button}
              onClick={() => {
                if (state === "playing") window.speechSynthesis.pause();
                else window.speechSynthesis.resume();
                setState(state === "playing" ? "paused" : "playing");
              }}
            >
              {state === "playing" ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
              {state === "playing" ? "Pause" : "Continue"}
            </button>
            <button type="button" className={buttonOutline} onClick={stop}>
              <Square aria-hidden="true" className="size-4" />
              Stop
            </button>
          </>
        )}
        {!once && (
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <input type="checkbox" checked={slow} disabled={state !== "idle"} onChange={(event) => setSlow(event.target.checked)} className="accent-primary" />
            Slower
          </label>
        )}
        <span role="status" className="text-sm text-muted-foreground">
          {state !== "idle" ? `Playing ${line + 1} of ${lines.length}` : once && !finished ? "You can play this once. Read the questions first." : ""}
        </span>
      </div>
      {problem && <p className="mt-3 text-sm text-destructive">{problem}</p>}
    </div>
  );
}

export function Transcript({ script }: { script: string }) {
  return (
    <details className="rounded-2xl border border-border bg-card p-4">
      <summary className="cursor-pointer font-semibold text-foreground">Read the transcript</summary>
      <div className="mt-3 space-y-2 text-sm leading-relaxed">
        {script.split("\n").filter((item) => item.trim()).map((item, index) => {
          const [speaker, ...rest] = item.split(":");
          return rest.length ? <p key={index}><strong>{speaker}:</strong>{rest.join(":")}</p> : <p key={index}>{item}</p>;
        })}
      </div>
    </details>
  );
}
