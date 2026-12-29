import { useEffect, useRef, useState, type ComponentRef } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Lightbulb, RotateCcw } from "lucide-react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { flowLines, Flyer } from "@/components/games/flyer";
import { Bangla, Feedback, GoldButton, HearRow, Listen, NextButton, PAD, PlayBar, praise, QuietButton, RewardChips, Score, useRow, useStageWidth } from "@/components/games/play-kit";
import { Site, Town } from "@/components/games/town";
import { useShake } from "@/components/lesson/parts";
import { Confetti } from "@/components/lesson/finish";
import { Text } from "@/components/ui";
import { act } from "@/lib/api";
import { chime, readAloud } from "@/lib/chime";
import { buildingAt, rightFromStart } from "@/lib/games/town";
import { sky } from "@/lib/theme";
import type { BuildItem, SentenceBuild } from "@/lib/types";
import { useTask } from "@/lib/use-task";
import { say, sayBoth } from "@/lib/voice";

// One building of Sentence Builder, like builder-game.tsx on the website: look at the plan (one grammar pattern),
// then build five sentences from bricks. Each right sentence is a floor. Sentences with a mistake come back at the end.

const RED = "#b3431e";
const soft = "rgba(16,28,61,0.75)";
type Reply = { build: SentenceBuild };

/** plan: the pattern. A place is a sentence. null: the building is finished. */
type Place = "plan" | { index: number; repair: boolean } | null;

function nextPlace(items: BuildItem[]): Exclude<Place, "plan"> {
  const fresh = items.findIndex((item) => !item.built);
  if (fresh >= 0) return { index: fresh, repair: false };
  const again = items.findIndex((item) => item.misses > 0 && !item.fixed);
  return again >= 0 ? { index: again, repair: true } : null;
}
const startPlace = (items: BuildItem[]): Place => (items[0].built ? nextPlace(items) : "plan");

export function BuilderGame({ first, toTop }: { first: SentenceBuild; toTop: () => void }) {
  const [build, setBuild] = useState(first);
  const [place, setPlace] = useState<Place>(() => startPlace(first.items));
  const { row, bestRow, answer, resetRow } = useRow();
  const { busy, run } = useTask();
  const stage = useStageWidth() + 2 * PAD;

  const go = (next: Place) => {
    setPlace(next);
    toTop();
  };
  const more = () =>
    void run(async () => {
      const { build: next } = await act<Reply>("nextBuild", [build.level]);
      setBuild(next);
      go(startPlace(next.items));
      resetRow();
    });

  if (!place) return <BuildingDone build={build} bestRow={bestRow} busy={busy} onMore={more} />;

  const type = buildingAt(build.town.length);
  const xp = build.items.reduce((sum, item) => sum + (item.reward?.xp ?? 0), 0);
  const label = place === "plan" ? `New building: ${type.name}` : place.repair ? "Repair" : `Sentence ${place.index + 1} of ${build.items.length}`;
  return (
    <View style={styles.card}>
      <Site key={build.id} type={type} floors={build.items.filter((item) => item.built).length} width={stage} />
      <View style={{ paddingHorizontal: PAD, paddingTop: 6, paddingBottom: 24, gap: 6 }}>
        <PlayBar label={label} row={row} xp={xp} color={sky.navy} accent={RED} />
        <Animated.View key={`${build.id}-${place === "plan" ? place : `${place.index}-${place.repair}`}`} entering={FadeIn.duration(160)} style={{ gap: 14 }}>
          {place === "plan" ? <Plan pattern={build.pattern} onDone={() => go(nextPlace(build.items))} /> : <SentenceStep build={build} index={place.index} repair={place.repair} row={row} onAnswer={answer} onSaved={setBuild} onDone={() => go(nextPlace(build.items))} />}
        </Animated.View>
      </View>
    </View>
  );
}

