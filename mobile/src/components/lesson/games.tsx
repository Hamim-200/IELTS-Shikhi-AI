import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Check, RotateCcw, X } from "lucide-react-native";
import Animated, { interpolate, LinearTransition, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";
import { Arrive, Hear, Tile, useShake } from "@/components/lesson/parts";
import { Line } from "@/components/rich-text";
import { Text, TextButton } from "@/components/ui";
import { shuffle, type Pair } from "@/lib/lesson-steps";
import { plainText } from "@/lib/rich-text";
import { sky } from "@/lib/theme";
import type { Mistake } from "@/lib/types";
import { buzz, say } from "@/lib/voice";

// The small games inside a lesson. Each one calls onSolved when the learner gets it right.

export function FlipCards({ pairs }: { pairs: Pair[] }) {
  const [open, setOpen] = useState<number[]>([]);
  const all = open.length === pairs.length;
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Text size="sm" color={sky.soft}>Tap a card to turn it over.</Text>
        <TextButton color={sky.softBlue} label={all ? "Turn all back" : "Turn all over"} onPress={() => setOpen(all ? [] : pairs.map((_, index) => index))} />
      </View>
      {pairs.map((pair, index) => (
        <Arrive key={index} order={index}>
          <FlipCard pair={pair} open={open.includes(index)} onPress={() => setOpen((list) => (list.includes(index) ? list.filter((item) => item !== index) : [...list, index]))} />
        </Arrive>
      ))}
    </View>
  );
}

function FlipCard({ pair, open, onPress }: { pair: Pair; open: boolean; onPress: () => void }) {
  const still = useReducedMotion();
  const turn = useSharedValue(open ? 1 : 0);
  useEffect(() => {
    turn.value = withTiming(open ? 1 : 0, { duration: still ? 0 : 420 });
  }, [turn, open, still]);
  const front = useAnimatedStyle(() => ({ transform: [{ perspective: 900 }, { rotateX: `${interpolate(turn.value, [0, 1], [0, 180])}deg` }], opacity: turn.value < 0.5 ? 1 : 0 }));
  const back = useAnimatedStyle(() => ({ transform: [{ perspective: 900 }, { rotateX: `${interpolate(turn.value, [0, 1], [180, 360])}deg` }], opacity: turn.value < 0.5 ? 0 : 1 }));
  return (
    <Pressable onPress={() => { buzz("tap"); onPress(); }} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={open ? `${plainText(pair.term)}: ${plainText(pair.meaning)}` : plainText(pair.term)}>
      <Animated.View style={[styles.face, { backgroundColor: sky.panel, borderColor: sky.gold }, back]}>
        <Text kind="bold" size="xs" color={sky.soft}>{plainText(pair.term)}</Text>
        <Line text={pair.meaning} color="#fff" />
      </Animated.View>
      <Animated.View style={[styles.face, StyleSheet.absoluteFill, { backgroundColor: sky.blue, borderColor: sky.line, alignItems: "center" }, front]}>
        <Text kind="title" size="lg" color="#fff" center>{plainText(pair.term)}</Text>
      </Animated.View>
    </Pressable>
  );
}

export function MatchGame({ pairs, seed, onSolved }: { pairs: Pair[]; seed: string; onSolved: () => void }) {
  const [right] = useState(() => shuffle(pairs.map((_, index) => index), seed));
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState<number[]>([]);
  const [miss, setMiss] = useState<number | null>(null);
  const { style, shake } = useShake();

  function choose(index: number) {
    if (picked === null) return;
    if (index !== picked) {
      setMiss(index);
      buzz("wrong");
      return shake();
    }
    const next = [...done, index];
    setDone(next);
    setPicked(null);
    setMiss(null);
    buzz("right");
    if (next.length === pairs.length) onSolved();
  }
  const status = done.length === pairs.length ? "All matched!" : miss !== null ? "Not that one. Try another." : picked === null ? "Tap a word on the left, then its partner on the right." : "Now tap its partner.";
  return (
    <View style={{ gap: 14 }}>
      <Text color={sky.soft} accessibilityLiveRegion="polite">{status}</Text>
      <Animated.View style={[{ flexDirection: "row", gap: 10 }, style]}>
        <View style={{ flex: 2, gap: 10 }}>
          {pairs.map((pair, index) => (
            <Tile key={index} look={done.includes(index) ? "good" : picked === index ? "picked" : "idle"} checked={picked === index} disabled={done.includes(index)} onPress={() => { buzz("tap"); setPicked(index); setMiss(null); }}>
              <Text kind="bold" size="sm" color="#fff">{plainText(pair.term)}</Text>
            </Tile>
          ))}
        </View>
        <View style={{ flex: 3, gap: 10 }}>
          {right.map((index) => (
            <Tile key={index} look={done.includes(index) ? "good" : miss === index ? "wrong" : "idle"} disabled={done.includes(index) || picked === null} onPress={() => choose(index)}>
              <Text size="sm" color="#fff">{plainText(pairs[index].meaning)}</Text>
            </Tile>
          ))}
        </View>
      </Animated.View>
    </View>
  );
}

