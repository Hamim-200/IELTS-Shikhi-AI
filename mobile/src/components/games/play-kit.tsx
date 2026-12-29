import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View, type StyleProp, type ViewStyle } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowRight, Award, Flame, Sparkles, Volume2, VolumeX, type LucideIcon } from "lucide-react-native";
import Animated, { FadeIn, ZoomIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Line } from "react-native-svg";
import { BackButton, Empty, Text, Waiting } from "@/components/ui";
import { badgeTitle } from "@/lib/badges";
import { banglaRecording } from "@/lib/bangla-voice";
import { setSound, useSound } from "@/lib/chime";
import { LEVELS, type Level } from "@/lib/games/words";
import { sky } from "@/lib/theme";
import type { Reward } from "@/lib/types";
import { useLoad } from "@/lib/use-load";
import { hush, say, sayBoth } from "@/lib/voice";

// Parts shared by Word Guess, Vocabulary Match and Sentence Builder, like games/play-kit.tsx on the website.

/** Space on both sides of the game, and inside its card. */
const EDGE = 12;
export const PAD = 14;
/** The width a game has inside its card. */
export const useStageWidth = () => Math.min(useWindowDimensions().width, 720) - 2 * (EDGE + PAD);

/** Praise that grows with the answers in a row. */
export const praise = (row: number) => (row >= 10 ? "Unstoppable!" : row >= 6 ? "On fire!" : row >= 3 ? "Great!" : "Yes!");

/** Right answers in a row. A mistake or help starts again from 0. */
export function useRow() {
  const [row, setRow] = useState({ count: 0, best: 0 });
  const answer = (clean: boolean) =>
    setRow((old) => {
      const count = clean ? old.count + 1 : 0;
      return { count, best: Math.max(old.best, count) };
    });
  return { row: row.count, bestRow: row.best, answer, resetRow: () => setRow({ count: 0, best: 0 }) };
}

type PlayRouteProps<T> = {
  /** The game's name in the API, like "word-guess". */
  game: string;
  title: string;
  background: string;
  empty: string;
  /** toTop scrolls up, for a new step. */
  children: (round: T, toTop: () => void) => ReactNode;
};

/** The whole screen is one game at one level. The level buttons are below the game. */
export function PlayRoute<T extends { id: string }>(props: PlayRouteProps<T>) {
  const params = useLocalSearchParams<{ level: string }>();
  const level = LEVELS.find((item) => item === params.level) ?? "A1";
  return <LevelStage key={level} level={level} {...props} />;
}

function LevelStage<T extends { id: string }>({ level, game, title, background, empty, children }: PlayRouteProps<T> & { level: Level }) {
  const { data, error, reload } = useLoad<{ round: T }>(`/${game}/${level}`);
  const insets = useSafeAreaInsets();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  useEffect(() => hush, []); // Leaving the game stops the reading voice.
  const toTop = () => scroll.current?.scrollTo({ y: 0, animated: false });
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: background }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View style={[styles.bar, { paddingTop: insets.top + 4 }]}>
        <BackButton color="#fff" />
        <Text kind="bold" size="sm" color={sky.soft} accessibilityRole="header">{title}</Text>
      </View>
      <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: EDGE, paddingBottom: insets.bottom + 28, gap: 20, width: "100%", maxWidth: 720, alignSelf: "center" }}>
        {data ? <View key={data.round.id}>{children(data.round, toTop)}</View> : error?.status === 404 ? <Empty text={empty} /> : error ? <Waiting error={error} retry={reload} /> : <View style={{ height: 420, justifyContent: "center" }}><ActivityIndicator size="large" color="#fff" accessibilityLabel="Loading" /></View>}
        <View accessibilityRole="radiogroup" accessibilityLabel="Level" style={{ flexDirection: "row", justifyContent: "center", gap: 8 }}>
          {LEVELS.map((item) => (
            <Pressable key={item} onPress={() => router.setParams({ level: item })} accessibilityRole="radio" accessibilityState={{ checked: item === level }} style={[styles.level, item === level && { backgroundColor: "#fff", borderColor: "#fff" }]}>
              <Text kind="bold" size="sm" color={item === level ? sky.navy : "rgba(255,255,255,0.85)"}>{item}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** The line above the game: where the player is, answers in a row, XP and the sound button. */
export function PlayBar({ label, row, xp, color = "#fff", accent }: { label: string; row: number; xp: number; color?: string; accent: string }) {
  const sound = useSound();
  const Icon = sound ? Volume2 : VolumeX;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10, minHeight: 44 }}>
      <Text kind="bold" size="sm" color={color} style={{ flex: 1 }}>{label}</Text>
      {row > 1 && (
        <Animated.View key={row} entering={ZoomIn.springify().damping(12)} style={styles.chipRow}>
          <Flame size={18} color={accent} fill={accent} />
          <Text kind="bold" size="sm" color={accent}>{row} in a row</Text>
        </Animated.View>
      )}
      <View style={styles.chipRow}>
        <Sparkles size={15} color={accent} />
        <Text kind="bold" size="sm" color={color}>{xp} XP</Text>
      </View>
      <Pressable onPress={() => setSound(!sound)} accessibilityRole="switch" accessibilityState={{ checked: sound }} accessibilityLabel="Game sounds" hitSlop={4} style={[styles.sound, { borderColor: color === "#fff" ? sky.line : "rgba(16,28,61,0.2)" }]}>
        <Icon size={16} color={color} />
      </Pressable>
    </View>
  );
}

