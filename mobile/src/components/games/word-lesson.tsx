import { useEffect, useRef, useState, type ComponentRef } from "react";
import { Platform, Pressable, StyleSheet, TextInput, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Check, Eye, Lightbulb, Volume2 } from "lucide-react-native";
import Animated, { FadeIn, FlipInXUp, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, ZoomIn } from "react-native-reanimated";
import { BOARD, FlapBoard, Glyph, useTile, type Flap } from "@/components/games/flap-board";
import { RouteBar } from "@/components/games/flight";
import { Flyer } from "@/components/games/flyer";
import { Landing } from "@/components/games/landing";
import { Bangla, Feedback, GoldButton, Listen, NextButton, PAD, PlayBar, praise, QuietButton, RewardChips, useRow } from "@/components/games/play-kit";
import { useShake } from "@/components/lesson/parts";
import { Text } from "@/components/ui";
import { act } from "@/lib/api";
import { chime, readAloud } from "@/lib/chime";
import { compareSpelling, gapSentence, type SpellingPart } from "@/lib/games/words";
import { sky } from "@/lib/theme";
import type { LessonItem, WordLesson as Lesson } from "@/lib/types";
import { useTask } from "@/lib/use-task";
import { say, sayBoth } from "@/lib/voice";

// A learning session of Word Guess, played as a flight to the next city, like word-lesson.tsx on the website.
// Each word goes through four steps: guess, build, write, learn. Words that were written wrong come back at the end.

const STEPS = ["Guess", "Build", "Write", "Learn"] as const;
type Step = (typeof STEPS)[number];
type Place = { index: number; step: Step; review: boolean };
type Reply = { lesson: Lesson };

/** Where to go on: the first new word, then the words to repeat. Null when the session is finished. */
function nextPlace(items: LessonItem[]): Place | null {
  const fresh = items.findIndex((item) => !item.learned);
  if (fresh >= 0) return { index: fresh, step: "Guess", review: false };
  const again = items.findIndex((item) => item.misses > 0 && !item.reviewed);
  return again >= 0 ? { index: again, step: "Write", review: true } : null;
}

/** A step reports each answer: clean means no mistake and no help. */
type StepProps = { item: LessonItem; row: number; onAnswer: (clean: boolean) => void; onDone: () => void };

export function WordLesson({ first, toTop }: { first: Lesson; toTop: () => void }) {
  const [lesson, setLesson] = useState(first);
  const [place, setPlace] = useState(() => nextPlace(first.items));
  const { row, bestRow, answer, resetRow } = useRow();
  const { busy, run } = useTask();

  const go = (next: Place | null) => {
    setPlace(next);
    toTop();
  };
  const goTo = (step: Step) => place && go({ ...place, step });
  const more = () =>
    void run(async () => {
      const { lesson: next } = await act<Reply>("nextWordLesson", [lesson.level]);
      setLesson(next);
      go(nextPlace(next.items));
      resetRow();
    });

  if (!place) return <Landing lesson={lesson} bestRow={bestRow} busy={busy} onMore={more} />;

  const item = lesson.items[place.index];
  const learned = lesson.items.filter((one) => one.learned).length;
  // A learned word counts fully, the word in play by its steps. The last piece waits for the words to repeat.
  const progress = place.review || place.step === "Learn" ? learned / lesson.items.length : (learned + STEPS.indexOf(place.step) / STEPS.length) / lesson.items.length;
  const xp = lesson.items.reduce((sum, one) => sum + (one.reward?.xp ?? 0), 0);
  const shared = { item, row, onAnswer: answer };

  return (
    <View style={styles.card}>
      <Morning progress={progress} />
      <RouteBar flight={lesson.flight} stops={lesson.items.length} progress={progress} />
      <PlayBar label={place.review ? "Once more" : `Word ${place.index + 1} of ${lesson.items.length}`} row={row} xp={xp} accent={BOARD.amber} />
      <Animated.View key={`${lesson.id}-${place.index}-${place.review}-${place.step}`} entering={FadeIn.duration(160)} style={{ minHeight: 420, gap: 18 }}>
        {place.step === "Guess" && <GuessStep {...shared} onDone={() => goTo("Build")} />}
        {place.step === "Build" && <BuildStep {...shared} onDone={() => goTo("Write")} />}
        {place.step === "Write" && <WriteStep {...shared} lessonId={lesson.id} index={place.index} review={place.review} onSaved={setLesson} onDone={() => goTo("Learn")} />}
        {place.step === "Learn" && <LearnStep item={item} review={place.review} last={!nextPlace(lesson.items)} onDone={() => go(nextPlace(lesson.items))} />}
      </Animated.View>
    </View>
  );
}

