import { useEffect, type ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Plane } from "lucide-react-native";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { sky } from "@/lib/theme";

// The navy night sky from the website, used on the first screen, in lessons and on the home card.

const STARS = Array.from({ length: 34 }, (_, i) => ({ left: (i * 37) % 100, top: (i * 29) % 100, size: 1.2 + (i % 3) * 0.6, opacity: 0.25 + (i % 4) * 0.15 }));

export function Sky({ children, style }: { children?: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ backgroundColor: sky.navy, overflow: "hidden" }, style]}>
      <LinearGradient colors={["#2a4aa8", sky.navy, sky.deep]} locations={[0, 0.5, 1]} start={{ x: 0.7, y: 0 }} end={{ x: 0.2, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, { pointerEvents: "none" }]} importantForAccessibility="no-hide-descendants" aria-hidden>
        {STARS.map((star, i) => <View key={i} style={{ position: "absolute", left: `${star.left}%`, top: `${star.top}%`, width: star.size, height: star.size, borderRadius: 2, backgroundColor: "#fff", opacity: star.opacity }} />)}
      </View>
      {children}
    </View>
  );
}

// A flight path like the one on the website's globe: a dashed curve from Dhaka to the goal.
const CURVE = [[14, 128], [150, 6], [286, 46]] as const;
function onCurve(t: number) {
  "worklet";
  const u = 1 - t;
  const [a, b, c] = CURVE;
  const x = u * u * a[0] + 2 * u * t * b[0] + t * t * c[0];
  const y = u * u * a[1] + 2 * u * t * b[1] + t * t * c[1];
  const dx = 2 * u * (b[0] - a[0]) + 2 * t * (c[0] - b[0]);
  const dy = 2 * u * (b[1] - a[1]) + 2 * t * (c[1] - b[1]);
  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
}
export function Flight() {
  const still = useReducedMotion();
  const progress = useSharedValue(still ? 0.6 : 0);
  useEffect(() => {
    if (still) return;
    progress.value = withRepeat(withTiming(1, { duration: 6500, easing: Easing.inOut(Easing.quad) }), -1);
    return () => cancelAnimation(progress);
  }, [progress, still]);
  const plane = useAnimatedStyle(() => {
    const { x, y, angle } = onCurve(progress.value);
    const edge = still ? 1 : Math.min(1, progress.value * 12, (1 - progress.value) * 12);
    // The plane icon points up and to the right, so turn it 45 degrees more.
    return { opacity: edge, transform: [{ translateX: x - 16 }, { translateY: y - 16 }, { rotate: `${angle + 45}deg` }] };
  });
  return (
    <View style={{ width: 300, height: 140, alignSelf: "center" }} aria-hidden importantForAccessibility="no-hide-descendants">
      <Svg width={300} height={140}>
        <Path d={`M${CURVE[0].join(" ")} Q${CURVE[1].join(" ")} ${CURVE[2].join(" ")}`} stroke={sky.softBlue} strokeWidth={2} strokeDasharray="3 7" strokeLinecap="round" fill="none" />
        <Circle cx={CURVE[0][0]} cy={CURVE[0][1]} r={6} fill={sky.gold} />
        <Circle cx={CURVE[2][0]} cy={CURVE[2][1]} r={6} fill="#fff" />
      </Svg>
      <Animated.View style={[{ position: "absolute", left: 0, top: 0, width: 32, height: 32, alignItems: "center", justifyContent: "center" }, plane]}>
        <Plane size={28} color="#fff" fill="#fff" />
      </Animated.View>
    </View>
  );
}
