import { useEffect, useState, type ReactNode } from "react";
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { CircleStop, Plane, Volume2 } from "lucide-react-native";
import Animated, { FadeInDown, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from "react-native-reanimated";
import { Text } from "@/components/ui";
import { sky } from "@/lib/theme";
import { hush, say } from "@/lib/voice";

// Small pieces shared by the lesson steps.

/** Shakes from side to side after a wrong try. */
export function useShake() {
  const x = useSharedValue(0);
  const still = useReducedMotion();
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const shake = () => {
    if (!still) x.value = withSequence(...[-9, 9, -6, 6, 0].map((to) => withTiming(to, { duration: 70 })));
  };
  return { style, shake };
}

/** Slides in, one after the other. */
export function Arrive({ order = 0, children, style }: { order?: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <Animated.View entering={FadeInDown.delay(order * 70).duration(320)} style={style}>{children}</Animated.View>;
}

export function Hear({ text, label = "Hear it" }: { text: string; label?: string }) {
  const [playing, setPlaying] = useState(false);
  function toggle() {
    if (playing) {
      hush();
      return setPlaying(false);
    }
    setPlaying(true);
    say(text, () => setPlaying(false));
  }
  const Icon = playing ? CircleStop : Volume2;
  return (
    <Pressable onPress={toggle} accessibilityRole="button" hitSlop={8} style={({ pressed }) => ({ flexDirection: "row", gap: 7, alignItems: "center", minHeight: 40, alignSelf: "flex-start", opacity: pressed ? 0.6 : 1 })}>
      <Icon size={18} color={sky.softBlue} />
      <Text kind="bold" size="sm" color={sky.softBlue}>{playing ? "Stop" : label}</Text>
    </Pressable>
  );
}

export type TileLook = "idle" | "picked" | "good" | "wrong";
const looks: Record<TileLook, ViewStyle> = {
  idle: { borderColor: sky.line, backgroundColor: sky.glass },
  picked: { borderColor: sky.gold, backgroundColor: "rgba(245,165,36,0.22)" },
  good: { borderColor: sky.green, backgroundColor: "rgba(52,211,153,0.22)" },
  wrong: { borderColor: sky.rose, backgroundColor: "rgba(251,113,133,0.22)" },
};
export function Tile({ look, onPress, disabled, children, style, checked }: { look: TileLook; onPress: () => void; disabled?: boolean; children: ReactNode; style?: StyleProp<ViewStyle>; checked?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityState={{ disabled, selected: checked }} style={({ pressed }) => [styles.tile, looks[look], pressed && { transform: [{ scale: 0.97 }] }, style]}>
      {children}
    </Pressable>
  );
}

/** The plane that flies along the top as the lesson moves on. */
export function FlightBar({ current, total }: { current: number; total: number }) {
  const still = useReducedMotion();
  const share = total > 1 ? current / (total - 1) : 0;
  const position = useSharedValue(share);
  useEffect(() => {
    position.value = still ? share : withSpring(share, { damping: 18, stiffness: 90 });
  }, [position, share, still]);
  const line = useAnimatedStyle(() => ({ width: `${Math.min(1, Math.max(0, position.value)) * 100}%` }));
  const plane = useAnimatedStyle(() => ({ left: `${Math.min(1, Math.max(0, position.value)) * 100}%` }));
  return (
    <View style={{ flex: 1, height: 34, justifyContent: "center", marginHorizontal: 16 }} accessible accessibilityRole="progressbar" accessibilityLabel="Lesson progress" accessibilityValue={{ min: 1, max: total, now: current + 1 }}>
      <View style={{ height: 4, borderRadius: 2, backgroundColor: sky.line }}>
        <Animated.View style={[{ height: 4, borderRadius: 2, backgroundColor: sky.gold }, line]} />
      </View>
      <Animated.View style={[styles.plane, plane]}>
        <View style={{ transform: [{ rotate: "45deg" }] }}><Plane size={17} color={sky.navy} fill={sky.navy} /></View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { borderWidth: 1.5, borderRadius: 18, padding: 15, minHeight: 56, justifyContent: "center" },
  plane: { position: "absolute", width: 32, height: 32, marginLeft: -16, borderRadius: 16, backgroundColor: "#fff", alignItems: "center", justifyContent: "center" },
});
