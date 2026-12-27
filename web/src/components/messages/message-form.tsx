"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { sendMessageAction } from "@/app/dashboard/notifications/actions";
import { button, inputBox } from "@/components/learning/ui";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { roleLabels, type PublicRole } from "@/lib/auth/roles";
import type { Audience, Recipient, RecipientGroup } from "@/lib/db/messages";
import type { ActionResult } from "@/lib/learning/types";
import { cn } from "@/lib/utils";

type Who = PublicRole | "both";
type To = Audience["to"];
type Props = { admin: boolean; people: Recipient[]; courses: RecipientGroup[] };

/** How many names the list shows at once. Searching finds the rest. */
const MAX_SHOWN = 100;

function Choices<T extends string>({ legend, name, value, options, onChange }: { legend: string; name: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{legend}</legend>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              "inline-flex h-10 cursor-pointer items-center rounded-full border px-4 text-sm font-semibold transition-colors has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50",
              value === option.value ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/40",
            )}
          >
            <input type="radio" name={name} value={option.value} checked={value === option.value} onChange={() => onChange(option.value)} className="sr-only" />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

// Write a notification and choose who gets it. The server checks every choice again.
export function MessageForm({ admin, people, courses }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [who, setWho] = useState<Who>("student");
  const [to, setTo] = useState<To>("all");
  const [courseId, setCourseId] = useState(courses[0]?.id ?? "");
  const [chosen, setChosen] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [asking, setAsking] = useState(false);

  const roles: PublicRole[] = who === "both" ? ["student", "teacher"] : [who];
  const reachable = people.filter((person) => roles.includes(person.role));
  const members = courses.find((course) => course.id === courseId)?.memberIds ?? [];
  const receivers = to === "all" ? reachable : reachable.filter((person) => (to === "course" ? members : chosen).includes(person.id));
  const count = receivers.length;

  const text = search.trim().toLowerCase();
  const found = text ? reachable.filter((person) => `${person.name} ${person.email}`.toLowerCase().includes(text)) : reachable;

  const names = who === "both" ? ["person", "people"] : who === "student" ? ["student", "students"] : ["teacher", "teachers"];
  const total = `${count} ${count === 1 ? names[0] : names[1]}`;

  const send = () =>
    start(async () => {
      const result = await sendMessageAction({ title, body, roles, to, courseId, userIds: to === "people" ? receivers.map((person) => person.id) : [] }).catch(
        (): ActionResult => ({ ok: false, error: "Couldn't send. Check the Sent list before you try again." }),
      );
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? "Sent");
      setTitle("");
      setBody("");
      setChosen([]);
      setSearch("");
      router.refresh();
    });

  let summary: ReactNode = `${total} will get this.`;
  if (!count) summary = to === "people" ? "Choose at least one person." : "Nobody matches this choice yet.";

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (count && !pending) setAsking(true);
      }}
    >
      {admin && (
        <Choices<Who>
          legend="Who is it for?"
          name="who"
          value={who}
          onChange={setWho}
          options={[
            { value: "student", label: "Students" },
            { value: "teacher", label: "Teachers" },
            { value: "both", label: "Both" },
          ]}
        />
      )}
      <Choices<To>
        legend="Send to"
        name="to"
        value={to}
        onChange={setTo}
        options={[
          { value: "all", label: !admin ? "All my students" : who === "both" ? "Everyone" : who === "student" ? "All students" : "All teachers" },
          ...(courses.length ? [{ value: "course" as const, label: "A course" }] : []),
          { value: "people", label: "Choose people" },
        ]}
      />

      {to === "course" && (
        <label className="block text-sm font-semibold">
          Course
          <select value={courseId} onChange={(event) => setCourseId(event.target.value)} className={`${inputBox} mt-1.5`}>
            {courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
          </select>
        </label>
      )}

      {to === "people" && (
        <div className="space-y-2">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            // Enter would open the "Send?" box while someone is still searching.
            onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
            aria-label="Search by name or email"
            placeholder="Search by name or email"
            className={inputBox}
          />
          <ul className="max-h-64 divide-y divide-border overflow-y-auto rounded-xl border border-border">
            {found.slice(0, MAX_SHOWN).map((person) => (
              <li key={person.id}>
                <label className="flex cursor-pointer items-center gap-3 px-3.5 py-2.5 text-sm hover:bg-muted">
                  <input
                    type="checkbox"
                    checked={chosen.includes(person.id)}
                    onChange={(event) => setChosen((old) => (event.target.checked ? [...old, person.id] : old.filter((id) => id !== person.id)))}
                    className="size-4 shrink-0 accent-primary"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{person.name}</span>
                    <span className="block truncate text-muted-foreground">{person.email}</span>
                  </span>
                  {who === "both" && <span className="text-xs text-muted-foreground">{roleLabels[person.role]}</span>}
                </label>
              </li>
            ))}
            {found.length === 0 && <li className="px-3.5 py-4 text-sm text-muted-foreground">Nobody found.</li>}
          </ul>
          {found.length > MAX_SHOWN && <p className="text-xs text-muted-foreground">Showing {MAX_SHOWN} of {found.length}. Search to find the others.</p>}
        </div>
      )}

      <label className="block text-sm font-semibold">
        Title
        <input value={title} onChange={(event) => setTitle(event.target.value)} required minLength={3} maxLength={120} className={`${inputBox} mt-1.5`} />
      </label>
      <label className="block text-sm font-semibold">
        Message
        <textarea value={body} onChange={(event) => setBody(event.target.value)} required minLength={3} maxLength={1000} rows={4} className={`${inputBox} mt-1.5`} />
      </label>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending || !count} className={button}>
          <Send aria-hidden="true" className="size-4" />
          {pending ? "Sending…" : admin ? "Check and approve" : "Check and send"}
        </button>
        <p aria-live="polite" className="text-sm text-muted-foreground">{summary}</p>
      </div>

      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        title={`Send to ${total}?`}
        description={
          <>
            <span className="block break-words font-semibold text-foreground">{title}</span>
            <span className="mt-1 block max-h-48 overflow-y-auto whitespace-pre-line break-words">{body}</span>
            <span className="mt-3 block">You can&apos;t take it back after sending.</span>
          </>
        }
        confirmLabel={admin ? "Approve and send" : "Send"}
        cancelLabel="Keep editing"
        onConfirm={send}
      />
    </form>
  );
}
