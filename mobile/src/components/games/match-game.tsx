import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Lightbulb, Volume2 } from "lucide-react-native";
import Animated, { FadeIn, ZoomIn } from "react-native-reanimated";
import { Hoop, Quilt } from "@/components/games/patch";
import { Dashes, Feedback, GoldButton, HearRow, NextButton, PAD, PlayBar, praise, QuietButton, RewardChips, Score, useRow, useStageWidth } from "@/components/games/play-kit";
import { ThreadBoard, type Round } from "@/components/games/thread-board";
import { Confetti } from "@/components/lesson/finish";
import { Text } from "@/components/ui";
import { act } from "@/lib/api";
import { chime, readAloud } from "@/lib/chime";
import { motifAt, THREADS } from "@/lib/games/motifs";
import { sky } from "@/lib/theme";
import type { GameWord, MatchSet, Try } from "@/lib/types";
import { useTask } from "@/lib/use-task";
import { sayBoth } from "@/lib/voice";

// One set of Vocabulary Match, like match-game.tsx on the website: look at five words, then sew them to their
// partners in three rounds. Each pair adds stitches to the picture in the hoop. A finished set is one patch of the quilt.

const ROUNDS: Round[] = ["bangla", "synonym", "sentence"];
const copy: Record<Round, { name: string; task: string; done: string }> = {
  bangla: { name: "Bangla", task: "Join each word to its Bangla meaning", done: "Next: synonyms" },
  synonym: { name: "Synonyms", task: "Join each word to a word that means almost the same", done: "Next: sentences" },
  sentence: { name: "Sentences", task: "Join each word to the sentence where it fits", done: "See your patch" },
};
const YELLOW = "#ffc233";
const CLOTH = "#0b5154";
type Reply = { set: MatchSet };

/** meet: look at the words first. A number is a round. */
type Step = "meet" | number;

export function MatchGame({ first, toTop }: { first: MatchSet; toTop: () => void }) {
  const [set, setSet] = useState(first);
  const [step, setStep] = useState<Step>(first.done || "meet");
  /** Pairs joined in the round that is being played, for the hoop. */
  const [joined, setJoined] = useState(0);
  const { row, bestRow, answer, resetRow } = useRow();
  const { busy, run } = useTask();
  const room = useStageWidth();

  const go = (next: Step) => {
    setStep(next);
    setJoined(0);
    toTop();
  };
  const more = () =>
    void run(async () => {
      const { set: next } = await act<Reply>("nextMatchSet", [set.level]);
      setSet(next);
      go(next.done || "meet");
      resetRow();
    });

  if (step === ROUNDS.length) return <SetDone set={set} bestRow={bestRow} busy={busy} onMore={more} />;

  const motif = motifAt(set.quilt.length);
  const xp = set.rewards.reduce((sum, reward) => sum + (reward?.xp ?? 0), 0);
  const sewn = step === "meet" ? 0 : (step * set.words.length + joined) / (ROUNDS.length * set.words.length);
  return (
    <View style={styles.card}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        <Hoop motif={motif} sewn={sewn} size={room < 300 ? 68 : 88} />
        <View style={{ flex: 1, gap: 6 }}>
          <Text kind="heading" size="lg" color="#fff">Patch {set.quilt.length + 1}: {motif.name}</Text>
          <View style={{ flexDirection: "row", gap: 9 }}>
            {ROUNDS.map((round, i) => {
              const now = step === i;
              const past = step !== "meet" && i < step;
              return (
                <View key={round} accessible accessibilityState={{ selected: now }} accessibilityLabel={`${copy[round].name}${past ? ", done" : ""}`} style={{ flexGrow: 1, paddingBottom: 3 }}>
                  <Text kind="bold" size="xs" numberOfLines={1} maxFontSizeMultiplier={1.1} color={now || past ? "#fff" : "rgba(255,255,255,0.7)"}>{copy[round].name}</Text>
                  <View style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}><Dashes thick={3} color={now ? YELLOW : past ? "#b9e769" : "rgba(255,255,255,0.25)"} /></View>
                </View>
              );
            })}
          </View>
        </View>
      </View>
      <PlayBar label={step === "meet" ? "Five words" : `Round ${step + 1} of ${ROUNDS.length}`} row={row} xp={xp} accent={YELLOW} />
      <Animated.View key={`${set.id}-${step}`} entering={FadeIn.duration(160)} style={{ gap: 14 }}>
        {step === "meet" ? <Meet words={set.words} onDone={() => go(0)} /> : <RoundStep set={set} round={step} row={row} onAnswer={answer} onJoined={setJoined} onSaved={setSet} onDone={() => go(step + 1)} />}
      </Animated.View>
    </View>
  );
}

const Task = ({ title }: { title: string }) => <Text kind="bold" size="lg" color="#fff" center accessibilityRole="header">{title}</Text>;

function Meet({ words, onDone }: { words: GameWord[]; onDone: () => void }) {
  return (
    <>
      <Task title="First, look at the words. Tap one to hear it" />
      <View style={{ gap: 9 }}>
        {words.map((word, i) => (
          <Pressable key={word.word} onPress={() => sayBoth(word.word, word.meaningBn)} accessibilityRole="button" accessibilityHint="Reads it aloud" style={({ pressed }) => [styles.word, { backgroundColor: THREADS[i], opacity: pressed ? 0.8 : 1 }]}>
            <View style={styles.stitch} />
            <View style={{ flex: 1 }}>
              <Text kind="heading" size="lg" color={sky.navy}>{word.word}</Text>
              <Text color={sky.navy}>{word.meaningBn}</Text>
            </View>
            <Volume2 size={20} color={sky.navy} />
          </Pressable>
        ))}
      </View>
      <NextButton label="Start sewing" onPress={onDone} />
    </>
  );
}