export function GoldButton({ label, onPress, icon: Icon, end, busy, disabled, style }: { label: string; onPress: () => void; icon?: LucideIcon; end?: LucideIcon; busy?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  const End = end;
  return (
    <Pressable onPress={onPress} disabled={disabled || busy} accessibilityRole="button" accessibilityState={{ disabled: disabled || busy, busy }} style={({ pressed }) => [styles.gold, { opacity: disabled || busy ? 0.55 : 1, transform: [{ scale: pressed ? 0.96 : 1 }] }, style]}>
      {Icon && <Icon size={19} color={sky.navy} />}
      <Text kind="bold" color={sky.navy} center style={{ flexShrink: 1 }}>{label}</Text>
      {End && <End size={19} color={sky.navy} />}
    </Pressable>
  );
}
export const NextButton = ({ label, onPress }: { label: string; onPress: () => void }) => <Animated.View entering={FadeIn.duration(180)}><GoldButton label={label} onPress={onPress} end={ArrowRight} /></Animated.View>;

export function QuietButton({ label, onPress, icon: Icon, color = "#fff", iconColor, disabled }: { label: string; onPress: () => void; icon: LucideIcon; color?: string; iconColor?: string; disabled?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" style={({ pressed }) => [styles.quiet, { borderColor: color === "#fff" ? "rgba(255,255,255,0.28)" : "rgba(16,28,61,0.25)", opacity: disabled ? 0.5 : pressed ? 0.6 : 1 }]}>
      <Icon size={16} color={iconColor ?? color} />
      <Text kind="bold" size="sm" color={color}>{label}</Text>
    </Pressable>
  );
}
export const Listen = ({ text, color }: { text: string; color?: string }) => <QuietButton icon={Volume2} label="Listen" color={color} onPress={() => say(text)} />;

/** One line that says how the last answer was. Keeps its place while it is empty. */
export function Feedback({ children, color = "#fff" }: { children: ReactNode; color?: string }) {
  return <View accessibilityLiveRegion="polite" style={{ minHeight: 30, justifyContent: "center" }}>{children ? <Text kind="bold" size="lg" color={color} center>{children}</Text> : null}</View>;
}

/** "Level up" and new badges. Shows nothing when there are none. */
export function RewardChips({ rewards }: { rewards: Reward[] }) {
  const level = rewards.filter((reward) => reward.leveledUp).at(-1)?.level;
  const badges = rewards.flatMap((reward) => reward.newBadges);
  if (!level && !badges.length) return null;
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
      {level && <Chip icon={Sparkles} text={`Level up! You're now level ${level}`} />}
      {badges.map((id) => <Chip key={id} icon={Award} text={`Badge: ${badgeTitle(id)}`} />)}
    </View>
  );
}
function Chip({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <Animated.View entering={ZoomIn.springify().damping(13)} style={styles.chip}>
      <Icon size={14} color={sky.navy} />
      <Text kind="bold" size="xs" color={sky.navy}>{text}</Text>
    </Animated.View>
  );
}

