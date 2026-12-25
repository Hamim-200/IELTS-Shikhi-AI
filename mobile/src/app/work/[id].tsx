import { useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Sparkles } from "lucide-react-native";
import { AudioButton } from "@/components/audio-button";
import { BandPicker } from "@/components/band-picker";
import { Corrections } from "@/components/corrections";
import { RichText } from "@/components/rich-text";
import { Button, Card, Field, goBack, Note, Screen, Tag, Text, Waiting } from "@/components/ui";
import { act, authHeaders, siteUrl } from "@/lib/api";
import { tell } from "@/lib/dialogs";
import { formatDateTime, plural, skillNames } from "@/lib/format";
import { draftComment } from "@/lib/homework";
import { useUser } from "@/lib/session";
import type { HomeworkDraft, Work } from "@/lib/types";
import { useLoad } from "@/lib/use-load";
import { useTask } from "@/lib/use-task";

/** One piece of writing or speaking: the student reads the feedback, the teacher writes it. */
export default function WorkScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error, reload } = useLoad<{ work: Work }>(`/work/${id}`);
  const student = useUser()?.role === "student";
  if (!data) return <Screen back><Waiting error={error} retry={reload} /></Screen>;
  const { work } = data;
  return (
    <Screen back title={work.title} text={`${student ? skillNames[work.skill] : work.student} · ${formatDateTime(work.at)}`}>
      {student && (work.feedback ? <TeacherFeedback feedback={work.feedback} /> : <Note tone="amber" text="Waiting for your teacher. You'll get a notification when the feedback is ready." />)}
      {work.hasAudio && <AudioButton uri={`${siteUrl}/api/mobile/audio/${work.id}`} headers={authHeaders()} label="Listen to the recording" />}
      <Card title={student ? "Your answer" : "The student's answer"}>{work.text ? <><Text>{work.text}</Text><Text soft size="sm">{plural(work.words, "word")}</Text></> : <Text soft>Only a recording, no written answer.</Text>}</Card>
      <Card title="The task"><RichText text={work.task} /></Card>
      {student ? <AiFeedback work={work} reload={reload} /> : <Reply work={work} />}
    </Screen>
  );
}

function TeacherFeedback({ feedback }: { feedback: NonNullable<Work["feedback"]> }) {
  return (
    <Card title={`Feedback from ${feedback.teacherName}`}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{feedback.scores.map((item) => <Tag key={item.label} tone="blue" label={`${item.label} ${item.score.toFixed(1)}`} />)}</View>
      <Text>{feedback.comment}</Text>
      <Text soft size="sm">{formatDateTime(feedback.at)}</Text>
    </Card>
  );
}

function AiFeedback({ work, reload }: { work: Work; reload: () => Promise<void> }) {
  const { busy, run } = useTask();
  const review = work.aiReview;
  if (!review) {
    return (
      <Card title="AI feedback">
        <Text soft>{work.words < 20 ? "The AI needs at least 20 written words." : "A quick first look while you wait for your teacher."}</Text>
        {work.words >= 20 && <Button look="quiet" icon={Sparkles} busy={busy} label={busy ? "The AI is reading…" : "Get AI feedback"} onPress={() => void run(async () => { await act("aiFeedback", [work.id], { slow: true }); await reload(); })} />}
      </Card>
    );
  }
  return (
    <Card title="AI feedback">
      <Text>{review.summary}</Text>
      <Text soft>{review.summaryBn}</Text>
      <Points title="What works" items={review.strengths} />
      <Points title="Change next" items={review.improvements} />
      <Corrections items={review.mistakes.map(({ explanationBn, ...item }) => ({ ...item, why: explanationBn }))} />
      <Text soft size="sm">The AI can be wrong. Your teacher's feedback counts more.</Text>
    </Card>
  );
}

function Points({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return <View style={{ gap: 2 }}><Text kind="bold">{title}</Text>{items.map((item) => <Text key={item}>• {item}</Text>)}</View>;
}

function Reply({ work }: { work: Work }) {
  const [scores, setScores] = useState<Record<string, number | null>>(() => Object.fromEntries((work.feedback?.scores ?? []).map((item) => [item.label, item.score])));
  const [comment, setComment] = useState(work.feedback?.comment ?? "");
  const [drafted, setDrafted] = useState(false);
  const draft = useTask();
  const send = useTask();
  return (
    <Card title={work.feedback ? "Change your feedback" : "Your feedback"}>
      {work.words >= 10 && (
        <Button
          look="quiet"
          icon={Sparkles}
          busy={draft.busy}
          label={draft.busy ? "Reading the work…" : "Draft with AI"}
          onPress={() => void draft.run(async () => {
            const reply = await act<{ draft: HomeworkDraft }>("draftFeedback", [work.id], { slow: true });
            setComment(draftComment(reply.draft));
            setScores((old) => ({ ...old, ...Object.fromEntries(reply.draft.scores.map((item) => [item.label, item.band])) }));
            setDrafted(true);
          })}
        />
      )}
      {drafted && <Note text="Draft ready. Check the scores and every correction. The student sees nothing until you send it." />}
      {work.labels.map((label) => <BandPicker key={label} label={label} value={scores[label] ?? null} onChange={(value) => setScores((old) => ({ ...old, [label]: value }))} />)}
      <Field tall label="Comment" value={comment} onChangeText={setComment} maxLength={5000} placeholder="One thing that works, one or two things to change, and what to do next." style={{ minHeight: 190 }} />
      <Button
        label="Send feedback"
        busy={send.busy}
        disabled={comment.trim().length < 10 || draft.busy}
        onPress={() => void send.run(async () => {
          await act("saveFeedback", [work.id, { comment: comment.trim(), ...Object.fromEntries(Object.entries(scores).filter(([, value]) => value !== null).map(([label, value]) => [`score-${label}`, String(value)])) }]);
          tell("Feedback sent", "The student gets a notification.");
          goBack();
        })}
      />
    </Card>
  );
}
