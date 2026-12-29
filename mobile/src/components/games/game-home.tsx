import type { ReactNode } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { ArrowRight, Flame, Sparkles, Star } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Logo } from "@/components/logo";
import { BackButton, Text, Waiting } from "@/components/ui";
import type { ApiError } from "@/lib/api";
import { plural } from "@/lib/format";
import { levelNames } from "@/lib/games/words";
import { font, sky, useColors } from "@/lib/theme";
import type { GameLevel, PlayerStats as Stats } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

// The start page of a game: the dark header of the website's game pages, then the content.

/** Space on both sides of a start page. */
export const SIDE = 18;

type FrameProps = { title: string; text: string; aside?: ReactNode; refresh?: { refreshing: boolean; refresh: () => void }; children: ReactNode };
export function GameFrame({ title, text, aside, refresh, children }: FrameProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ paddingBottom: insets.bottom + 36 }} refreshControl={refresh && <RefreshControl refreshing={refresh.refreshing} onRefresh={refresh.refresh} tintColor="#fff" colors={[colors.primary]} />}>
      <View style={{ backgroundColor: sky.navy, paddingTop: insets.top + 6, paddingBottom: 26 }}>
        {/* Navy above the page too, when it is pulled down. */}
        <View style={{ position: "absolute", left: 0, right: 0, bottom: "100%", height: 600, backgroundColor: sky.navy }} />
        <LinearGradient colors={["rgba(49,88,200,0.42)", "rgba(49,88,200,0)"]} style={[StyleSheet.absoluteFill, { height: "70%" }]} />
        <View style={styles.bar}><BackButton color="#fff" /><Logo small light /></View>
        <View style={[styles.column, { gap: 20, paddingTop: 6 }]}>
          <View style={{ gap: 8 }}>
            <Text kind="heading" color="#fff" accessibilityRole="header" style={{ fontSize: 35, lineHeight: 42 }}>{title}</Text>
            <Text size="lg" color={sky.soft}>{text}</Text>
          </View>
          {aside}
        </View>
      </View>
      <View style={[styles.column, { gap: 30, paddingTop: 24 }]}>{children}</View>
    </ScrollView>
  );
}

/** Loads the start page of a game with levels. */
export function GameHome<T>({ game, title, text, aside, children }: { game: string; title: string; text: string; aside: ReactNode; children: (data: T) => ReactNode }) {
  const { data, error, reload, refresh, refreshing } = useLoad<T>(`/${game}`);
  return <GameFrame title={title} text={text} aside={aside} refresh={{ refreshing, refresh }}>{data ? children(data) : <Waiting error={error as ApiError | null} retry={reload} />}</GameFrame>;
}

export function Section({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <View style={{ gap: 14 }}>
      <View style={{ gap: 3 }}>
        <Text kind="heading" size="xl" accessibilityRole="header">{title}</Text>
        <Text soft>{text}</Text>
      </View>
      {children}
    </View>
  );
}

/** Streak, XP and level in one line. */
export function PlayerStats({ stats, color }: { stats: Stats; color?: string }) {
  const items = [{ icon: Flame, text: `${plural(stats.streak, "day")} streak` }, { icon: Sparkles, text: `${stats.xp} XP` }, { icon: Star, text: `Level ${stats.level}` }];
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 18, rowGap: 4 }}>
      {items.map(({ icon: Icon, text }) => <View key={text} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}><Icon size={16} color={sky.gold} /><Text kind="bold" size="sm" color={color}>{text}</Text></View>)}
    </View>
  );
}

/** The A1 to C1 cards. */
export function LevelPicker({ game, levels, unit, start }: { game: "vocabulary-match" | "sentence-builder"; levels: GameLevel[]; /** What is counted, like "words". */ unit: string; start: string }) {
  const colors = useColors();
  return (
    <View style={{ gap: 11 }}>
      {levels.map(({ level, total, done, open }) => (
        <Pressable key={level} onPress={() => router.push(`/${game}/${level}`)} accessibilityRole="button" accessibilityLabel={`${open ? "Continue" : start} ${level}, ${levelNames[level]}, ${done} of ${total} ${unit}`} style={({ pressed }) => [styles.level, { backgroundColor: colors.card, borderColor: colors.border, transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
          <Text style={{ fontFamily: font.accent, fontSize: 38, lineHeight: 42, width: 44 }}>{level}</Text>
          <View style={{ flex: 1, gap: 6 }}>
            <Text kind="bold">{levelNames[level]}</Text>
            <LevelBar done={done} total={total} back={colors.muted} />
            <Text soft size="sm">{done} of {total} {unit}</Text>
          </View>
          <View style={[styles.go, { backgroundColor: colors.primary }]}>
            <Text kind="bold" size="sm" color={colors.onPrimary}>{open ? "Continue" : start}</Text>
            <ArrowRight size={16} color={colors.onPrimary} />
          </View>
        </Pressable>
      ))}
    </View>
  );
}
export const LevelBar = ({ done, total, back }: { done: number; total: number; back: string }) => <View style={{ height: 6, borderRadius: 3, backgroundColor: back, overflow: "hidden" }}><View style={{ height: 6, borderRadius: 3, backgroundColor: sky.gold, width: `${total ? (done / total) * 100 : 0}%` }} /></View>;

const styles = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingLeft: 6, paddingRight: 18 },
  column: { width: "100%", maxWidth: 720, alignSelf: "center", paddingHorizontal: SIDE },
  level: { flexDirection: "row", alignItems: "center", gap: 14, borderRadius: 20, borderWidth: 1, padding: 14 },
  go: { minHeight: 44, borderRadius: 22, paddingHorizontal: 15, flexDirection: "row", alignItems: "center", gap: 6 },
});