/** XP and answers in a row at the end of a round. */
export function Score({ rewards, bestRow, color = "#fff", accent }: { rewards: Reward[]; bestRow: number; color?: string; accent: string }) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", columnGap: 20, rowGap: 6 }}>
      <View style={styles.chipRow}><Sparkles size={19} color={accent} /><CountUp to={rewards.reduce((sum, reward) => sum + reward.xp, 0)} color={color} /></View>
      {bestRow > 1 && <View style={styles.chipRow}><Flame size={19} color={accent} /><Text kind="bold" size="lg" color={color}>{bestRow} right in a row</Text></View>}
    </View>
  );
}
function CountUp({ to, color }: { to: number; color: string }) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (now >= to) return;
    const timer = setTimeout(() => setNow(Math.min(to, now + Math.ceil(to / 24))), 35);
    return () => clearTimeout(timer);
  }, [now, to]);
  return <Text kind="bold" size="lg" color={color} accessibilityLabel={`${to} XP`}>+{now} XP</Text>;
}

/** The words or sentences of a finished round. A tap reads one aloud. */
/** The Bangla text of a question. A tap reads it aloud. */
export function Bangla({ text, color, size }: { text: string; color: string; size: number }) {
  return (
    <Pressable onPress={() => say(text)} accessibilityRole="button" accessibilityHint="Reads it aloud" style={({ pressed }) => [styles.bangla, pressed && { opacity: 0.6 }]}>
      <Text kind="bold" color={color} center style={{ fontSize: size, lineHeight: Math.round(size * 1.4), flexShrink: 1 }}>{text}</Text>
      {banglaRecording(text) && <Volume2 size={19} color={color} />}
    </Pressable>
  );
}

export function HearRow({ title, bangla, note, read, color = "#fff", background }: { title: string; bangla: string; note?: string; read: string; color?: string; background: string }) {
  return (
    <Pressable onPress={() => sayBoth(read, bangla)} accessibilityRole="button" accessibilityHint="Reads it aloud" style={({ pressed }) => [styles.hear, { backgroundColor: background, opacity: pressed ? 0.7 : 1 }]}>
      <View style={{ flex: 1 }}>
        <Text kind="bold" color={color}>{title}</Text>
        <Text size="sm" color={color}>{bangla}</Text>
        {note ? <Text size="sm" color={color} style={{ opacity: 0.85 }}>{note}</Text> : null}
      </View>
      <Volume2 size={19} color={color} />
    </Pressable>
  );
}

/** A dashed line. iPhones can't draw one as a border on a single side. */
export const Dashes = ({ color, thick, dash = "5 4" }: { color: string; thick: number; dash?: string }) => <Svg width="100%" height={thick}><Line x1={0} y1={thick / 2} x2="100%" y2={thick / 2} stroke={color} strokeWidth={thick} strokeDasharray={dash} /></Svg>;

const styles = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingLeft: 6, paddingRight: 20, paddingBottom: 4 },
  level: { minHeight: 44, minWidth: 52, borderRadius: 22, borderWidth: 1, borderColor: "rgba(255,255,255,0.22)", alignItems: "center", justifyContent: "center" },
  chipRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  sound: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  gold: { minHeight: 52, borderRadius: 26, paddingHorizontal: 26, paddingVertical: 8, backgroundColor: sky.gold, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9, alignSelf: "center" },
  quiet: { minHeight: 44, borderRadius: 22, borderWidth: 1, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", gap: 8 },
  chip: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#fff", borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  bangla: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, minHeight: 44 },
  hear: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 16, paddingHorizontal: 15, paddingVertical: 11 },
});