/** The pattern as an architect's plan, with the parts of the sentence in order. */
function Plan({ pattern, onDone }: { pattern: SentenceBuild["pattern"]; onDone: () => void }) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const grid = [...Array.from({ length: Math.ceil(size.width / 20) }, (_, i) => `M${i * 20} 0V${size.height}`), ...Array.from({ length: Math.ceil(size.height / 20) }, (_, i) => `M0 ${i * 20}H${size.width}`)].join("");
  return (
    <>
      <View onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })} style={{ borderRadius: 18, overflow: "hidden", backgroundColor: "#1f4fc0", padding: 18, gap: 18 }}>
        <Svg width={size.width} height={size.height} style={{ position: "absolute" }}><Path d={grid} stroke="rgba(255,255,255,0.12)" strokeWidth={1} /></Svg>
        <Text kind="heading" size="xl" color="#fff" center accessibilityRole="header">{pattern.name}</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: 8 }}>
          {pattern.parts.map((part, i) => (
            <View key={i} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              {i > 0 && <Text kind="bold" size="lg" color="#fff">+</Text>}
              <Pressable onPress={() => sayBoth(part.en.replaceAll(" / ", ", "), part.bn)} accessibilityRole="button" accessibilityHint="Reads it aloud" style={({ pressed }) => [styles.part, pressed && { opacity: 0.6 }]}>
                <Text kind="bold" color="#fff" center>{part.en}</Text>
                {part.bn ? <Text size="sm" color="#fff" center>{part.bn}</Text> : null}
              </Pressable>
            </View>
          ))}
        </View>
        <Text color="#fff" center>{pattern.tip}</Text>
      </View>
      <NextButton label="Start building" onPress={onDone} />
    </>
  );
}

const BRICK = 50;
const EDGE = 5;
type BrickLook = "loose" | "laid" | "right" | "wrong" | "later" | "off";
function Brick({ text, look, onWidth }: { text: string; look: BrickLook; onWidth?: (width: number) => void }) {
  const dark = look === "wrong" || look === "later";
  const back = { loose: "#c4432a", laid: "#c4432a", right: "#047857", wrong: "#ffd23f", later: "#d9d5e6", off: "#c4432a" }[look];
  return (
    <View onLayout={onWidth && (({ nativeEvent }) => onWidth(Math.ceil(nativeEvent.layout.width)))} style={[styles.brick, { backgroundColor: back, opacity: look === "off" ? 0.6 : 1 }, look === "wrong" && { borderColor: sky.navy }, (look === "loose" || look === "off") && { boxShadow: `inset 0px 2px 0px rgba(255,255,255,0.25), 0px ${EDGE}px 0px #7f2514` }]}>
      {look === "wrong" && <LinearGradient colors={["#fff0b3", "#ffd23f"]} style={StyleSheet.absoluteFill} />}
      <Text kind="bold" size="lg" color={dark ? sky.navy : "#fff"} maxFontSizeMultiplier={1.2} numberOfLines={1}>{text}</Text>
    </View>
  );
}

