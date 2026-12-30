"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Copy, PlayCircle, Video } from "lucide-react";
import { toast } from "sonner";
import { cancelLiveClassAction, deleteLiveClassAction } from "@/app/dashboard/live-classes/actions";
import { ActionButton } from "@/components/learning/action-form";
import { Empty, Tag, button, buttonOutline, formatDay, formatTime } from "@/components/learning/ui";
import { useLive } from "@/components/live-classes/live-provider";
import { LiveDot, joinLabel } from "@/components/live-classes/live-signs";
import { UserAvatar } from "@/components/shared/user-avatar";
import type { Role } from "@/lib/auth/roles";
import { LIVE_CLASSES_PATH, classState, startsIn, type ClassState, type LiveClass } from "@/lib/live-classes/types";
import { cn } from "@/lib/utils";

function CopyLink({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy. Select the link and copy it yourself.");
    }
  };
  return <button type="button" onClick={copy} className={buttonOutline}>{copied ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}{copied ? "Copied" : "Copy link"}</button>;
}

function ClassCard({ item, state, now, role }: { item: LiveClass; state: ClassState; now: number; role: Role }) {
  const open = state === "live" || state === "coming";
  const topics = item.topics.split("\n").map((line) => line.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);
  return (
    <li className={cn("rounded-2xl border bg-card p-5 shadow-soft sm:p-6", state === "live" ? "border-red-600 ring-1 ring-red-600" : "border-border")}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="break-words font-heading text-lg font-bold">{item.title}</h3>
          <p className="mt-0.5 text-sm font-medium">{formatDay(new Date(item.startsAt))}, {formatTime(new Date(item.startsAt))} to {formatTime(new Date(item.endsAt))}</p>
        </div>
        {state === "live" && <span className="inline-flex items-center gap-2 rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white"><LiveDot className="size-2" />Live now</span>}
        {state === "coming" && <Tag tone="blue">Starts {startsIn(item.startsAt, now)}</Tag>}
        {state === "cancelled" && <Tag tone="red">Cancelled</Tag>}
        {state === "past" && <Tag>Finished</Tag>}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <UserAvatar name={item.teacher.name} image={item.teacher.image} />
        <p className="min-w-0 text-sm"><span className="block font-semibold">{role === "teacher" ? "You teach this class" : item.teacher.name}</span><span className="text-muted-foreground">{role === "student" && item.audience === "All students" ? "Instructor" : `For ${item.audience === "All students" ? "all students" : item.audience}`}</span></p>
      </div>

      <div className="mt-4 text-sm">
        <p className="font-semibold">Topics</p>
        {topics.length > 1 ? <ul className="mt-1 list-disc space-y-0.5 pl-5">{topics.map((topic, index) => <li key={index} className="break-words">{topic}</li>)}</ul> : <p className="mt-1 break-words">{topics[0]}</p>}
      </div>
      {item.note && <p className="mt-3 whitespace-pre-line break-words rounded-xl bg-muted/60 px-3.5 py-2.5 text-sm">{item.note}</p>}

      {open && (
        <p className="mt-4 break-all text-sm text-muted-foreground">
          Link: <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-4 hover:underline">{item.link}</a>
          {item.passcode && <span className="block">Passcode: <span className="font-semibold text-foreground">{item.passcode}</span></span>}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2 empty:hidden">
        {open && <a href={item.link} target="_blank" rel="noopener noreferrer" className={state === "live" ? cn(button, "bg-red-600 text-white") : buttonOutline}><Video aria-hidden="true" className="size-4" />{joinLabel[role]}</a>}
        {open && role !== "student" && <CopyLink link={item.link} />}
        {state === "past" && item.recording && <a href={item.recording} target="_blank" rel="noopener noreferrer" className={buttonOutline}><PlayCircle aria-hidden="true" className="size-4" />Watch recording</a>}
        {role === "admin" && state !== "cancelled" && <Link href={`${LIVE_CLASSES_PATH}/${item.id}`} className={buttonOutline}>{state === "past" ? "Edit or add recording" : "Edit"}</Link>}
        {role === "admin" && open && <ActionButton danger action={cancelLiveClassAction.bind(null, item.id)} confirm={{ title: "Cancel this class?", text: `The teacher and students get a notification that "${item.title}" is cancelled. You can't undo this.`, label: "Cancel the class" }}>Cancel class</ActionButton>}
        {role === "admin" && !open && <ActionButton danger action={deleteLiveClassAction.bind(null, item.id)} confirm={{ title: "Delete this class?", text: `"${item.title}" disappears from the list for everyone.`, label: "Delete" }}>Delete</ActionButton>}
      </div>
    </li>
  );
}

const emptyText: Record<Role, string> = {
  admin: "No live classes yet. Plan the first one with \"New live class\".",
  teacher: "You have no live classes yet. The admin chooses who teaches each class.",
  student: "No live classes yet. You'll get a notification when one is planned.",
};

/** Live now, coming up, and past. Classes move between the lists by themselves. */
export function LiveClassList({ classes, role }: { classes: LiveClass[]; role: Role }) {
  const { now } = useLive();
  if (!classes.length) return <Empty>{emptyText[role]}</Empty>;
  const rows = classes.map((item) => ({ item, state: classState(item, now), over: now >= Date.parse(item.endsAt) }));
  // The list comes newest first. What is still to come reads better soonest first.
  const sections = [
    { title: "Live now", rows: rows.filter((row) => row.state === "live") },
    { title: "Coming up", rows: rows.filter((row) => row.state !== "live" && !row.over).reverse() },
    { title: "Past", rows: rows.filter((row) => row.over) },
  ];
  return sections.map((section) => section.rows.length > 0 && (
    <section key={section.title}>
      <h2 className="mb-3 font-heading text-lg font-bold">{section.title}</h2>
      <ul className="space-y-3">{section.rows.map(({ item, state }) => <ClassCard key={item.id} item={item} state={state} now={now} role={role} />)}</ul>
    </section>
  ));
}