/** The sky: the morning comes up as the plane gets closer. */
function Morning({ progress }: { progress: number }) {
  const still = useReducedMotion();
  const light = useSharedValue(progress);
  useEffect(() => {
    light.value = withTiming(progress, { duration: still ? 0 : 1200 });
  }, [light, progress, still]);
  const style = useAnimatedStyle(() => ({ opacity: light.value }));
  return (
    <View style={[StyleSheet.absoluteFill, { pointerEvents: "none" }]}>
      <LinearGradient colors={["#274696", "rgba(39,70,150,0)"]} style={{ position: "absolute", left: 0, right: 0, top: 0, height: "55%" }} />
      <Animated.View style={[{ position: "absolute", left: 0, right: 0, bottom: 0, height: "66%" }, style]}>
        <LinearGradient colors={["rgba(176,98,122,0)", "rgba(176,98,122,0.45)", "rgba(240,163,90,0.7)"]} locations={[0, 0.65, 1]} style={{ flex: 1 }} />
      </Animated.View>
    </View>
  );
}

const toFlaps = (word: string, tone?: Flap["tone"]): Flap[] => [...word].map((letter) => ({ letter, tone }));
const emptyFlaps = (word: string): Flap[] => [...word].map(() => ({ letter: "" }));

/** What to do now, and the Bangla meaning. */
function Task({ title, item }: { title: string; item: LessonItem }) {
  return (
    <View>
      <Text kind="bold" color="rgba(255,255,255,0.8)" center accessibilityRole="header">{title}</Text>
      <Bangla text={item.word.meaningBn} color="#fff" size={30} />
    </View>
  );
}

// Step 1: which word has this meaning?
function GuessStep({ item, row, onAnswer, onDone }: StepProps) {
  const [wrong, setWrong] = useState<string[]>([]);
  const [found, setFound] = useState(false);
  const answer = item.word.word;
  const clue = gapSentence(item.word) ?? item.word.meaning;

  function choose(word: string) {
    if (word !== answer) {
      chime("wrong");
      sayBoth(word, item.options.find((option) => option.word === word)?.meaningBn ?? "", true);
      onAnswer(false);
      return setWrong([...wrong, word]);
    }
    chime("right", row);
    readAloud(word);
    if (!wrong.length) onAnswer(true);
    setFound(true);
  }
  return (
    <>
      <Task title="Which English word means this?" item={item} />
      <FlapBoard roll flaps={found ? toFlaps(answer, "right") : emptyFlaps(answer)} label={found ? answer : `${answer.length} letters`} />
      {clue ? <Text size="lg" color="#fff" center>{clue}</Text> : null}
      <View style={{ gap: 11 }}>
        {item.options.map((option) => <Option key={option.word} {...option} look={found && option.word === answer ? "right" : wrong.includes(option.word) ? "missed" : found ? "off" : "open"} onPress={() => choose(option.word)} />)}
      </View>
      <Feedback>{found ? `${praise(row)} It's ${answer}.` : wrong.length ? "That word means something else. Try another one." : null}</Feedback>
      {found && <NextButton label="Build the word" onPress={onDone} />}
    </>
  );
}

function Option({ word, meaningBn, look, onPress }: { word: string; meaningBn: string; look: "open" | "right" | "missed" | "off"; onPress: () => void }) {
  const { style, shake } = useShake();
  useEffect(() => {
    if (look === "missed") shake();
  }, [look]);
  return (
    <Animated.View style={style}>
      <Pressable onPress={onPress} disabled={look !== "open"} accessibilityRole="button" accessibilityState={{ disabled: look !== "open" }} style={({ pressed }) => [styles.option, look === "open" ? [styles.key, pressed && styles.keyDown] : { backgroundColor: look === "right" ? "#059669" : "rgba(255,255,255,0.1)" }]}>
        <Text kind="bold" size="lg" color={look === "open" ? sky.navy : look === "off" ? "rgba(255,255,255,0.55)" : "#fff"}>{word}</Text>
        {look === "missed" && <Text size="sm" color="rgba(255,255,255,0.85)">{meaningBn}</Text>}
      </Pressable>
      {/* Hearing a word is not an answer, so a beginner can listen to all three first. */}
      <Pressable onPress={() => sayBoth(word, look === "missed" || look === "right" ? meaningBn : "")} accessibilityRole="button" accessibilityLabel={`Listen to ${word}`} style={styles.hear}><Volume2 size={20} color={look === "open" ? sky.royal : "#fff"} /></Pressable>
    </Animated.View>
  );
}

