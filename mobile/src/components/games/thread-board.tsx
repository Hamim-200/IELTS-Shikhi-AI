import { useEffect, useRef, useState, type ComponentRef } from "react";
import { StyleSheet, View, type GestureResponderEvent } from "react-native";
import Animated, { useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming, type SharedValue } from "react-native-reanimated";
import { Volume2 } from "lucide-react-native";
import Svg, { Path } from "react-native-svg";
import { useStageWidth } from "@/components/games/play-kit";
import { useShake } from "@/components/lesson/parts";
import { Text } from "@/components/ui";
import { chime } from "@/lib/chime";
import { THREADS } from "@/lib/games/motifs";
import { gapSentence } from "@/lib/games/words";
import { sky } from "@/lib/theme";
import { banglaRecording } from "@/lib/bangla-voice";
import { say, sayBoth } from "@/lib/voice";
import type { GameWord } from "@/lib/types";

// The cloth with the words on the left and their partners on the right.
// Players pull a thread from one side to the other with a finger, or tap both ends. Every card says its words when it is touched.

export type Round = "bangla" | "synonym" | "sentence";
type Side = "left" | "right";
/** A place on the board: the side, and the number of the word. */
type Cell = { side: Side; word: number };

const GAP = 8;
const PAD = 11;
/** Space for the little speaker on the outer side of a card. */
const EAR = 21;
const LEAST = 58;
const AnimatedPath = Animated.createAnimatedComponent(Path);
const curve = (x1: number, y1: number, x2: number, y2: number) => {
  "worklet";
  const middle = (x1 + x2) / 2;
  return `M${x1} ${y1}C${middle} ${y1} ${middle} ${y2} ${x2} ${y2}`;
};

type Props = {
  round: Round;
  words: GameWord[];
  /** The order of the words on the right side. */
  order: number[];
  joined: number[];
  /** Shows the Bangla below the sentences. */
  hints: boolean;
  onTry: (left: number, right: number) => void;
};

