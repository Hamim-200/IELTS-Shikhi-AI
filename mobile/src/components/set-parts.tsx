import { useEffect, useRef, useState } from "react";
import { ScrollView, View } from "react-native";
import { Check, CirclePlay, CircleStop, X } from "lucide-react-native";
import { Pressable } from "react-native";
import { TFNG } from "@/components/lesson/question";
import { RichText } from "@/components/rich-text";
import { Button, Card, Field, Note, Text } from "@/components/ui";
import { countWords, plural } from "@/lib/format";
import { useColors } from "@/lib/theme";
import type { GradedAnswer, PracticeSet, PublicQuestion } from "@/lib/types";
import { playScript } from "@/lib/voice";

// The parts of a practice set. Mock tests use them too.

/** The passage, recording or task. In a mock test the script stays hidden and plays once. */
export function Material({ set, exam, showScript }: { set: PracticeSet; exam?: boolean; showScript?: boolean }) {
  return (
    <>
      {set.instructions ? <Text soft>{set.instructions}</Text> : null}
      {set.skill === "listening" ? <Listen script={set.text} once={exam} showScript={showScript} /> : set.text ? <Card><RichText text={set.text} /></Card> : null}
      {set.table && <Table rows={set.table} />}
      {!exam && set.tipBn ? <Note tone="amber" text={set.tipBn} /> : null}
    </>
  );
}

function Listen({ script, once, showScript }: { script: string; once?: boolean; showScript?: boolean }) {
  const [playing, setPlaying] = useState(false);
  const [plays, setPlays] = useState(0);
  const stop = useRef<() => void>(undefined);
  useEffect(() => () => stop.current?.(), []);
  function toggle() {
    if (playing) {
      stop.current?.();
      return setPlaying(false);
    }
    setPlaying(true);
    setPlays(plays + 1);
    stop.current = playScript(script, (failed) => {
      setPlaying(false);
      if (failed) setPlays((count) => count - 1); // A test recording that never played doesn't count.
    });
  }
  const used = once && plays > 0;
  return (
    <Card>
      <Text soft size="sm">{once ? "You can play the recording once, like in the real test." : "Play it as often as you like. Try once without the script first."}</Text>
      <Button icon={playing ? CircleStop : CirclePlay} label={playing ? (once ? "Playing…" : "Stop") : used ? "Already played" : "Play recording"} disabled={used} onPress={toggle} />
      {showScript && <RichText text={script.replace(/^([A-Z][\w .'-]{0,24}):/gm, "**$1:**")} />}
    </Card>
  );
}

function Table({ rows }: { rows: string[][] }) {
  const colors = useColors();
  return (
    <ScrollView horizontal>
      <View style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 12, overflow: "hidden" }}>
        {rows.map((row, r) => (
          <View key={r} style={{ flexDirection: "row", backgroundColor: r ? colors.card : colors.muted }}>
            {row.map((cell, c) => <View key={c} style={{ width: c ? 96 : 140, padding: 10, borderTopWidth: r ? 1 : 0, borderLeftWidth: c ? 1 : 0, borderColor: colors.border }}><Text size="sm" kind={r && c ? "body" : "bold"}>{cell}</Text></View>)}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

type QuestionsProps = { questions: PublicQuestion[]; answers: Record<string, string>; onAnswer: (id: string, value: string) => void; graded?: GradedAnswer[] };
export function Questions({ questions, answers, onAnswer, graded }: QuestionsProps) {
  return questions.map((question, index) => <QuestionCard key={question.id} number={index + 1} question={question} value={answers[question.id] ?? ""} onChange={(value) => onAnswer(question.id, value)} result={graded?.find((item) => item.id === question.id)} />);
}

function QuestionCard({ number, question, value, onChange, result }: { number: number; question: PublicQuestion; value: string; onChange: (value: string) => void; result?: GradedAnswer }) {
  const colors = useColors();
  const choices = question.type === "tfng" ? TFNG : (question.options ?? []);
  return (
    <Card style={result && { borderColor: result.correct ? colors.green : colors.red }}>
      <Text kind="bold">{number}. {question.prompt}</Text>
      {question.type === "gap" ? (
        <Field label="Your answer" value={value} onChangeText={onChange} editable={!result} autoCapitalize="none" autoCorrect={false} />
      ) : (
        <View style={{ gap: 8 }} accessibilityRole="radiogroup">
          {choices.map((choice) => {
            const on = value === choice;
            return (
              <Pressable key={choice} disabled={Boolean(result)} onPress={() => onChange(choice)} accessibilityRole="radio" accessibilityState={{ checked: on, disabled: Boolean(result) }} style={{ flexDirection: "row", alignItems: "center", gap: 11, minHeight: 48, borderRadius: 14, borderWidth: 1.5, paddingHorizontal: 13, paddingVertical: 8, borderColor: on ? colors.primary : colors.border, backgroundColor: on ? colors.tint : colors.card }}>
                <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: on ? colors.primary : colors.soft, alignItems: "center", justifyContent: "center" }}>{on && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary }} />}</View>
                <Text style={{ flex: 1 }}>{choice}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
      {result && (
        <View style={{ gap: 4 }}>
          <View style={{ flexDirection: "row", gap: 7, alignItems: "center" }}>
            {result.correct ? <Check size={18} color={colors.green} /> : <X size={18} color={colors.red} />}
            <Text kind="bold" color={result.correct ? colors.green : colors.red} style={{ flex: 1 }}>{result.correct ? "Correct" : `${result.given ? "" : "No answer. "}Correct answer: ${result.answer}`}</Text>
          </View>
          {result.explain ? <Text soft size="sm">{result.explain}</Text> : null}
        </View>
      )}
    </Card>
  );
}

export function AnswerBox({ value, onChange, minWords, label }: { value: string; onChange: (value: string) => void; minWords: number; label: string }) {
  const words = countWords(value);
  return <Field tall label={label} value={value} onChangeText={onChange} maxLength={12000} style={{ minHeight: 220 }} hint={`${plural(words, "word")}${minWords ? `, aim for at least ${minWords}` : ""}`} />;
}