type RoundProps = { set: MatchSet; round: number; row: number; onAnswer: (clean: boolean) => void; onJoined: (count: number) => void; onSaved: (set: MatchSet) => void; onDone: () => void };
function RoundStep({ set, round, row, onAnswer, onJoined, onSaved, onDone }: RoundProps) {
  const kind = ROUNDS[round];
  const [tries, setTries] = useState<Try[]>([]);
  const [message, setMessage] = useState<{ word: GameWord; right: boolean } | null>(null);
  const { busy, run } = useTask();
  const joined = tries.filter((one) => one.right === null || one.left === one.right).map((one) => one.left);
  const missed = tries.some((one) => one.left !== one.right);
  const full = joined.length === set.words.length;
  const saved = set.done > round;
  const reward = set.rewards[round];

  const save = (all: Try[]) => void run(async () => onSaved((await act<Reply>("finishMatchRound", [set.id, round, all])).set));

  function add(one: Try) {
    if (full) return;
    const next = [...tries, one];
    const right = one.right === null || one.left === one.right;
    const word = set.words[one.left];
    setTries(next);
    onAnswer(one.left === one.right);
    // A wrong try tells what the partner belongs to, so a mistake teaches a word too.
    setMessage({ word: set.words[one.right ?? one.left], right });
    chime(right ? "right" : "wrong", right ? row : 0);
    if (!right) return;
    readAloud(kind === "sentence" ? word.example : kind === "synonym" ? `${word.word}. ${word.synonym}.` : word.word, kind === "bangla" ? word.meaningBn : "");
    onJoined(joined.length + 1);
    if (joined.length + 1 === set.words.length) save(next);
  }
  const help = () => add({ left: set.words.findIndex((_, i) => !joined.includes(i)), right: null });

  const tip = !message
    ? "Tap a card to hear it. Then pull a thread across, or tap its partner."
    : message.right
      ? `${praise(row)} ${message.word.word} = ${kind === "synonym" ? message.word.synonym : message.word.meaningBn}`
      : kind === "bangla"
        ? `${message.word.meaningBn} means ${message.word.word}. Try again.`
        : kind === "synonym"
          ? `${message.word.synonym} is close to ${message.word.word}. Try again.`
          : "Not there. Use the Bangla below the sentences.";
  return (
    <>
      <Task title={full ? (missed ? "All five are sewn on!" : "Perfect! Not one mistake.") : copy[kind].task} />
      <ThreadBoard round={kind} words={set.words} order={set.orders[round]} joined={joined} hints={kind === "sentence" && missed} onTry={(left, right) => add({ left, right })} />
      {full ? Boolean(reward?.xp) && <Animated.View entering={ZoomIn.springify().damping(12)} style={styles.xp}><Text kind="bold" color={sky.navy}>+{reward?.xp} XP</Text></Animated.View> : <Feedback>{tip}</Feedback>}
      {full && reward && <RewardChips rewards={[reward]} />}
      {!full ? (
        <View style={{ alignItems: "center" }}><QuietButton icon={Lightbulb} iconColor={YELLOW} label="Help me with one" onPress={help} /></View>
      ) : saved ? (
        <NextButton label={copy[kind].done} onPress={onDone} />
      ) : busy ? (
        <Text color="rgba(255,255,255,0.88)" center accessibilityLiveRegion="polite">Saving your stitches…</Text>
      ) : (
        <GoldButton label="Save again" onPress={() => save(tries)} />
      )}
    </>
  );
}

/** The end of a set: the new patch lands on the quilt. */
function SetDone({ set, bestRow, busy, onMore }: { set: MatchSet; bestRow: number; busy: boolean; onMore: () => void }) {
  useEffect(() => chime("done"), []);
  const rewards = set.rewards.flatMap((reward) => reward ?? []);
  const gold = set.misses === 0;
  return (
    <View style={[styles.card, { gap: 16, paddingTop: 24 }]}>
      <View style={{ gap: 6 }}>
        <Text kind="heading" size="xxl" color="#fff" center accessibilityRole="header">You sewed the {motifAt(set.quilt.length).name.toLowerCase()} patch!</Text>
        <Text color="rgba(255,255,255,0.92)" center>{gold ? "No mistakes, so it has a gold edge." : "Finish a set with no mistakes to get a gold edge."}</Text>
      </View>
      <Score rewards={rewards} bestRow={bestRow} accent={YELLOW} />
      <RewardChips rewards={rewards} />
      <Quilt patches={[...set.quilt, gold]} fresh margin={2 * (12 + PAD)} />
      <GoldButton label={busy ? "Getting the thread…" : `Next patch: ${motifAt(set.quilt.length + 1).name}`} busy={busy} onPress={onMore} />
      <View style={{ gap: 8 }}>
        {set.words.map((word) => <HearRow key={word.word} title={word.word} bangla={word.meaningBn} note={`Synonym: ${word.synonym}`} read={`${word.word}. ${word.synonym}. ${word.example}`} background="rgba(0,0,0,0.25)" />)}
      </View>
      <Confetti />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 26, backgroundColor: CLOTH, overflow: "hidden", paddingHorizontal: PAD, paddingTop: 14, paddingBottom: 24, gap: 8 },
  word: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 13, paddingHorizontal: 18, paddingVertical: 9 },
  stitch: { position: "absolute", inset: 4, borderRadius: 9, borderWidth: 1.5, borderStyle: "dashed", borderColor: "rgba(16,28,61,0.3)" },
  xp: { alignSelf: "center", borderRadius: 20, backgroundColor: sky.gold, paddingHorizontal: 18, paddingVertical: 5 },
});
