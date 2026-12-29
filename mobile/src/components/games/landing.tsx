import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring } from "react-native-reanimated";
import { FlyingPlane, Stamp } from "@/components/games/flight";
import { HearRow, PAD, RewardChips, Score } from "@/components/games/play-kit";
import { Confetti } from "@/components/lesson/finish";
import { Text } from "@/components/ui";
import { chime } from "@/lib/chime";
import { flightRoute } from "@/lib/games/route";
import { sky } from "@/lib/theme";
import type { WordLesson } from "@/lib/types";

/** The end of a session: the stamp of the new city, the words, and the next flight. */
export function Landing({ lesson, bestRow, busy, onMore }: { lesson: WordLesson; bestRow: number; busy: boolean; onMore: () => void }) {
  const still = useReducedMotion();
  const press = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    chime("done");
    press.value = withDelay(250, withSpring(1, { damping: 14, stiffness: 220 }));
  }, [press]);
  const stamp = useAnimatedStyle(() => ({ opacity: Math.min(1, press.value * 3), transform: [{ scale: 2.6 - 1.6 * press.value }, { rotate: `${8 - 20 * press.value}deg` }] }));

  const { to } = flightRoute(lesson.flight);
  const onward = flightRoute(lesson.flight + 1);
  const rewards = lesson.items.flatMap((item) => item.reward ?? []);
  const first = lesson.items.filter((item) => item.misses === 0).length;
  return (
    <View style={{ borderRadius: 26, overflow: "hidden", padding: PAD + 4, paddingVertical: 26, gap: 16 }}>
      <LinearGradient colors={["#1b2f6b", "#3a4c94", "#b0627a", "#f0a35a"]} locations={[0, 0.45, 0.8, 1]} style={StyleSheet.absoluteFill} />
      <Animated.View style={[{ alignSelf: "center" }, stamp]}>
        <Stamp city={to} size={164} color={sky.royal} style={{ backgroundColor: "rgba(255,255,255,0.95)" }} />
      </Animated.View>
      <View style={{ gap: 6 }}>
        <Text kind="heading" size="xxl" color="#fff" center accessibilityRole="header">You landed in {to.name}!</Text>
        <Text color="rgba(255,255,255,0.92)" center>{lesson.items.length} new words. You spelled {first} of them right the first time.</Text>
      </View>
      <Score rewards={rewards} bestRow={bestRow} accent="#ffc861" />
      <RewardChips rewards={rewards} />
      <Pressable onPress={onMore} disabled={busy} accessibilityRole="button" style={({ pressed }) => [styles.next, { opacity: busy ? 0.6 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
        <FlyingPlane size={20} color={sky.navy} />
        <Text kind="bold" color={sky.navy} center style={{ flexShrink: 1 }}>{busy ? "Taking off…" : `Next flight: ${onward.from.name} to ${onward.to.name}`}</Text>
      </Pressable>
      <View style={{ gap: 8 }}>
        {lesson.items.map(({ word }) => <HearRow key={word.word} title={word.word} bangla={word.meaningBn} note={word.synonym && `Synonym: ${word.synonym}`} read={word.word} background="rgba(16,28,61,0.72)" />)}
      </View>
      <Confetti />
    </View>
  );
}

const styles = StyleSheet.create({
  next: { minHeight: 56, borderRadius: 28, backgroundColor: "#fff", paddingHorizontal: 22, paddingVertical: 8, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 11, alignSelf: "center" },
});
