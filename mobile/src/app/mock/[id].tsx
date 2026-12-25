import { useCallback, useEffect, useRef, useState } from "react";
import { BackHandler, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AnswerBox, Material, Questions } from "@/components/set-parts";
import { Button, Card, Choices, Note, Row, Screen, Tag, Text, TextButton, Waiting } from "@/components/ui";
import { act, get } from "@/lib/api";
import { confirm } from "@/lib/dialogs";
import { clock, percent, skillNames } from "@/lib/format";
import type { MockAttempt } from "@/lib/types";
import { useLoad } from "@/lib/use-load";
import { useTask } from "@/lib/use-task";

export default function MockScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error, reload, setData } = useLoad<MockAttempt>(`/mock/${id}`);
  if (!data) return <Screen back><Waiting error={error} retry={reload} /></Screen>;
  if (data.finishedAt) return <Result attempt={data} />;
  return <Test attempt={data} onFinished={async () => setData(await get<MockAttempt>(`/mock/${id}`))} />;
}

type Saved = { answers: Record<string, Record<string, string>>; texts: Record<string, string>; place: number };

function Test({ attempt, onFinished }: { attempt: MockAttempt; onFinished: () => Promise<void> }) {
  const key = `mock-${attempt.id}`;
  const total = attempt.sets.reduce((sum, set) => sum + set.minutes, 0) * 60;
  const ends = new Date(attempt.startedAt).getTime() + total * 1000;
  const [saved, setSaved] = useState<Saved | null>(null);
  const [now, setNow] = useState(Date.now);
  const { busy, run } = useTask();
  const sent = useRef(false);
  const left = Math.max(0, (ends - now) / 1000);

  // Answers are kept on the phone, so a call or a flat battery doesn't lose them.
  useEffect(() => {
    AsyncStorage.getItem(key).then((text) => setSaved(text ? (JSON.parse(text) as Saved) : { answers: {}, texts: {}, place: 0 })).catch(() => setSaved({ answers: {}, texts: {}, place: 0 }));
  }, [key]);
  useEffect(() => {
    if (saved) void AsyncStorage.setItem(key, JSON.stringify(saved)).catch(() => {});
  }, [key, saved]);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const leave = useCallback(() => {
    confirm("Leave the test?", "Your answers stay on this phone and the clock keeps running. You can come back.", "Leave", () => router.back());
    return true;
  }, []);
  useEffect(() => {
    const handler = BackHandler.addEventListener("hardwareBackPress", leave);
    return () => handler.remove();
  }, [leave]);

  const finish = useCallback(() => {
    if (!saved) return;
    sent.current = true;
    void run(async () => {
      await act("finishMock", [attempt.id, saved.answers, saved.texts], { slow: true });
      await AsyncStorage.removeItem(key);
      await onFinished();
    });
  }, [attempt.id, key, onFinished, run, saved]);
  const timeUp = left <= 0;
  useEffect(() => {
    if (timeUp && saved && !sent.current) finish();
  }, [timeUp, saved, finish]);

  if (!saved) return null;
  const set = attempt.sets[Math.min(saved.place, attempt.sets.length - 1)];
  const isLast = saved.place >= attempt.sets.length - 1;
  const move = (place: number) => setSaved({ ...saved, place });
  const open = set.skill === "writing" || set.skill === "speaking";
  return (
    <Screen
      key={set.id}
      right={<View style={{ flex: 1, flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 10 }}><TextButton label="Leave" onPress={leave} /><Tag tone={left < 300 ? "red" : "blue"} label={`${clock(left)} left`} /></View>}
      title={set.title}
      text={`${skillNames[set.skill]} · part ${saved.place + 1} of ${attempt.sets.length} · about ${set.minutes} minutes`}
      footer={
        <View style={{ flexDirection: "row", gap: 12 }}>
          {saved.place > 0 && !timeUp && <Button look="quiet" label="Back" onPress={() => move(saved.place - 1)} />}
          <Button style={{ flex: 1 }} busy={busy} label={timeUp ? "Time is up: send my answers" : isLast ? "Finish the test" : "Next part"} onPress={() => (timeUp ? finish() : isLast ? confirm("Finish the test?", "You can't change your answers after this.", "Finish", finish) : move(saved.place + 1))} />
        </View>
      }
    >
      <Material set={set} exam />
      {open ? (
        <AnswerBox label={set.skill === "speaking" ? "Say your answer out loud, then write the main points" : "Your answer"} minWords={set.minWords} value={saved.texts[set.id] ?? ""} onChange={(value) => setSaved({ ...saved, texts: { ...saved.texts, [set.id]: value } })} />
      ) : (
        <Questions questions={set.questions} answers={saved.answers[set.id] ?? {}} onAnswer={(question, value) => setSaved((old) => old && { ...old, answers: { ...old.answers, [set.id]: { ...old.answers[set.id], [question]: value } } })} />
      )}
    </Screen>
  );
}

function Result({ attempt }: { attempt: MockAttempt }) {
  const quizzes = attempt.sets.filter((set) => set.questions.length);
  const [picked, setPicked] = useState(quizzes[0]?.id ?? "");
  const set = quizzes.find((item) => item.id === picked);
  return (
    <Screen back title="Your result" text={attempt.title}>
      <Card>
        {attempt.scores.map((score, index) => <Row key={score.skill} last={index === attempt.scores.length - 1} title={skillNames[score.skill]} text={score.band ? `Estimated band ${score.band}` : undefined} right={<Text kind="title">{score.correct}/{score.total} ({percent(score.correct, score.total)}%)</Text>} />)}
        {attempt.scores.length === 0 && <Text soft>This test had no questions to mark.</Text>}
      </Card>
      {attempt.sets.some((item) => item.skill === "writing" || item.skill === "speaking") && <Note text="Every writing or speaking answer you gave went to your teacher." />}
      <Text soft size="sm">These are practice results. An estimated band helps you plan, but it is not an official IELTS score.</Text>
      {quizzes.length > 1 && <Choices label="Part" value={picked} onChange={setPicked} options={quizzes.map((item) => ({ value: item.id, label: item.title }))} />}
      {set && <Questions questions={set.questions} answers={Object.fromEntries((attempt.review[set.id] ?? []).map((item) => [item.id, item.given]))} graded={attempt.review[set.id]} onAnswer={() => {}} />}
    </Screen>
  );
}