export function SpotGame({ mistake, betterFirst, onSolved }: { mistake: Mistake; betterFirst: boolean; onSolved: () => void }) {
  const [picked, setPicked] = useState<string | null>(null);
  const { style, shake } = useShake();
  const options = betterFirst ? [mistake.right, mistake.wrong] : [mistake.wrong, mistake.right];
  const right = picked === mistake.right;
  function choose(option: string) {
    setPicked(option);
    if (option === mistake.right) buzz("right");
    else {
      buzz("wrong");
      shake();
    }
    onSolved();
  }
  return (
    <View style={{ gap: 14 }}>
      <Animated.View style={[{ gap: 12 }, style]}>
        {options.map((option) => {
          const good = option === mistake.right;
          return (
            <Tile key={option} look={picked === null ? "idle" : good ? "good" : "wrong"} disabled={picked !== null} onPress={() => choose(option)} style={{ minHeight: 78 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                {picked !== null && (good ? <Check size={20} color={sky.green} /> : <X size={20} color={sky.rose} />)}
                <Text kind="medium" size="lg" color="#fff" style={[{ flex: 1 }, picked !== null && !good && { textDecorationLine: "line-through" }]}>{option}</Text>
              </View>
            </Tile>
          );
        })}
      </Animated.View>
      {picked !== null && (
        <Arrive style={styles.note}>
          <Text kind="title" color="#fff" accessibilityLiveRegion="polite">{right ? "Yes, that's the better one." : "Look again: the other one is better."}</Text>
          {mistake.whyBn ? <Text color={sky.soft}>{mistake.whyBn}</Text> : null}
          <Hear text={mistake.right} />
        </Arrive>
      )}
    </View>
  );
}

export function BuildGame({ sentence, words, onSolved }: { sentence: string; words: string[]; onSolved: () => void }) {
  const [line, setLine] = useState<number[]>([]);
  const [state, setState] = useState<"open" | "wrong" | "right">("open");
  const { style, shake } = useShake();
  function add(index: number) {
    const next = [...line, index];
    setLine(next);
    if (next.length < words.length) return buzz("tap");
    if (next.map((item) => words[item]).join(" ") === sentence) {
      setState("right");
      buzz("right");
      say(sentence);
      onSolved();
    } else {
      setState("wrong");
      buzz("wrong");
      shake();
    }
  }
  const reset = (next: number[]) => {
    setLine(next);
    setState("open");
  };
  return (
    <View style={{ gap: 22 }}>
      <Animated.View style={[styles.sentence, { borderColor: state === "right" ? sky.green : state === "wrong" ? sky.rose : sky.line }, style]}>
        {line.length === 0 && <Text color={sky.soft}>Tap the words below in the right order.</Text>}
        {line.map((index, place) => (
          <Chip key={index} word={words[index]} light disabled={state === "right"} label={`Take back ${words[index]}`} onPress={() => reset(line.filter((_, i) => i !== place))} />
        ))}
      </Animated.View>
      <View style={styles.words}>
        {words.map((word, index) => !line.includes(index) && <Chip key={index} word={word} label={word} onPress={() => add(index)} />)}
      </View>
      {state === "right" && <Text kind="title" size="lg" color={sky.green} accessibilityLiveRegion="polite">Perfect sentence!</Text>}
      {state === "wrong" && (
        <View style={{ gap: 6 }}>
          <Text color="#fff" accessibilityLiveRegion="polite">Not quite. Tap a word to take it back.</Text>
          <Pressable onPress={() => reset([])} accessibilityRole="button" style={{ flexDirection: "row", gap: 7, alignItems: "center", minHeight: 44 }}><RotateCcw size={17} color={sky.softBlue} /><Text kind="bold" color={sky.softBlue}>Start over</Text></Pressable>
        </View>
      )}
    </View>
  );
}
function Chip({ word, label, light, disabled, onPress }: { word: string; label: string; light?: boolean; disabled?: boolean; onPress: () => void }) {
  return (
    <Animated.View layout={LinearTransition.duration(180)}>
      <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} style={[styles.chip, light ? { backgroundColor: "#fff", borderColor: "#fff" } : { backgroundColor: sky.royal, borderColor: sky.line }]}>
        <Text kind="bold" size="lg" color={light ? sky.navy : "#fff"}>{word}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  face: { borderWidth: 1.5, borderRadius: 18, padding: 16, minHeight: 92, justifyContent: "center", gap: 4, backfaceVisibility: "hidden" },
  note: { borderRadius: 18, borderWidth: 1, borderColor: sky.line, backgroundColor: sky.glass, padding: 16, gap: 6 },
  sentence: { minHeight: 92, borderRadius: 20, borderWidth: 2, borderStyle: "dashed", padding: 14, flexDirection: "row", flexWrap: "wrap", gap: 8, alignItems: "center" },
  words: { flexDirection: "row", flexWrap: "wrap", gap: 9, minHeight: 54 },
  chip: { borderRadius: 14, borderWidth: 1, paddingHorizontal: 15, minHeight: 46, justifyContent: "center" },
});
