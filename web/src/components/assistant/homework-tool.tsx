"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowRight, Camera, Copy, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { checkHomeworkAction } from "@/app/dashboard/assistant-actions";
import { draftComment } from "@/components/assistant/homework-draft";
import { Card, Tag, button, buttonOutline, inputBox } from "@/components/learning/ui";
import type { HomeworkDraft } from "@/lib/ai/teacher";
import { cn } from "@/lib/utils";

export type WaitingWork = { id: string; student: string; title: string; detail: string };

/** Makes a phone photo small enough to send: at most 1600 pixels, as JPEG. */
async function shrinkPhoto(file: File) {
  const bitmap = await createImageBitmap(file);
  for (const [size, quality] of [[1600, 0.8], [1200, 0.7], [900, 0.6]]) {
    const scale = Math.min(1, size / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const url = canvas.toDataURL("image/jpeg", quality);
    if (url.length < 900_000) return url;
  }
  throw new Error("too large");
}

export function HomeworkTool({ waiting }: { waiting: WaitingWork[] }) {
  const [skill, setSkill] = useState<"writing" | "speaking" | "other">("writing");
  const [task, setTask] = useState("");
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState("");
  const [draft, setDraft] = useState<HomeworkDraft | null>(null);
  const [comment, setComment] = useState("");
  const [pending, start] = useTransition();

  function check() {
    start(async () => {
      const reply = await checkHomeworkAction({ skill, task, text: photo ? "" : text, image: photo ? { mimeType: "image/jpeg", data: photo.split(",")[1] } : undefined }).catch(() => ({ ok: false as const, error: "Couldn't reach the AI. Please try again." }));
      if (!reply.ok) {
        toast.error(reply.error);
        return;
      }
      setDraft(reply.draft);
      setComment(draftComment(reply.draft));
    });
  }

  return (
    <div className="space-y-6">
      <Card title="Waiting on the website" action={<Link href="/dashboard/submissions" className="text-sm font-semibold text-primary hover:underline">All submissions</Link>}>
        {waiting.length === 0 ? <p className="text-muted-foreground">Nothing is waiting for you.</p> : (
          <ul className="divide-y divide-border">
            {waiting.map((item) => (
              <li key={item.id}>
                <Link href={`/dashboard/submissions/${item.id}`} className="group flex items-center gap-3 py-3">
                  <span className="min-w-0 flex-1"><span className="block font-semibold">{item.student}</span><span className="block truncate text-sm text-muted-foreground">{item.title} · {item.detail}</span></span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">Open and draft<ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" /></span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Homework on paper or in a message">
        <div className="space-y-4">
          <fieldset className="flex flex-wrap gap-2">
            <legend className="sr-only">Kind of homework</legend>
            {([["writing", "IELTS writing"], ["speaking", "Speaking answer (written out)"], ["other", "Other homework"]] as const).map(([value, label]) => (
              <label key={value} className={cn("cursor-pointer rounded-full border px-4 py-1.5 text-sm font-semibold has-focus-visible:ring-2 has-focus-visible:ring-ring", skill === value ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/40")}>
                <input type="radio" name="skill" value={value} checked={skill === value} onChange={() => setSkill(value)} className="sr-only" />{label}
              </label>
            ))}
          </fieldset>
          <label className="block text-sm font-semibold">The task or question<textarea rows={2} maxLength={3000} value={task} onChange={(event) => setTask(event.target.value)} className={`${inputBox} mt-1.5 font-normal`} /></label>
          {photo ? (
            <div className="relative w-fit">
              {/* eslint-disable-next-line @next/next/no-img-element -- a local preview, not a file on the server */}
              <img src={photo} alt="The homework photo you added" className="max-h-72 rounded-xl border border-border" />
              <button type="button" aria-label="Remove photo" onClick={() => setPhoto("")} className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-navy text-white"><X className="size-4" /></button>
            </div>
          ) : (
            <label className="block text-sm font-semibold">The student&apos;s work<textarea rows={8} maxLength={12_000} value={text} onChange={(event) => setText(event.target.value)} placeholder="Paste the text here, or add a photo of the page." className={`${inputBox} mt-1.5 font-normal`} /></label>
          )}
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={check} disabled={pending || (!photo && text.trim().length < 10)} className={button}><Sparkles aria-hidden="true" className={cn("size-4", pending && "animate-spin")} />{pending ? "Checking…" : "Check homework"}</button>
            <label className={cn(buttonOutline, "cursor-pointer has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50")}>
              <Camera aria-hidden="true" className="size-4" />{photo ? "Change photo" : "Add a photo"}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (!file) return;
                  try {
                    setPhoto(await shrinkPhoto(file));
                  } catch {
                    toast.error("We couldn't open this photo. Try a JPG or PNG.");
                  }
                }}
              />
            </label>
          </div>
        </div>
      </Card>

      {draft && (
        <Card title="Your draft" action={<Tag tone="amber">AI can be wrong. Check it first.</Tag>}>
          <div className="space-y-4">
            {draft.scores.length > 0 && (
              <div>
                <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">{draft.scores.map((item) => <div key={item.label} className="rounded-xl bg-secondary p-3 text-secondary-foreground"><dt className="text-xs">{item.label}</dt><dd className="font-heading text-xl font-extrabold">{item.band.toFixed(1)}</dd></div>)}</dl>
                <p className="mt-2 text-xs text-muted-foreground">Practice estimates, not official IELTS scores.</p>
              </div>
            )}
            {photo && draft.studentText && <details className="rounded-xl border border-border p-4"><summary className="cursor-pointer text-sm font-semibold">What the AI read in the photo</summary><p className="mt-2 whitespace-pre-line text-sm">{draft.studentText}</p></details>}
            <label className="block text-sm font-semibold">Feedback for the student<textarea rows={14} value={comment} onChange={(event) => setComment(event.target.value)} className={`${inputBox} mt-1.5 font-normal`} /></label>
            <button type="button" className={button} onClick={() => navigator.clipboard.writeText(comment).then(() => toast.success("Copied"), () => toast.error("Couldn't copy. Select the text instead."))}><Copy aria-hidden="true" className="size-4" />Copy feedback</button>
          </div>
        </Card>
      )}
    </div>
  );
}
