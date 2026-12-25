"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock3 } from "lucide-react";
import { toast } from "sonner";
import { finishMockAction } from "@/app/dashboard/learning-actions";
import { QuestionList } from "@/components/learning/questions";
import { SpeechPlayer } from "@/components/learning/speech-player";
import { Card, DataTable, button, inputBox } from "@/components/learning/ui";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { countWords } from "@/lib/learning/grading";
import { skillLabels, type PublicSet } from "@/lib/learning/types";
import { cn } from "@/lib/utils";

// The timed mock test. One section at a time, in exam order. Answers are kept in this browser until the test is sent.

type Saved = { answers: Record<string, Record<string, string>>; texts: Record<string, string>; played: string[]; section: number; endsAt: number };
const blank: Saved = { answers: {}, texts: {}, played: [], section: 0, endsAt: 0 };

export function MockRunner({ attemptId, sets }: { attemptId: string; sets: PublicSet[] }) {
  const key = `shikhi-mock-${attemptId}`;
  const router = useRouter();
  const sections = [...new Set(sets.map((set) => set.skill))].map((skill) => {
    const items = sets.filter((set) => set.skill === skill);
    return { skill, items, minutes: items.reduce((sum, set) => sum + set.minutes, 0) };
  });
  const [state, setState] = useState<Saved>(blank);
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(0);
  const [sending, setSending] = useState(false);
  const sent = useRef(false);

  useEffect(() => {
    let saved = blank;
    try {
      saved = { ...blank, ...JSON.parse(localStorage.getItem(key) ?? "{}") };
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the saved test is only known in the browser
    setState(saved);
    setNow(Date.now());
    setReady(true);
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [key]);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {}
  }, [key, ready, state]);

  const section = sections[Math.min(state.section, sections.length - 1)];
  const last = state.section >= sections.length - 1;
  const left = state.endsAt ? Math.max(0, Math.ceil((state.endsAt - now) / 1000)) : 0;

  const finish = useCallback(async () => {
    if (sent.current) return;
    sent.current = true;
    setSending(true);
    const result = await finishMockAction(attemptId, state.answers, state.texts).catch(() => ({ ok: false as const, error: "Couldn't send your test. Your answers are saved here. Please try again." }));
    if (result.ok) {
      try {
        localStorage.removeItem(key);
      } catch {}
      router.replace(`/dashboard/mock-tests/result/${attemptId}`);
    } else {
      toast.error(result.error);
      setSending(false);
      sent.current = false;
    }
  }, [attemptId, key, router, state.answers, state.texts]);

  const nextSection = useCallback(() => {
    window.speechSynthesis?.cancel();
    if (last) void finish();
    else setState((prev) => ({ ...prev, section: prev.section + 1, endsAt: 0 }));
    window.scrollTo({ top: 0 });
  }, [finish, last]);

  // Time is up: move on once.
  const expired = ready && state.endsAt > 0 && now >= state.endsAt;
  const handled = useRef(-1);
  useEffect(() => {
    if (!expired || handled.current === state.section) return;
    handled.current = state.section;
    toast.info("Time is up for this section.");
    nextSection();
  }, [expired, nextSection, state.section]);

  if (!ready) return <div className="h-64 animate-pulse rounded-2xl bg-muted" />;

  if (!state.endsAt) {
    return (
      <Card title={`Section ${state.section + 1} of ${sections.length}: ${skillLabels[section.skill]}`}>
        <p className="text-muted-foreground">
          You have <strong className="text-foreground">{section.minutes} minutes</strong>. The clock starts when you press the button and doesn&apos;t pause.
          {section.skill === "listening" && " Each recording plays once. Check that your sound is on."}
        </p>
        <button type="button" className={cn(button, "mt-5")} onClick={() => { const time = Date.now(); setNow(time); setState((prev) => ({ ...prev, endsAt: time + section.minutes * 60_000 })); }}>
          Start {skillLabels[section.skill]}
        </button>
      </Card>
    );
  }

  const numbered = section.items.map((set, index) => ({ set, start: 1 + section.items.slice(0, index).reduce((sum, item) => sum + item.questions.length, 0) }));

  return (
    <div className="space-y-6">
      <div className="sticky top-16 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3 px-5 shadow-card">
        <p className="font-heading font-bold text-foreground">{skillLabels[section.skill]}</p>
        <p className={cn("flex items-center gap-2 font-heading text-lg font-extrabold tabular-nums", left < 300 ? "text-destructive" : "text-foreground")}>
          <Clock3 aria-hidden="true" className="size-5" />
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
        </p>
        <ConfirmDialog
          trigger={<button type="button" disabled={sending} className={cn(button, "h-9")}>{sending ? "Sending…" : last ? "Finish test" : "Next section"}</button>}
          title={last ? "Finish the test?" : "Go to the next section?"}
          description="You can't come back to this section."
          confirmLabel={last ? "Finish test" : "Next section"}
          onConfirm={nextSection}
        />
      </div>
      {numbered.map(({ set, start }) => (
        <Card key={set.id} title={set.title}>
          <p className="mb-4 text-sm font-medium text-muted-foreground">{set.instructions}</p>
          <div className={cn(set.skill === "reading" && "gap-6 xl:grid xl:grid-cols-2")}>
            {set.skill === "listening" ? (
              <div className="mb-5">
                <SpeechPlayer script={set.text} once played={state.played.includes(set.id)} onPlayed={() => setState((prev) => ({ ...prev, played: [...prev.played, set.id] }))} />
              </div>
            ) : (
              <div className={cn("mb-5 whitespace-pre-line leading-relaxed text-foreground", set.skill === "reading" && "xl:sticky xl:top-36 xl:max-h-[70vh] xl:overflow-y-auto xl:pr-3")}>{set.text}</div>
            )}
            {set.table && <div className="mb-5"><DataTable rows={set.table} /></div>}
            {set.questions.length > 0 ? (
              <QuestionList
                questions={set.questions}
                start={start}
                values={state.answers[set.id] ?? {}}
                onChange={(id, value) => setState((prev) => ({ ...prev, answers: { ...prev.answers, [set.id]: { ...prev.answers[set.id], [id]: value } } }))}
              />
            ) : (
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">{set.skill === "speaking" ? "Notes of what you said" : "Your answer"}</span>
                <textarea
                  rows={set.skill === "speaking" ? 8 : 16}
                  maxLength={12_000}
                  value={state.texts[set.id] ?? ""}
                  onChange={(event) => { const value = event.target.value; setState((prev) => ({ ...prev, texts: { ...prev.texts, [set.id]: value } })); }}
                  className={cn(inputBox, "leading-relaxed")}
                />
                <span className="mt-1 block text-sm text-muted-foreground">{countWords(state.texts[set.id] ?? "")} words{set.minWords ? ` (at least ${set.minWords})` : ""}</span>
              </label>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}
