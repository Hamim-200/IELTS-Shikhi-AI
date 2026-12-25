"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mic, Square, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Prose, button, buttonOutline, inputBox } from "@/components/learning/ui";
import { countWords } from "@/lib/learning/grading";
import { cn } from "@/lib/utils";

// Writing and speaking answers. They go to a teacher for feedback.

const MAX_SECONDS = 180;
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export function AnswerBox({ setId, skill, minWords }: { setId: string; skill: "writing" | "speaking"; minWords: number }) {
  const draftKey = `shikhi-draft-${setId}`;
  const router = useRouter();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<{ id: string; model: string } | null>(null);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [audio, setAudio] = useState<{ blob: Blob; url: string } | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const words = countWords(text);

  // Brings back an unfinished draft after a refresh.
  useEffect(() => {
    try {
      const draft = localStorage.getItem(draftKey);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (draft) setText(draft);
    } catch {}
  }, [draftKey]);

  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [recording]);
  useEffect(() => {
    if (recording && seconds >= MAX_SECONDS) recorder.current?.stop();
  }, [recording, seconds]);
  useEffect(() => () => recorder.current?.stream.getTracks().forEach((track) => track.stop()), []);

  function change(value: string) {
    setText(value);
    try {
      localStorage.setItem(draftKey, value);
    } catch {}
  }

  async function record() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const next = new MediaRecorder(stream, { audioBitsPerSecond: 32_000 });
      const chunks: Blob[] = [];
      next.ondataavailable = (event) => chunks.push(event.data);
      next.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunks, { type: next.mimeType || "audio/webm" });
        setAudio({ blob, url: URL.createObjectURL(blob) });
        setRecording(false);
      };
      recorder.current = next;
      setSeconds(0);
      setAudio(null);
      next.start();
      setRecording(true);
    } catch {
      toast.error("We couldn't use your microphone. Allow it in the browser, or type your answer.");
    }
  }

  async function send() {
    setSending(true);
    const data = new FormData();
    data.set("setId", setId);
    data.set("text", text);
    if (audio) data.set("audio", audio.blob, "answer");
    try {
      const response = await fetch("/api/submissions", { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setDone(result);
      try {
        localStorage.removeItem(draftKey);
      } catch {}
      toast.success("Sent to your teacher");
      router.refresh();
    } catch (error) {
      toast.error((error as Error).message || "Couldn't send your answer. Please try again.");
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div className="space-y-5">
        <div role="status" className="rounded-xl bg-secondary p-4 text-secondary-foreground">
          <p className="font-heading text-lg font-bold">Your answer is with your teacher</p>
          <p className="text-sm">You&apos;ll get a notification when the feedback is ready.</p>
          <Link href={`/dashboard/feedback/${done.id}`} className="mt-2 inline-block text-sm font-semibold underline">Open my submission</Link>
        </div>
        {done.model && (
          <div className="rounded-2xl border border-border p-5">
            <h2 className="mb-3 font-heading text-lg font-bold">Sample answer</h2>
            <Prose text={done.model} />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {skill === "speaking" && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-muted/40 p-4">
          {recording ? (
            <button type="button" onClick={() => recorder.current?.stop()} className={cn(button, "bg-destructive")}>
              <Square aria-hidden="true" className="size-4" />
              Stop ({clock(seconds)})
            </button>
          ) : (
            <button type="button" onClick={record} className={button}>
              <Mic aria-hidden="true" className="size-4" />
              {audio ? "Record again" : "Record my answer"}
            </button>
          )}
          {audio && !recording && (
            <>
              <audio controls src={audio.url} className="h-10 max-w-full" />
              <button type="button" onClick={() => setAudio(null)} className={buttonOutline} aria-label="Delete recording"><Trash2 className="size-4" /></button>
            </>
          )}
          <span className="text-sm text-muted-foreground">Up to 3 minutes</span>
        </div>
      )}
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-foreground">{skill === "writing" ? "Your answer" : "What you said (optional if you recorded)"}</span>
        <textarea value={text} onChange={(event) => change(event.target.value)} rows={skill === "writing" ? 16 : 6} maxLength={12_000} className={cn(inputBox, "leading-relaxed")} />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={send} disabled={sending || recording || (skill === "writing" ? words < 20 : !audio && words < 10)} className={button}>
          {sending ? "Sending…" : "Send for feedback"}
        </button>
        <span className={cn("text-sm", minWords && words < minWords ? "text-warning" : "text-muted-foreground")}>
          {words} words{minWords ? ` (at least ${minWords})` : ""}
        </span>
      </div>
    </div>
  );
}
