import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, useWindowDimensions, View } from "react-native";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { ArrowRight, Award, ExternalLink, Flame, RotateCcw, Sparkles, type LucideIcon } from "lucide-react-native";
import Animated, { Easing, useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";
import { Arrive } from "@/components/lesson/parts";
import { Button, Text } from "@/components/ui";
import { badgeTitle } from "@/lib/badges";
import { sky } from "@/lib/theme";
import type { LessonResult } from "@/lib/types";

const COLORS = [sky.gold, sky.softBlue, "#fff", sky.green, sky.rose];
const RING = 2 * Math.PI * 52;
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

function Piece({ index, width, height }: { index: number; width: number; height: number }) {
  const fall = useSharedValue(0);
  useEffect(() => {
    fall.value = withDelay(((index * 13) % 10) * 90, withTiming(1, { duration: 2300 + ((index * 7) % 14) * 90, easing: Easing.in(Easing.quad) }));
  }, [fall, index]);
  const style = useAnimatedStyle(() => ({
    opacity: fall.value > 0.8 ? (1 - fall.value) * 5 : 1,
    transform: [{ translateY: -30 + fall.value * (height + 30) }, { translateX: fall.value * (((index * 53) % 120) - 60) }, { rotate: `${fall.value * (((index * 97) % 720) - 360)}deg` }],
  }));
  return <Animated.View style={[{ position: "absolute", top: 0, left: ((index * 37) % 100) * (width / 100), width: 8, height: 14, borderRadius: 2, backgroundColor: COLORS[index % COLORS.length] }, style]} />;
}
export function Confetti() {
  const { width, height } = useWindowDimensions();
  if (useReducedMotion()) return null;
  return <View aria-hidden importantForAccessibility="no-hide-descendants" style={[StyleSheet.absoluteFill, { pointerEvents: "none", overflow: "hidden" }]}>{Array.from({ length: 40 }, (_, index) => <Piece key={index} index={index} width={width} height={height} />)}</View>;
}

function ScoreRing({ correct, total }: { correct: number; total: number }) {
  const still = useReducedMotion();
  const share = useSharedValue(still ? correct / total : 0);
  useEffect(() => {
    share.value = withTiming(correct / total, { duration: 1100, easing: Easing.out(Easing.cubic) });
  }, [share, correct, total]);
  const ring = useAnimatedProps(() => ({ strokeDashoffset: RING * (1 - share.value) }));
  return (
    <View style={{ width: 164, height: 164, alignSelf: "center", alignItems: "center", justifyContent: "center" }}>
      <Svg width={164} height={164} viewBox="0 0 120 120" style={[StyleSheet.absoluteFill, { transform: [{ rotate: "-90deg" }] }]}>
        <Circle cx={60} cy={60} r={52} stroke={sky.line} strokeWidth={10} fill="none" />
        <AnimatedCircle cx={60} cy={60} r={52} stroke={sky.gold} strokeWidth={10} strokeLinecap="round" fill="none" strokeDasharray={RING} animatedProps={ring} />
      </Svg>
      <Text kind="heading" color="#fff" style={{ fontSize: 36, lineHeight: 42 }}>{correct}/{total}</Text>
      <Text size="sm" color={sky.soft}>correct</Text>
    </View>
  );
}

type Props = { result: LessonResult | null; error: string; next: { id: string; title: string } | null; link: string; onSave: () => void; onAgain: () => void };
export function FinishStep({ result, error, next, link, onSave, onAgain }: Props) {
  const [showMissed, setShowMissed] = useState(false);
  if (!result) {
    return (
      <View style={{ minHeight: 220, justifyContent: "center", gap: 18 }} accessibilityLiveRegion="polite">
        {!error && <ActivityIndicator color={sky.gold} size="large" />}
        <Text center size="lg" color="#fff">{error || "Landing… saving your result"}</Text>
        {error ? <Button look="gold" label="Save again" onPress={onSave} /> : null}
      </View>
    );
  }
  const { graded, reward } = result;
  const share = graded.total ? graded.correct / graded.total : 1;
  const missed = graded.answers.filter((answer) => !answer.correct);
  return (
    <View style={{ gap: 20 }}>
      {graded.total > 0 && <ScoreRing correct={graded.correct} total={graded.total} />}
      <Text center size="lg" color="#fff">{share === 1 ? "Perfect landing. You know this one." : share >= 0.5 ? "Good flight. Look at the ones you missed, then move on." : "This one is hard. Fly it again and it will feel easier."}</Text>
      {reward && (
        <Arrive order={3} style={{ gap: 12 }}>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Prize icon={Sparkles} value={`+${reward.xp}`} label="XP earned" />
            <Prize icon={Flame} value={String(reward.streak ?? 0)} label="Day streak" />
            <Prize icon={Award} value={String(reward.level)} label={reward.leveledUp ? "New level!" : "Level"} />
          </View>
          {reward.newBadges.map((id) => <View key={id} style={{ backgroundColor: sky.gold, borderRadius: 20, paddingVertical: 7 }}><Text center kind="bold" size="sm" color={sky.navy}>New badge: {badgeTitle(id)}</Text></View>)}
        </Arrive>
      )}
      {missed.length > 0 && (
        <View style={{ borderRadius: 18, borderWidth: 1, borderColor: sky.line, backgroundColor: sky.glass, padding: 16, gap: 12 }}>
          <Button small look="quiet" label={`${showMissed ? "Hide" : "Look at"} what you missed (${missed.length})`} onPress={() => setShowMissed(!showMissed)} />
          {showMissed && missed.map((answer) => <View key={answer.id}><Text kind="bold" color={sky.green}>{answer.answer}</Text>{answer.explain ? <Text size="sm" color={sky.soft}>{answer.explain}</Text> : null}</View>)}
        </View>
      )}
      {link ? <Button look="quiet" icon={ExternalLink} label="Open extra material" onPress={() => void WebBrowser.openBrowserAsync(link)} /> : null}
      {next && <Button look="gold" icon={ArrowRight} label={`Next: ${next.title}`} onPress={() => router.replace(`/lesson/${next.id}`)} />}
      <Button look="quiet" icon={RotateCcw} label="Fly again" onPress={onAgain} />
    </View>
  );
}
function Prize({ icon: Icon, value, label }: { icon: LucideIcon; value: string; label: string }) {
  return <View style={{ flex: 1, alignItems: "center", gap: 3, borderRadius: 18, borderWidth: 1, borderColor: sky.line, backgroundColor: sky.glass, paddingVertical: 14 }}><Icon size={20} color={sky.gold} /><Text kind="heading" size="xl" color="#fff">{value}</Text><Text size="xs" color={sky.soft}>{label}</Text></View>;
}