type StepProps = { build: SentenceBuild; index: number; repair: boolean; row: number; onAnswer: (clean: boolean) => void; onSaved: (build: SentenceBuild) => void; onDone: () => void };
function SentenceStep({ build, index, repair, row, onAnswer, onSaved, onDone }: StepProps) {
  const item = build.items[index];
  const sentence = item.bricks.join(" ");
  /** The bricks on the wall, by their number in the yard. */
  const [placed, setPlaced] = useState<number[]>([]);
  /** No mistake and no help so far. */
  const [clean, setClean] = useState(true);
  const [widths, setWidths] = useState<Record<number, number>>({});
  const { style, shake } = useShake();
  const { busy, run } = useTask();
  /** Mistakes and help are sent in the background. The next save waits for them, so they always count. */
  const sending = useRef<Promise<unknown>>(Promise.resolve());

  const texts = placed.map((brick) => item.yard[brick]);
  const full = placed.length === item.bricks.length;
  const good = rightFromStart(texts, item.bricks);
  const right = full && good === item.bricks.length;
  const wrong = full && !right;
  const saved = right && (repair ? item.fixed : item.built);
  const reward = repair ? null : item.reward;

  const check = async (bricks: string[] | null) => onSaved((await act<Reply>("checkSentence", [build.id, index, bricks])).build);
  const reportMiss = (bricks: string[] | null) => {
    sending.current = check(bricks).catch(() => {});
  };
  const save = () => void run(async () => {
    await sending.current;
    await check(item.bricks);
  });

  function lay(brick: number) {
    if (full || placed.includes(brick)) return;
    const next = [...placed, brick];
    setPlaced(next);
    say(item.yard[brick], undefined, true);
    if (next.length < item.bricks.length) return chime("tap", next.length * 2);
    finish(next, clean);
  }
  function finish(next: number[], stillClean: boolean) {
    const bricks = next.map((brick) => item.yard[brick]);
    const ok = rightFromStart(bricks, item.bricks) === item.bricks.length;
    chime(ok ? "right" : "wrong", ok ? row : 0);
    if (ok) {
      readAloud(sentence);
      if (stillClean) onAnswer(true);
      return save();
    }
    shake();
    // Only the first mistake counts.
    if (stillClean) {
      onAnswer(false);
      reportMiss(bricks);
    }
    setClean(false);
  }
  /** Keeps the bricks that are right, and puts the others back in the yard. */
  const again = () => setPlaced(placed.slice(0, good));
  /** Every tap on a brick says its word. In a finished sentence that is all it does. */
  function tapPlaced(brick: number) {
    say(item.yard[brick], undefined, true);
    if (wrong) again();
    else if (!right) setPlaced(placed.filter((one) => one !== brick));
  }

  /** Keeps what is right and lays the next right brick. */
  function help() {
    const kept = placed.slice(0, good);
    const brick = item.yard.findIndex((text, i) => text === item.bricks[good] && !kept.includes(i));
    const next = [...kept, brick];
    if (clean) {
      onAnswer(false);
      reportMiss(null);
    }
    setClean(false);
    setPlaced(next);
    say(item.yard[brick], undefined, true);
    if (next.length === item.bricks.length) finish(next, false);
    else chime("tap", next.length * 2);
  }

  // Where every brick is: on the wall in its order, or in the yard in its own place.
  const room = useStageWidth();
  const ready = item.yard.every((_, i) => widths[i]);
  const inWall = 10;
  const next = 46;
  const wall = flowLines([...placed.map((brick) => widths[brick] ?? 0), ...(full ? [] : [next])], room - 2 * inWall, 6, BRICK, 8);
  // The wall never gets lower than the finished sentence, so the yard stays where it is.
  const lowest = flowLines(item.bricks.map((text) => widths[item.yard.indexOf(text)] ?? 0), room - 2 * inWall, 6, BRICK, 8).height;
  const wallHeight = Math.max(wall.height, lowest) + 2 * inWall;
  const yard = flowLines(item.yard.map((_, i) => widths[i] ?? 0), room, 9, BRICK + EDGE, 9);
  const yardTop = wallHeight + 8 + 16;
  const frame = useRef<ComponentRef<typeof View>>(null);
  function drop(brick: number, pageX: number, pageY: number) {
    frame.current?.measureInWindow((x, y) => {
      if (pageX > x && pageX < x + room && pageY > y - 24 && pageY < y + wallHeight + 28) lay(brick);
    });
  }

  return (
    <>
      <View>
        <Text kind="bold" size="sm" color={soft} center accessibilityRole="header">{repair ? "You missed this one before. Build it again" : "Build this sentence. One brick doesn't belong"}</Text>
        <Bangla text={item.bangla} color={sky.navy} size={23} />
      </View>
      <View ref={frame} collapsable={false} style={{ height: right ? wallHeight + 8 : yardTop + yard.height + EDGE }}>
        <Animated.View style={style}>
          <View style={{ height: wallHeight + 8, borderRadius: 18, borderBottomWidth: 8, borderColor: right ? "#047857" : "#b9b4cc", backgroundColor: "#eceaf3" }} />
          {!full && ready && <View style={[styles.slot, { width: next, left: inWall + wall.spots[placed.length].x, top: inWall + wall.spots[placed.length].y }]}><Text kind="bold" color={soft}>{placed.length + 1}</Text></View>}
          {ready && !right && item.yard.map((_, i) => <View key={i} style={[styles.empty, { width: widths[i], left: yard.spots[i].x, top: yardTop + yard.spots[i].y }]} />)}
          {ready && item.yard.map((text, brick) => {
            const at = placed.indexOf(brick);
            const onWall = at >= 0;
            if (right && !onWall) return null;
            const spot = onWall ? { x: inWall + wall.spots[at].x, y: inWall + wall.spots[at].y } : { x: yard.spots[brick].x, y: yardTop + yard.spots[brick].y };
            const look: BrickLook = !onWall ? (full ? "off" : "loose") : !full ? "laid" : at < good ? "right" : at === good ? "wrong" : "later";
            return (
              <Flyer key={brick} {...spot} disabled={full && !onWall} label={onWall ? `${text}, brick ${at + 1}${full ? (at < good ? ", right" : at === good ? ", wrong" : "") : ""}` : text} onPress={() => (onWall ? tapPlaced(brick) : lay(brick))} onDrop={onWall ? undefined : (x, y) => drop(brick, x, y)}>
                <Brick text={text} look={look} />
              </Flyer>
            );
          })}
        </Animated.View>
        {/* Measures the bricks once, out of sight. */}
        {!ready && <View aria-hidden importantForAccessibility="no-hide-descendants" style={{ position: "absolute", opacity: 0, alignItems: "flex-start" }}>{item.yard.map((text, i) => <Brick key={i} text={text} look="loose" onWidth={(width) => setWidths((old) => ({ ...old, [i]: Math.min(width, room - 2 * inWall) }))} />)}</View>}
      </View>
      <Feedback color={sky.navy}>{right ? `${clean ? praise(row) : "That's it!"}${reward?.xp ? `  +${reward.xp} XP` : ""}` : wrong ? `${good ? `The first ${good === 1 ? "brick is" : `${good} bricks are`} right.` : "Look for the brick with the capital letter."} Change “${texts[good]}”.` : null}</Feedback>
      {right ? (
        <>
          {reward && <RewardChips rewards={[reward]} />}
          <View style={{ alignItems: "center" }}><Listen text={sentence} color={sky.navy} /></View>
          {saved ? <NextButton label={nextPlace(build.items) ? "Next sentence" : "Finish the building"} onPress={onDone} /> : busy ? <Text color={soft} center accessibilityLiveRegion="polite">Placing the floor…</Text> : <GoldButton label="Save again" onPress={save} />}
        </>
      ) : (
        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 9 }}>
          {wrong ? <GoldButton icon={RotateCcw} label="Try again" onPress={again} style={{ minHeight: 44 }} /> : <Listen text={sentence} color={sky.navy} />}
          <QuietButton icon={Lightbulb} color={sky.navy} iconColor={RED} label="Next brick" onPress={help} />
        </View>
      )}
      <Text size="sm" color={soft} center>{build.pattern.parts.map((part) => part.en).join(" + ")}</Text>
    </>
  );
}