export function ThreadBoard({ round, words, order, joined, hints, onTry }: Props) {
  const room = useStageWidth();
  const [picked, setPicked] = useState<Cell | null>(null);
  const [pulling, setPulling] = useState(false);
  /** The last wrong pair. The number makes the same mistake move again. */
  const [torn, setTorn] = useState<{ left: number; right: number; count: number } | null>(null);
  /** All rows are as high as the highest text, so both sides line up. */
  const [tallest, setTallest] = useState(LEAST);
  const start = useRef<{ cell: Cell; x: number; y: number; moved: boolean } | null>(null);
  const board = useRef<ComponentRef<typeof View>>(null);
  const corner = useRef({ x: 0, y: 0 });
  // The loose end of the thread that is being pulled.
  const endX = useSharedValue(0);
  const endY = useSharedValue(0);

  const middle = round === "sentence" ? 40 : room < 300 ? 46 : 62;
  const leftWidth = Math.floor((room - middle) * (round === "sentence" ? 0.37 : 0.5));
  const rightWidth = room - middle - leftWidth;
  const rowHeight = tallest + GAP;
  const height = rowHeight * words.length;
  const centre = (row: number) => (row + 0.5) * rowHeight;
  const rowOf = ({ side, word }: Cell) => (side === "left" ? word : order.indexOf(word));

  /** Says what is written on a card, so players who can't read English yet can play by ear. A sentence is read slowly, with a pause in place of the missing word. */
  function hear({ side, word }: Cell) {
    const card = words[word];
    if (side === "left") return say(card.word, undefined, true);
    if (round === "bangla") return say(card.meaningBn, undefined, true);
    if (round === "synonym") return sayBoth(card.synonym, card.synonymBn, true);
    sayBoth(joined.includes(word) ? card.example : (gapSentence(card) ?? card.example).replace("_____", "...").replace(/^\.+ /, ""), hints ? card.meaningBn : "", true, 0.75);
  }

  /** b is the side that was touched last. */
  function join(a: Cell, b: Cell) {
    const left = a.side === "left" ? a.word : b.word;
    const right = a.side === "left" ? b.word : a.word;
    setPicked(null);
    setTorn(left === right ? null : { left, right, count: (torn?.count ?? 0) + 1 });
    hear(b); // A right pair is read aloud by the game instead.
    onTry(left, right);
  }
  function tap(cell: Cell) {
    if (picked && picked.side !== cell.side) return join(picked, cell);
    setTorn(null);
    setPicked(picked?.side === cell.side && picked.word === cell.word ? null : cell);
    chime("tap", rowOf(cell) * 2);
    hear(cell);
  }

  /** The free place under the finger. */
  function cellAt(pageX: number, pageY: number): Cell | null {
    const x = pageX - corner.current.x;
    const row = Math.floor((pageY - corner.current.y) / rowHeight);
    if (row < 0 || row >= words.length || x < -20 || x > room + 20) return null;
    const side = x < leftWidth + 10 ? "left" : x > room - rightWidth - 10 ? "right" : null;
    const word = side === "left" ? row : order[row];
    return side && !joined.includes(word) ? { side, word } : null;
  }
  const touch = (cell: Cell) => ({
    onStartShouldSetResponder: () => true,
    onResponderGrant: ({ nativeEvent: { pageX, pageY } }: GestureResponderEvent) => {
      start.current = { cell, x: pageX, y: pageY, moved: false };
      board.current?.measureInWindow((x, y) => (corner.current = { x, y }));
      return true; // Keeps the page from scrolling on Android.
    },
    onResponderMove: ({ nativeEvent: { pageX, pageY } }: GestureResponderEvent) => {
      const from = start.current;
      if (!from) return;
      endX.value = pageX - corner.current.x;
      endY.value = pageY - corner.current.y;
      if (from.moved || Math.hypot(pageX - from.x, pageY - from.y) < 8) return;
      from.moved = true;
      setPicked(from.cell);
      setPulling(true);
      setTorn(null);
      hear(from.cell);
    },
    onResponderRelease: ({ nativeEvent: { pageX, pageY } }: GestureResponderEvent) => {
      const from = start.current;
      start.current = null;
      setPulling(false);
      if (!from) return;
      if (!from.moved) return tap(from.cell);
      const target = cellAt(pageX, pageY);
      if (target && target.side !== from.cell.side) join(from.cell, target);
      else setPicked(null);
    },
    onResponderTerminate: () => {
      start.current = null;
      setPulling(false);
      setPicked(null);
    },
    onResponderTerminationRequest: () => false,
  });

  const cell = (one: Cell) => {
    const done = joined.includes(one.word);
    return (
      <Cloth
        key={one.word}
        cell={one}
        word={words[one.word]}
        round={round}
        hint={hints}
        width={one.side === "left" ? leftWidth : rightWidth}
        height={tallest}
        done={done}
        on={!done && picked?.side === one.side && picked.word === one.word}
        torn={!done && torn?.[one.side] === one.word ? torn.count : 0}
        touch={done ? { onStartShouldSetResponder: () => true, onResponderRelease: () => hear(one) } : touch(one)}
        onActivate={() => (done ? hear(one) : tap(one))}
        onHeight={(size) => setTallest((old) => Math.max(old, size))}
      />
    );
  };
  const right = leftWidth + middle;
  return (
    <View ref={board} collapsable={false} style={{ height, flexDirection: "row", justifyContent: "space-between" }}>
      <View accessibilityLabel="Words" style={{ width: leftWidth }}>{words.map((_, word) => cell({ side: "left", word }))}</View>
      <View accessibilityLabel={round === "bangla" ? "Bangla meanings" : round === "synonym" ? "Synonyms" : "Sentences"} style={{ width: rightWidth }}>{order.map((word) => cell({ side: "right", word }))}</View>
      <View style={[StyleSheet.absoluteFill, { pointerEvents: "none" }]}>
        {joined.map((word) => <Thread key={word} path={curve(leftWidth, centre(word), right, centre(order.indexOf(word)))} color={THREADS[word]} width={room} height={height} from={leftWidth} to={right} />)}
        {torn && <TornThread key={torn.count} path={curve(leftWidth, centre(torn.left), right, centre(order.indexOf(torn.right)))} width={room} height={height} />}
        {pulling && picked && <LooseThread x={picked.side === "left" ? leftWidth : right} y={centre(rowOf(picked))} endX={endX} endY={endY} color={picked.side === "left" ? THREADS[picked.word] : "#ffffff"} width={room} height={height} />}
      </View>
    </View>
  );
}

