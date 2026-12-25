import { useState } from "react";
import { TextInput, View } from "react-native";
import { Check, X } from "lucide-react-native";
import Animated from "react-native-reanimated";
import { Arrive, Tile, useShake } from "@/components/lesson/parts";
import { Button, Text } from "@/components/ui";
import { act } from "@/lib/api";
import { font, sky } from "@/lib/theme";
import type { GradedAnswer, PublicQuestion } from "@/lib/types";
import { useTask } from "@/lib/use-task";
import { buzz } from "@/lib/voice";

export const TFNG = ["True", "False", "Not Given"];

/** One quiz question. The website marks it, so the right answer isn't on the phone before you answer. */
export function QuestionStep({ lessonId, question, result, combo, onResult }: { lessonId: string; question: PublicQuestion; result?: GradedAnswer; combo: number; onResult: (answer: GradedAnswer) => void }) {
  const [given, setGiven] = useState("");
  const { busy, run } = useTask();
  const { style, shake } = useShake();
  const choices = question.type === "tfng" ? TFNG : (question.options ?? []);
  const send = (value: string) => {
    setGiven(value);
    void run(async () => {
      const { answer } = await act<{ answer: GradedAnswer }>("checkLessonAnswer", [lessonId, question.id, value]);
      onResult(answer);
      buzz(answer.correct ? "right" : "wrong");
      if (!answer.correct) shake();
    });
  };
  return (
    <View style={{ gap: 14 }}>
      <Animated.View style={[{ gap: 11 }, style]}>
        {question.type === "gap" ? (
          <>
            <TextInput value={result?.given ?? given} onChangeText={setGiven} editable={!result && !busy} placeholder="Your answer" placeholderTextColor={sky.soft} accessibilityLabel="Your answer" autoCapitalize="none" autoCorrect={false} returnKeyType="done" onSubmitEditing={() => given.trim() && send(given)} style={{ borderWidth: 1.5, borderColor: result ? (result.correct ? sky.green : sky.rose) : sky.line, backgroundColor: sky.glass, borderRadius: 18, minHeight: 58, paddingHorizontal: 17, fontSize: 18, fontFamily: font.medium, color: "#fff" }} />
            {!result && <Button label="Check" busy={busy} disabled={!given.trim()} onPress={() => send(given)} />}
          </>
        ) : (
          choices.map((choice) => {
            const right = result?.answer === choice;
            const mine = (result?.given ?? given) === choice;
            return (
              <Tile key={choice} look={!result ? (mine && busy ? "picked" : "idle") : right ? "good" : mine ? "wrong" : "idle"} disabled={busy || Boolean(result)} onPress={() => send(choice)}>
                <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
                  {result && right && <Check size={19} color={sky.green} />}
                  {result && mine && !right && <X size={19} color={sky.rose} />}
                  <Text kind="medium" size="lg" color="#fff" style={{ flex: 1 }}>{choice}</Text>
                </View>
              </Tile>
            );
          })
        )}
      </Animated.View>
      {result && (
        <Arrive style={{ borderRadius: 18, borderWidth: 1, borderColor: sky.line, backgroundColor: sky.glass, padding: 16, gap: 5 }}>
          <Text kind="title" color={result.correct ? sky.green : sky.rose} accessibilityLiveRegion="polite">{result.correct ? (combo > 1 ? `Right! ${combo} in a row.` : "Right!") : `The answer is: ${result.answer}`}</Text>
          {result.explain ? <Text color={sky.soft}>{result.explain}</Text> : null}
        </Arrive>
      )}
    </View>
  );
}
