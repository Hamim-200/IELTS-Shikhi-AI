import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View, type ScrollViewInstance } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowLeft, Clock, X } from "lucide-react-native";
import Animated, { FadeInLeft, FadeInRight } from "react-native-reanimated";
import { Logo } from "@/components/logo";
import { BuildGame, FlipCards, MatchGame, SpotGame } from "@/components/lesson/games";
import { Confetti, FinishStep } from "@/components/lesson/finish";
import { FlightBar, Hear } from "@/components/lesson/parts";
import { QuestionStep } from "@/components/lesson/question";
import { PlanNeeded } from "@/components/plan-needed";
import { Blocks } from "@/components/rich-text";
import { Sky } from "@/components/sky";
import { Button, goBack, Screen, Text, Waiting } from "@/components/ui";
import { act, get } from "@/lib/api";
import { confirm } from "@/lib/dialogs";
import { toSteps, type LessonStep, type PlayerLesson } from "@/lib/lesson-steps";
import { plainText } from "@/lib/rich-text";
import { sky } from "@/lib/theme";
import type { GradedAnswer, LessonResult } from "@/lib/types";
import { buzz, hush } from "@/lib/voice";

// A lesson as a short flight: one small step at a time, like on the website.

type Data = { lesson: PlayerLesson; next: { id: string; title: string } | null; locked: false } | { locked: true; title: string };

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  // A different lesson starts from the beginning.
  return <Load key={id} id={id} />;
}

function Load({ id }: { id: string }) {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<{ message: string } | null>(null);
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    let active = true;
    get<Data>(`/lesson/${id}`).then((fresh) => active && setData(fresh), (problem: Error) => active && setError(problem));
    return () => void (active = false);
  }, [id, turn]);
  if (!data) return <Screen back><Waiting error={error} retry={() => { setError(null); setTurn(turn + 1); }} /></Screen>;
  if (data.locked) return <PlanNeeded title={data.title} what="This lesson" />;
  return <Player lesson={data.lesson} next={data.next} />;
}

const labels: Record<LessonStep["kind"], string> = { intro: "Ready to fly", learn: "Learn", bangla: "বাংলায় ব্যাখ্যা", match: "Game", spot: "Challenge", build: "Challenge", question: "Quiz", finish: "Landed" };
function heading(step: LessonStep, lesson: PlayerLesson) {
  switch (step.kind) {
    case "intro": return lesson.title;
    case "learn": return step.title || lesson.title;
    case "bangla": return lesson.titleBn || "বাংলায় ব্যাখ্যা";
    case "match": return "Match the pairs";
    case "spot": return "Which one is better?";
    case "build": return "Build the sentence";
    case "question": return step.question.prompt;
    case "finish": return "Lesson finished";
  }
}
/** The English text of a "learn" step, for the read-aloud button. */
const readable = (step: Extract<LessonStep, { kind: "learn" }>) =>
  step.blocks.flatMap((block) => (block.type === "cards" ? block.pairs.map((pair) => `${pair.term}: ${pair.meaning}`) : block.items)).map((item) => plainText(item).replace(/→/g, ", ").replace(/_+/g, " blank ")).join(". ");