// Step 2: tap the mixed letters in the right order. Each one flies up to its place.
function BuildStep({ item, row, onAnswer, onDone }: StepProps) {
  const answer = item.word.word;
  /** For each place of the word: the number of the letter tile in it. */
  const [slots, setSlots] = useState<(number | null)[]>(() => [...answer].map(() => null));
  /** No mistake and no help so far. */
  const [clean, setClean] = useState(true);
  const { style, shake } = useShake();
  const tile = useTile(answer.length);
  const full = !slots.includes(null);
  const isRight = (place: number) => slots[place] !== null && item.letters[slots[place]] === answer[place];
  const done = full && [...answer].every((_, place) => isRight(place));

  function put(letter: number) {
    const place = slots.indexOf(null);
    if (place < 0 || slots.includes(letter)) return;
    const next = slots.map((old, i) => (i === place ? letter : old));
    setSlots(next);
    if (next.includes(null)) return chime("tap", place * 2);
    const right = next.every((one, i) => item.letters[one!] === answer[i]);
    chime(right ? "right" : "wrong", right ? row : 0);
    if (right) readAloud(answer);
    else {
      shake();
      setClean(false);
    }
    if (!right || clean) onAnswer(right);
  }
  const takeBack = (place: number) => setSlots(slots.map((letter, i) => (i === place ? null : letter)));

  /** Keeps the letters that are right and puts the next right one in. */
  function help() {
    const kept = slots.map((letter, place) => (isRight(place) ? letter : null));
    const place = kept.indexOf(null);
    kept[place] = item.letters.findIndex((letter, i) => letter === answer[place] && !kept.includes(i));
    setSlots(kept);
    if (clean) onAnswer(false);
    setClean(false);
    chime(kept.includes(null) ? "tap" : "right");
    if (!kept.includes(null)) readAloud(answer);
  }

  const step = tile.width + BOARD.gap;
  const boardWidth = answer.length * step - BOARD.gap + 2 * BOARD.pad;
  const boardHeight = tile.height + 2 * BOARD.pad;
  const trayTop = boardHeight + 14;
  const box = { position: "absolute" as const, width: tile.width, height: tile.height, borderRadius: 8 };
  return (
    <>
      <Task title="Tap the letters in the right order" item={item} />
      {done ? <FlapBoard flaps={toFlaps(answer, "right")} label={answer} /> : (
        <Animated.View style={[{ alignSelf: "center", width: boardWidth, height: trayTop + tile.height + 8 }, style]}>
          <View style={{ height: boardHeight, borderRadius: 16, backgroundColor: BOARD.back }} />
          {slots.map((_, place) => {
            const x = BOARD.pad + place * step;
            return (
              <View key={place} style={StyleSheet.absoluteFill}>
                <View style={[box, { left: x, top: BOARD.pad, backgroundColor: BOARD.tile, borderWidth: 2, borderColor: place === slots.indexOf(null) ? sky.gold : BOARD.tile }]} />
                <View style={[box, { left: x, top: trayTop, borderWidth: 2, borderStyle: "dashed", borderColor: "rgba(255,255,255,0.15)" }]} />
              </View>
            );
          })}
          {item.letters.map((letter, i) => {
            const place = slots.indexOf(i);
            const placed = place >= 0;
            const judged = placed && full;
            const right = judged && isRight(place);
            return (
              <Flyer key={i} x={BOARD.pad + (placed ? place : i) * step} y={placed ? BOARD.pad : trayTop} label={placed ? `${letter}, place ${place + 1}${judged ? (right ? ", right" : ", wrong place") : ""}` : letter} onPress={() => (placed ? takeBack(place) : put(i))}>
                <View style={[{ width: tile.width, height: tile.height, borderRadius: 8 }, placed ? { backgroundColor: judged ? (right ? "#059669" : "#e11d48") : "#fff" } : styles.key]}>
                  <Glyph letter={letter} width={tile.width} height={tile.height} color={judged ? "#fff" : sky.navy} />
                </View>
              </Flyer>
            );
          })}
        </Animated.View>
      )}
      <Feedback>{done ? `${praise(row)} Now write it by yourself.` : full ? "Almost! Tap the red letters to take them back." : null}</Feedback>
      {done ? <NextButton label="Write the word" onPress={onDone} /> : (
        <View style={styles.tools}>
          <Listen text={answer} />
          <QuietButton icon={Lightbulb} iconColor={BOARD.amber} label="Help me" onPress={help} />
        </View>
      )}
    </>
  );
}

