import { useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Lightbulb } from "lucide-react-native";
import { RewardCard } from "@/components/reward-card";
import { AnswerBox } from "@/components/set-parts";
import { TypingBox, type Round } from "@/components/typing-box";
import { Button, Card, goBack, Note, Row, Screen, Stats, Text, TextButton, Waiting } from "@/components/ui";
import { act } from "@/lib/api";
import { countWords } from "@/lib/format";
import { useColors } from "@/lib/theme";
import type { Passage, Reward, TypingHome, TypingStats, WritingReview } from "@/lib/types";
import { useLoad } from "@/lib/use-load";
import { useTask } from "@/lib/use-task";

type Mode = "read-type" | "daily" | "write";

export default function TypingRound() {
  const { id, mode } = useLocalSearchParams<{ id: string; mode: Mode }>();
  const { data, error, reload } = useLoad<TypingHome>("/typing");
  const passage = data?.passages.find((item) => item.id === id);
  if (!data || !passage) return <Screen back><Waiting error={data ? { message: "This passage isn't available any more." } : error} retry={reload} /></Screen>;
  return mode === "write" ? <Write passage={passage} /> : <Type passage={passage} mode={mode} />;
}

function Read({ passage, button, onReady }: { passage: Passage; button: string; onReady: () => void }) {
  const [bangla, setBangla] = useState(false);
  return (
    <Screen back title={passage.title} footer={<Button label={button} onPress={onReady} />}>
      <Card>
        <Text size="lg">{passage.passage}</Text>
        {passage.passageBn ? <TextButton label={bangla ? "Hide the Bangla meaning" : "Show the Bangla meaning"} onPress={() => setBangla(!bangla)} /> : null}
        {bangla && <Text soft>{passage.passageBn}</Text>}
      </Card>
      {passage.keyWords.length > 0 && <Card title="Key words">{passage.keyWords.map((item, index) => <Row key={item.word} last={index === passage.keyWords.length - 1} title={item.word} right={<Text soft>{item.meaningBn}</Text>} />)}</Card>}
    </Screen>
  );
}

function Type({ passage, mode }: { passage: Passage; mode: Mode }) {
  const [phase, setPhase] = useState<"read" | "type">(mode === "daily" ? "type" : "read");
  const [turn, setTurn] = useState(0);
  const [round, setRound] = useState<Round | null>(null);
  const [result, setResult] = useState<{ stats: TypingStats; reward: Reward } | null>(null);
  const { busy, run } = useTask();
  const save = (done: Round) => void run(async () => setResult(await act("saveTypingRound", [{ exerciseId: passage.id, mode, ...done }])));
  function again() {
    setResult(null);
    setRound(null);
    setTurn(turn + 1);
  }
  if (phase === "read") return <Read passage={passage} button="I've read it, start typing" onReady={() => setPhase("type")} />;
  if (result) {
    const { stats, reward } = result;
    return (
      <Screen back title={stats.completed ? "Passage finished" : "Round saved"} footer={<View style={{ flexDirection: "row", gap: 12 }}><Button style={{ flex: 1 }} look="quiet" label="Type it again" onPress={again} /><Button style={{ flex: 1 }} label="Done" onPress={goBack} /></View>}>
        <Stats items={[{ label: "Speed", value: `${stats.wpm} WPM` }, { label: "Accuracy", value: `${stats.accuracy}%` }]} />
        <RewardCard reward={reward} />
        {stats.mistakes.length > 0 && <Card title="Words to practise"><Text>{stats.mistakes.map((item) => item.word).join(", ")}</Text></Card>}
      </Screen>
    );
  }
  return (
    <Screen back title={passage.title}>
      <TypingBox key={turn} target={passage.passage} busy={busy} onFinish={(done) => { setRound(done); save(done); }} />
      {round && !busy && <Button label="Save my round again" onPress={() => save(round)} />}
    </Screen>
  );
}

type WriteReply = { review: WritingReview | null; reviewProblem: "not-configured" | "failed" | null; reward: Reward };
function Write({ passage }: { passage: Passage }) {
  const [phase, setPhase] = useState<"read" | "write">("read");
  const [text, setText] = useState("");
  const [hint, setHint] = useState(false);
  const [reply, setReply] = useState<WriteReply | null>(null);
  const { busy, run } = useTask();
  const send = () => void run(async () => setReply(await act<WriteReply>("submitWriting", [{ exerciseId: passage.id, text }], { slow: true })));
  if (phase === "read") return <Read passage={passage} button="I've read it, start writing" onReady={() => setPhase("write")} />;
  if (reply) return <ReviewResult reply={reply} onAgain={() => setReply(null)} />;
  return (
    <Screen back title="Write your own" text={passage.title} footer={<Button label={busy ? "The AI is reading…" : "Check my writing"} busy={busy} disabled={countWords(text) < 5} onPress={send} />}>
      {passage.questions.length > 0 && <Card title="These questions can help">{passage.questions.map((question) => <Text key={question} soft>• {question}</Text>)}</Card>}
      <AnswerBox label="Your version" minWords={50} value={text} onChange={(value) => { setText(value); setHint(false); }} />
      <Button small look="quiet" icon={Lightbulb} label={hint ? "Hide the passage" : "Show the passage as a hint"} onPress={() => setHint(!hint)} />
      {hint && <Card><Text soft>{passage.passage}</Text></Card>}
    </Screen>
  );
}

function ReviewResult({ reply: { review, reviewProblem, reward }, onAgain }: { reply: WriteReply; onAgain: () => void }) {
  const colors = useColors();
  return (
    <Screen back title="Your writing is saved" footer={<Button label="Improve it and send again" onPress={onAgain} />}>
      {reviewProblem && <Note tone="amber" text={reviewProblem === "failed" ? "The AI couldn't review this right now. Try again in a minute." : "AI review isn't switched on yet. Your teacher can still read your writing."} />}
      {review && (
        <>
          <Card title="What the AI noticed"><Text>{review.summary}</Text></Card>
          <Stats items={(["task", "grammar", "vocabulary", "organisation"] as const).map((key) => ({ label: key[0].toUpperCase() + key.slice(1), value: `${review.scores[key]}/10` }))} />
          {review.strengths.length > 0 && <Card title="What works">{review.strengths.map((item) => <Text key={item}>• {item}</Text>)}</Card>}
          {review.mistakes.length > 0 && (
            <Card title="Fix these">
              {review.mistakes.map((item, index) => <View key={index} style={{ gap: 2, paddingVertical: 6 }}><Text color={colors.red} style={{ textDecorationLine: "line-through" }}>{item.original}</Text><Text kind="bold" color={colors.green}>{item.correction}</Text><Text soft size="sm">{item.explanationBn || item.explanation}</Text></View>)}
            </Card>
          )}
          <Card title="A better version"><Text>{review.improvedVersion}</Text></Card>
          <Note text={`Next step: ${review.nextStep}`} />
          <Text soft size="sm">AI feedback can make mistakes. These are practice scores, not IELTS band scores.</Text>
        </>
      )}
      <RewardCard reward={reward} />
    </Screen>
  );
}