type ClothProps = { cell: Cell; word: GameWord; round: Round; hint: boolean; width: number; height: number; done: boolean; on: boolean; torn: number; touch: object; onActivate: () => void; onHeight: (height: number) => void };
/** One piece of cloth with a word, and the sewing button that holds the thread. */
function Cloth({ cell: { side, word: number }, word, round, hint, width, height, done, on, torn, touch, onActivate, onHeight }: ClothProps) {
  const { style, shake } = useShake();
  useEffect(() => {
    if (torn) shake();
  }, [torn]);
  const thread = THREADS[side === "left" || done ? number : 0];
  const main = side === "left" ? word.word : round === "bangla" ? word.meaningBn : round === "synonym" ? word.synonym : done ? word.example : (gapSentence(word) ?? word.example);
  const below = side === "left" ? "" : round === "synonym" ? word.synonymBn : round === "sentence" && hint ? word.meaningBn : "";
  const sentence = side === "right" && round === "sentence";
  // A long word gets smaller letters, so it is never cut.
  const longest = Math.max(...main.split(" ").map((part) => part.length));
  const spoken = side === "left" || round !== "bangla" || banglaRecording(word.meaningBn) !== null;
  const room = width - PAD - (spoken ? EAR : PAD);
  const size = sentence ? "sm" : longest * 9 > room ? (longest * 8 > room ? "xs" : "sm") : longest * 10.5 > room ? "md" : "lg";
  return (
    <Animated.View style={[{ paddingVertical: GAP / 2 }, style]}>
      <View
        {...touch}
        accessible
        accessibilityRole="button"
        accessibilityLabel={below ? `${main}, ${below}` : main}
        accessibilityState={{ selected: on }}
        accessibilityActions={[{ name: "activate" }]}
        onAccessibilityAction={onActivate}
        style={[styles.cloth, { height, backgroundColor: torn ? "#ffd3cf" : done || on ? thread : "#f3f7f4" }, spoken && (side === "left" ? { paddingLeft: EAR } : { paddingRight: EAR }), on && { transform: [{ scale: 1.04 }], boxShadow: "0px 0px 0px 3px #ffffff" }]}
      >
        <View style={styles.stitch} />
        {/* A teacher's own Bangla has no recording, and many phones can't read it, so that card doesn't promise a sound. */}
        {spoken && <View style={[styles.ear, side === "left" ? { left: 7 } : { right: 7 }]}><Volume2 size={13} color="rgba(16,28,61,0.65)" /></View>}
        <View onLayout={({ nativeEvent }) => onHeight(Math.ceil(nativeEvent.layout.height) + 16)}>
          <Text kind="bold" size={size} color={sky.navy} center maxFontSizeMultiplier={1.25}>{main}</Text>
          {below ? <Text size="sm" color={sky.navy} center maxFontSizeMultiplier={1.25}>{below}</Text> : null}
        </View>
        <View style={[styles.button, side === "left" ? { right: -9 } : { left: -9 }, { backgroundColor: side === "right" && !done ? "#dfe8e4" : thread }]}>
          <View style={styles.hole} />
          <View style={styles.hole} />
        </View>
      </View>
    </Animated.View>
  );
}

type ThreadProps = { path: string; color: string; width: number; height: number };
/** A line of running stitch. */
function Stitches({ path, color, width, height }: ThreadProps) {
  return (
    <Svg width={width} height={height}>
      <Path d={path} fill="none" stroke="rgba(0,0,0,0.3)" strokeWidth={5} strokeLinecap="round" transform="translate(0 1)" />
      <Path d={path} fill="none" stroke={color} strokeWidth={4.5} strokeLinecap="round" strokeDasharray="10 8" />
    </Svg>
  );
}
/** A joined pair: the stitches appear from left to right. */
function Thread({ from, to, ...line }: ThreadProps & { from: number; to: number }) {
  const still = useReducedMotion();
  const sewn = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    sewn.value = withTiming(1, { duration: 450 });
  }, [sewn]);
  const style = useAnimatedStyle(() => ({ width: from - 4 + (to - from + 8) * sewn.value }));
  return <Animated.View style={[{ position: "absolute", left: 0, top: 0, height: line.height, overflow: "hidden" }, style]}><Stitches {...line} /></Animated.View>;
}
function TornThread(line: Omit<ThreadProps, "color">) {
  const gone = useSharedValue(0);
  useEffect(() => {
    gone.value = withDelay(350, withTiming(1, { duration: 400 }));
  }, [gone]);
  const style = useAnimatedStyle(() => ({ opacity: 1 - gone.value, transform: [{ translateY: gone.value * 14 }] }));
  return <Animated.View style={[StyleSheet.absoluteFill, style]}><Stitches {...line} color="#ff8a80" /></Animated.View>;
}
function LooseThread({ x, y, endX, endY, color, width, height }: { x: number; y: number; endX: SharedValue<number>; endY: SharedValue<number>; color: string; width: number; height: number }) {
  const line = useAnimatedProps(() => ({ d: curve(x, y, endX.value, endY.value) }));
  return <Svg width={width} height={height} style={{ position: "absolute", overflow: "visible" }}><AnimatedPath animatedProps={line} fill="none" stroke={color} strokeWidth={4.5} strokeLinecap="round" strokeDasharray="10 8" /></Svg>;
}

const styles = StyleSheet.create({
  cloth: { borderRadius: 13, alignItems: "center", justifyContent: "center", paddingHorizontal: PAD },
  stitch: { position: "absolute", inset: 4, borderRadius: 9, borderWidth: 1.5, borderStyle: "dashed", borderColor: "rgba(16,28,61,0.25)" },
  button: { position: "absolute", top: "50%", marginTop: -10, width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: "rgba(255,255,255,0.85)", flexDirection: "row", gap: 2, alignItems: "center", justifyContent: "center" },
  ear: { position: "absolute", top: 0, bottom: 0, justifyContent: "center" },
  hole: { width: 3.5, height: 3.5, borderRadius: 2, backgroundColor: "rgba(16,28,61,0.7)" },
});