type WriteProps = StepProps & { lessonId: string; index: number; review: boolean; onSaved: (lesson: Lesson) => void };

// Step 3: write the word alone, straight onto the board. A wrong spelling shows what to fix.
function WriteStep({ lessonId, index, item, row, review, onAnswer, onSaved, onDone }: WriteProps) {
  const answer = item.word.word;
  const [typed, setTyped] = useState("");
  const [parts, setParts] = useState<SpellingPart[] | null>(null);
  const [misses, setMisses] = useState(0);
  const [showWord, setShowWord] = useState(false);
  const { busy, run } = useTask();
  const { style, shake } = useShake();
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  // Opens the keyboard once the step has faded in.
  useEffect(() => {
    const timer = setTimeout(() => input.current?.focus(), 250);
    return () => clearTimeout(timer);
  }, []);

  /** Sends the word to the website. An empty word means "show me". */
  const send = (word: string) =>
    void run(async () => {
      const { lesson } = await act<Reply>("spellWord", [lessonId, index, word]);
      onSaved(lesson);
      if (word === answer) {
        chime("right", row);
        if (!misses && !showWord && !parts) onAnswer(true);
        return onDone();
      }
      onAnswer(false);
      setMisses(misses + 1);
      setParts(word ? compareSpelling(word, answer) : null);
      setShowWord(!word);
      setTyped("");
      if (word) {
        chime("wrong");
        shake();
      } else say(answer);
      input.current?.focus();
    });
  const check = () => typed && send(typed.toLowerCase());

  // From the second mistake on, the board shows the right letters too.
  const showLetters = misses > 1;
  const flaps: Flap[] = typed
    ? Array.from({ length: Math.max(answer.length, typed.length) }, (_, i) => ({ letter: typed[i] ?? "", tone: i === typed.length ? "next" : "plain" }))
    : showWord
      ? toFlaps(answer)
      : parts
        ? parts.map(({ kind, typed: letter, letter: fix }) => ({ letter: letter || (showLetters ? fix : "?"), tone: kind, fix: showLetters && kind === "wrong" ? fix : undefined }))
        : emptyFlaps(answer).map((flap, i) => (i === 0 ? { ...flap, tone: "next" } : flap));

  return (
    <>
      <Task title={review ? "You missed this one before. Write it again" : "Write the word by yourself"} item={item} />
      <Animated.View style={style}>
        {/* A tap on the board opens the keyboard. The text box itself is invisible: the letters appear on the board. */}
        <Pressable onPress={() => input.current?.focus()} accessible={false}>
          <FlapBoard flaps={flaps} />
        </Pressable>
        <TextInput
          ref={input}
          value={typed}
          onChangeText={(text) => {
            const next = text.replace(/[^a-z]/gi, "");
            if (next.length > typed.length) chime("tap", next.length * 2);
            setTyped(next);
            setShowWord(false);
          }}
          onSubmitEditing={check}
          submitBehavior="submit"
          maxLength={12}
          accessibilityLabel="Write the word"
          autoComplete="off"
          autoCorrect={false}
          autoCapitalize="none"
          spellCheck={false}
          // On Android this keyboard shows no suggestions, so it can't give the word away.
          keyboardType={Platform.OS === "android" ? "visible-password" : "default"}
          returnKeyType="done"
          caretHidden
          style={styles.hiddenInput}
        />
      </Animated.View>
      <View accessibilityLiveRegion="polite" style={{ minHeight: 30, justifyContent: "center" }}>
        {typed ? null : showWord ? <Text kind="bold" color="#fff" center>Look at it: it hides when you start writing.</Text> : parts ? <SpellingHelp parts={parts} showLetters={showLetters} /> : <Text color="rgba(255,255,255,0.85)" center>{answer.length} letters. Start typing.</Text>}
      </View>
      <GoldButton icon={Check} label={busy ? "Checking…" : "Check"} busy={busy} disabled={!typed} onPress={check} />
      <View style={styles.tools}>
        <Listen text={answer} />
        <QuietButton icon={Eye} label="Show me" disabled={busy} onPress={() => send("")} />
      </View>
    </>
  );
}