function Player({ lesson, next }: { lesson: PlayerLesson; next: { id: string; title: string } | null }) {
  const insets = useSafeAreaInsets();
  const scroll = useRef<ScrollViewInstance>(null);
  const [steps] = useState(() => toSteps(lesson));
  const [flight, setFlight] = useState(0); // a new number restarts the lesson
  const [current, setCurrent] = useState(0);
  const [forward, setForward] = useState(true);
  const [solved, setSolved] = useState<number[]>([]);
  const [results, setResults] = useState<Record<string, GradedAnswer>>({});
  const [result, setResult] = useState<LessonResult | null>(null);
  const [error, setError] = useState("");
  const saving = useRef(false);
  useEffect(() => hush, []);

  const step = steps[current];
  const last = steps.length - 1;
  const game = step.kind === "match" || step.kind === "spot" || step.kind === "build" || step.kind === "question";
  const ready = !game || (step.kind === "question" ? Boolean(results[step.question.id]) : solved.includes(current));
  // Right answers in a row up to the current question.
  let combo = 0;
  for (const item of steps.slice(0, current + 1)) if (item.kind === "question") combo = results[item.question.id]?.correct ? combo + 1 : 0;

  async function save() {
    if (saving.current) return;
    saving.current = true;
    setError("");
    try {
      const answers = Object.fromEntries(Object.values(results).map((item) => [item.id, item.given]));
      setResult(await act<LessonResult>("submitLesson", [lesson.id, answers]));
      buzz("right");
    } catch (problem) {
      setError((problem as Error).message);
    } finally {
      saving.current = false;
    }
  }
  function go(to: number) {
    hush();
    setForward(to > current);
    setCurrent(to);
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (to === last && !result) void save();
  }
  function again() {
    setFlight(flight + 1);
    setCurrent(0);
    setSolved([]);
    setResults({});
    setResult(null);
  }
  function close() {
    if (current === 0 || current === last) return goBack();
    confirm("Leave this lesson?", "Your answers in this lesson won't be saved.", "Leave", goBack);
  }
  const solve = () => setSolved((list) => [...list, current]);
  const finished = step.kind === "finish" && result;
  return (
    <Sky style={{ flex: 1 }}>
      <StatusBar style="light" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <View style={{ flexDirection: "row", alignItems: "center", paddingTop: insets.top + 8, paddingHorizontal: 12 }}>
          <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="Close the lesson" style={{ width: 46, height: 46, alignItems: "center", justifyContent: "center" }}><X color="#fff" size={25} /></Pressable>
          <FlightBar current={current} total={steps.length} />
        </View>
        <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, padding: 22, paddingTop: 24, width: "100%", maxWidth: 640, alignSelf: "center", justifyContent: step.kind === "intro" ? "center" : "flex-start" }}>
          <Animated.View key={`${flight}-${current}`} entering={(forward ? FadeInRight : FadeInLeft).duration(260)} style={{ gap: 20 }}>
            {step.kind === "intro" && <Logo light />}
            <View style={{ gap: 4 }}>
              <Text kind="bold" size="sm" color={sky.gold}>{labels[step.kind]}{step.kind === "question" ? ` · ${step.number} of ${step.total}` : ""}</Text>
              <Text kind="heading" size="xxl" color="#fff" accessibilityRole="header" style={step.kind === "intro" ? { fontSize: 38, lineHeight: 46 } : null}>{heading(step, lesson)}</Text>
            </View>
            {step.kind === "intro" && (
              <View style={{ gap: 16 }}>
                {lesson.titleBn ? <Text size="xl" color="#fff">{lesson.titleBn}</Text> : null}
                <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}><Clock size={17} color={sky.soft} /><Text color={sky.soft}>About {lesson.minutes} minutes, {steps.length - 2} short steps</Text></View>
              </View>
            )}
            {step.kind === "learn" && (
              <>
                {step.blocks.map((block, index) => (block.type === "cards" ? <FlipCards key={index} pairs={block.pairs} /> : <Blocks key={index} blocks={[block]} color="#fff" size="lg" />))}
                <Hear text={readable(step)} label="Read this to me" />
              </>
            )}
            {step.kind === "bangla" && <Blocks blocks={step.blocks} color="#fff" size="lg" />}
            {step.kind === "match" && <MatchGame pairs={step.pairs} seed={lesson.id} onSolved={solve} />}
            {step.kind === "spot" && <SpotGame mistake={step.mistake} betterFirst={step.betterFirst} onSolved={solve} />}
            {step.kind === "build" && <BuildGame sentence={step.sentence} words={step.words} onSolved={solve} />}
            {step.kind === "question" && <QuestionStep lessonId={lesson.id} question={step.question} result={results[step.question.id]} combo={combo} onResult={(answer) => setResults((all) => ({ ...all, [answer.id]: answer }))} />}
            {step.kind === "finish" && <FinishStep result={result} error={error} next={next} link={lesson.link} onSave={() => void save()} onAgain={again} />}
          </Animated.View>
        </ScrollView>
        <View style={{ flexDirection: "row", gap: 12, padding: 16, paddingBottom: insets.bottom + 14, borderTopWidth: 1, borderColor: sky.line, width: "100%", maxWidth: 640, alignSelf: "center" }}>
          {current === last ? (
            <Button style={{ flex: 1 }} look="quiet" label="Back to my lessons" onPress={() => router.dismissTo("/learn")} />
          ) : (
            <>
              {current > 0 && <Pressable onPress={() => go(current - 1)} accessibilityRole="button" accessibilityLabel="Back one step" style={{ width: 52, height: 52, borderRadius: 26, borderWidth: 1, borderColor: sky.line, alignItems: "center", justifyContent: "center" }}><ArrowLeft color="#fff" size={21} /></Pressable>}
              <Button style={[{ flex: 1 }, !ready && { backgroundColor: "transparent", borderColor: sky.line }]} look={ready ? "gold" : "main"} label={current === 0 ? "Take off" : !ready ? "Skip" : current === last - 1 ? "Finish" : "Continue"} onPress={() => go(current + 1)} />
            </>
          )}
        </View>
      </KeyboardAvoidingView>
      {finished && result.graded.correct * 2 >= result.graded.total && <Confetti />}
    </Sky>
  );
}
