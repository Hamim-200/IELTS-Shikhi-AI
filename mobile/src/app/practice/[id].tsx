import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { AnswerBox, Material, Questions } from "@/components/set-parts";
import { PlanNeeded } from "@/components/plan-needed";
import { Recorder } from "@/components/recorder";
import { RichText } from "@/components/rich-text";
import { Button, Card, Note, Screen, Text, Waiting } from "@/components/ui";
import { act, upload } from "@/lib/api";
import { audioForm } from "@/lib/audio-form";
import { confirm } from "@/lib/dialogs";
import { countWords, plural } from "@/lib/format";
import type { Graded, PracticeSet } from "@/lib/types";
import { useLoad } from "@/lib/use-load";
import { useTask } from "@/lib/use-task";

type Data = { set: PracticeSet; locked: false } | { locked: true; title: string };

export default function PracticeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error, reload } = useLoad<Data>(`/practice/${id}`);
  if (!data) return <Screen back><Waiting error={error} retry={reload} /></Screen>;
  if (data.locked) return <PlanNeeded title={data.title} what="This practice set" />;
  return data.set.skill === "writing" || data.set.skill === "speaking" ? <OpenTask set={data.set} /> : <Quiz set={data.set} />;
}

function Quiz({ set }: { set: PracticeSet }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [graded, setGraded] = useState<Graded | null>(null);
  const { busy, run } = useTask();
  const left = set.questions.filter((question) => !answers[question.id]?.trim()).length;
  const send = () => void run(async () => setGraded((await act<{ graded: Graded }>("submitPractice", [set.id, answers])).graded));
  return (
    <Screen
      back
      title={set.title}
      text={`${set.focus ? `${set.focus} · ` : ""}about ${set.minutes} minutes`}
      footer={graded ? <Button label="Try it again" look="quiet" onPress={() => { setGraded(null); setAnswers({}); }} /> : <Button label="Check my answers" busy={busy} onPress={() => (left ? confirm("Check now?", `${plural(left, "question")} without an answer.`, "Check", send) : send())} />}
    >
      {graded && <Note tone={graded.correct * 2 >= graded.total ? "green" : "amber"} text={`You got ${graded.correct} of ${graded.total} right. The explanations are under each question.`} />}
      <Material set={set} showScript={Boolean(graded)} />
      <Questions questions={set.questions} answers={answers} graded={graded?.answers} onAnswer={(id, value) => setAnswers((old) => ({ ...old, [id]: value }))} />
    </Screen>
  );
}

/** Writing and speaking go to the teacher. The sample answer opens after sending. */
function OpenTask({ set }: { set: PracticeSet }) {
  const speaking = set.skill === "speaking";
  const [text, setText] = useState("");
  const [recording, setRecording] = useState<string | null>(null);
  const [sent, setSent] = useState<{ id: string; model: string } | null>(null);
  const { busy, run } = useTask();
  const send = () => void run(async () => setSent(await upload<{ id: string; model: string }>("/api/mobile/submit", audioForm(set.id, text.trim(), recording))));
  const ready = speaking ? Boolean(recording) || countWords(text) >= 5 : countWords(text) >= 5;
  if (sent) {
    return (
      <Screen back title="Sent to your teacher" text="You'll get a notification when the feedback is ready.">
        <Button label="See my work and AI feedback" onPress={() => router.replace(`/work/${sent.id}`)} />
        {sent.model ? <Card title="A sample answer"><RichText text={sent.model} /></Card> : null}
      </Screen>
    );
  }
  return (
    <Screen back title={set.title} text={`${set.focus ? `${set.focus} · ` : ""}about ${set.minutes} minutes`} footer={<Button label="Send to my teacher" busy={busy} disabled={!ready} onPress={send} />}>
      <Material set={set} />
      {speaking && <Recorder onChange={setRecording} />}
      <AnswerBox label={speaking ? "Your answer in words (needed for AI feedback)" : "Your answer"} minWords={speaking ? 0 : set.minWords} value={text} onChange={setText} />
      {speaking && <Text soft size="sm">The AI can only read. Your teacher can listen to the recording.</Text>}
    </Screen>
  );
}