/** Says in words what the colours on the board mean. */
function SpellingHelp({ parts, showLetters }: { parts: SpellingPart[]; showLetters: boolean }) {
  const has = (kind: SpellingPart["kind"]) => parts.some((part) => part.kind === kind);
  const tips = [has("missing") && "A letter is missing in the yellow place.", has("wrong") && "Change the red letter.", has("extra") && "Take out the crossed letter."].filter(Boolean);
  const describe = ({ kind, typed, letter }: SpellingPart) =>
    kind === "right" ? typed : kind === "extra" ? `${typed}, not needed` : kind === "missing" ? `missing letter${showLetters ? ` ${letter}` : ""}` : `${typed}, wrong${showLetters ? `, should be ${letter}` : ""}`;
  const text = `${tips.join(" ")} Then write the whole word again.`;
  return <Text kind="bold" color="#fff" center accessibilityLabel={`${parts.map(describe).join("; ")}. ${text}`}>{text}</Text>;
}

// Step 4: the word, an example and a synonym.
function LearnStep({ item, review, last, onDone }: { item: LessonItem; review: boolean; last: boolean; onDone: () => void }) {
  const { word, reward } = item;
  return (
    <>
      <Task title={review ? "You remembered it!" : item.misses === 0 ? "Right the first time!" : "Well done!"} item={item} />
      <View>
        <FlapBoard flaps={toFlaps(word.word, "right")} label={word.word} />
        {!review && Boolean(reward?.xp) && (
          <Animated.View entering={ZoomIn.springify().damping(11).delay(150)} style={styles.xp}>
            <Text kind="bold" color={sky.navy}>+{reward?.xp} XP</Text>
          </Animated.View>
        )}
      </View>
      <View style={{ gap: 4 }}>
        {word.meaning ? <Text kind="bold" size="lg" color="#fff" center>{word.meaning}</Text> : null}
        {word.example ? <Text color="rgba(255,255,255,0.88)" center>“{word.example}”</Text> : null}
      </View>
      {word.synonym ? (
        <Animated.View entering={FlipInXUp.duration(500).delay(300)} style={styles.synonym}>
          <View style={{ flex: 1 }}>
            <Text size="sm" color={sky.navy}>Synonym: a word with a similar meaning</Text>
            <Text kind="heading" size="xl" color={sky.navy}>{word.synonym}</Text>
            {word.synonymBn ? <Text size="lg" color={sky.navy}>{word.synonymBn}</Text> : null}
          </View>
          <Pressable onPress={() => sayBoth(word.synonym, word.synonymBn)} accessibilityRole="button" accessibilityLabel={`Listen to ${word.synonym}`} style={styles.listen}><Volume2 size={20} color={sky.royal} /></Pressable>
        </Animated.View>
      ) : null}
      {!review && reward && <RewardChips rewards={[reward]} />}
      <NextButton label={last ? "Land" : "Next word"} onPress={onDone} />
    </>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 26, borderWidth: 1, borderColor: "rgba(255,255,255,0.1)", backgroundColor: "#14234d", overflow: "hidden", paddingHorizontal: PAD - 1, paddingTop: 18, paddingBottom: 26, gap: 10 },
  option: { minHeight: 60, borderRadius: 18, paddingHorizontal: 56, paddingVertical: 8, alignItems: "center", justifyContent: "center" },
  // A key that goes down when it is pressed.
  key: { backgroundColor: "#fff", boxShadow: "0px 5px 0px #a9b7de" },
  keyDown: { transform: [{ translateY: 4 }], boxShadow: "0px 1px 0px #a9b7de" },
  tools: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 9 },
  hiddenInput: { position: "absolute", left: 0, bottom: 0, width: 2, height: 24, fontSize: 16, padding: 0, color: "transparent", opacity: 0.02 },
  xp: { alignSelf: "center", marginTop: -12, borderRadius: 20, backgroundColor: sky.gold, paddingHorizontal: 16, paddingVertical: 4 },
  synonym: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 18, backgroundColor: "#fff", padding: 16 },
  hear: { position: "absolute", right: 0, top: 0, bottom: 0, width: 54, alignItems: "center", justifyContent: "center" },
  listen: { width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center", backgroundColor: "#e8eefc" },
});