/** The end of a building: it rises in the player's town. */
function BuildingDone({ build, bestRow, busy, onMore }: { build: SentenceBuild; bestRow: number; busy: boolean; onMore: () => void }) {
  useEffect(() => chime("done"), []);
  const rewards = build.items.flatMap((item) => item.reward ?? []);
  const perfect = build.items.every((item) => item.misses === 0);
  const { height } = useWindowDimensions();
  return (
    <View style={[styles.card, { padding: PAD, paddingVertical: 24, gap: 14, minHeight: height * 0.6 }]}>
      <View style={{ gap: 6 }}>
        <Text kind="heading" size="xxl" color={sky.navy} center accessibilityRole="header">Your town has a {buildingAt(build.town.length).name.toLowerCase()}!</Text>
        <Text color={soft} center>{perfect ? "No mistakes, so it flies a gold flag." : "Build five sentences with no mistakes to get a gold flag."}</Text>
      </View>
      <Score rewards={rewards} bestRow={bestRow} color={sky.navy} accent={RED} />
      <RewardChips rewards={rewards} />
      <GoldButton label={busy ? "Calling the crane…" : `Next building: ${buildingAt(build.town.length + 1).name}`} busy={busy} onPress={onMore} />
      <Town town={[...build.town, perfect]} fresh margin={2 * (12 + PAD)} />
      <View style={{ gap: 8 }}>
        {build.items.map((item) => <HearRow key={item.bangla} title={item.bricks.join(" ")} bangla={item.bangla} read={item.bricks.join(" ")} color={sky.navy} background="#f1eff7" />)}
      </View>
      <Confetti />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 26, backgroundColor: "#fff", overflow: "hidden" },
  part: { borderRadius: 7, borderWidth: 2, borderStyle: "dashed", borderColor: "#fff", backgroundColor: "#1f4fc0", paddingHorizontal: 11, paddingVertical: 7 },
  brick: { height: BRICK, borderRadius: 7, borderWidth: 2.5, borderColor: "transparent", paddingHorizontal: 12, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  slot: { position: "absolute", height: BRICK, borderRadius: 7, borderWidth: 2, borderStyle: "dashed", borderColor: "rgba(16,28,61,0.45)", alignItems: "center", justifyContent: "center" },
  empty: { position: "absolute", height: BRICK, borderRadius: 7, borderWidth: 2, borderStyle: "dashed", borderColor: "rgba(16,28,61,0.15)" },
});
