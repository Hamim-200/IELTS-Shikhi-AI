import { useEffect } from "react";
import { StyleSheet, Text as NativeText, View, type StyleProp, type ViewStyle } from "react-native";
import { Plane } from "lucide-react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from "react-native-reanimated";
import { Dashes } from "@/components/games/play-kit";
import { Text } from "@/components/ui";
import { flightRoute, type City } from "@/lib/games/route";
import { font, sky } from "@/lib/theme";

const code = (size: number, color: string) => ({ fontFamily: font.accent, fontSize: size, lineHeight: size * 1.1, color });
/** The plane icon points up and to the right. Turned, it flies to the right. */
export const FlyingPlane = ({ size, color }: { size: number; color: string }) => <View style={{ transform: [{ rotate: "45deg" }] }}><Plane size={size} color={color} /></View>;

/** The flight of this session: one stop for each word, with the plane as far as the player got. */
export function RouteBar({ flight, stops, progress }: { flight: number; stops: number; progress: number }) {
  const still = useReducedMotion();
  const { from, to } = flightRoute(flight);
  const at = useSharedValue(progress);
  useEffect(() => {
    at.value = still ? progress : withSpring(progress, { damping: 18, stiffness: 70 });
  }, [at, progress, still]);
  const line = useAnimatedStyle(() => ({ width: `${Math.min(1, Math.max(0, at.value)) * 100}%` }));
  const plane = useAnimatedStyle(() => ({ left: `${Math.min(1, Math.max(0, at.value)) * 100}%` }));
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={`Flight from ${from.name} to ${to.name}`} accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <Place city={from} />
      <View style={{ flex: 1, height: 40, marginHorizontal: 18, justifyContent: "center" }}>
        <View style={{ position: "absolute", left: 0, right: 0 }}><Dashes thick={2} color="rgba(255,255,255,0.3)" /></View>
        <Animated.View style={[{ height: 4, borderRadius: 2, backgroundColor: sky.gold }, line]} />
        {Array.from({ length: stops }, (_, i) => <View key={i} style={{ position: "absolute", left: `${((i + 1) / stops) * 100}%`, width: 10, height: 10, marginLeft: -5, borderRadius: 5, backgroundColor: progress >= (i + 1) / stops ? sky.gold : "#3a4a7a" }} />)}
        <Animated.View style={[styles.plane, plane]}><FlyingPlane size={19} color={sky.navy} /></Animated.View>
      </View>
      <Place city={to} end />
    </View>
  );
}
function Place({ city, end }: { city: City; end?: boolean }) {
  return (
    <View style={{ alignItems: end ? "flex-end" : "flex-start" }}>
      <NativeText maxFontSizeMultiplier={1.2} style={code(27, "#fff")}>{city.code}</NativeText>
      <Text size="xs" color={sky.soft}>{city.name}</Text>
    </View>
  );
}

/** A passport stamp of one city. */
export function Stamp({ city, size, color, dashed, style }: { city: City; size: number; color: string; dashed?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ width: size, height: size, borderRadius: size / 2, borderWidth: size > 120 ? 3 : 2, borderColor: color, borderStyle: dashed ? "dashed" : "solid", padding: size > 120 ? 5 : 3 }, style]}>
      <View style={{ flex: 1, borderRadius: size / 2, borderWidth: 1, borderColor: color, alignItems: "center", justifyContent: "center" }}>
        <FlyingPlane size={size * 0.17} color={color} />
        <NativeText allowFontScaling={false} style={code(size * 0.29, color)}>{city.code}</NativeText>
        <NativeText allowFontScaling={false} numberOfLines={1} style={{ fontFamily: font.bold, fontSize: size * 0.115, lineHeight: size * 0.15, color }}>{city.name}</NativeText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  plane: { position: "absolute", width: 38, height: 38, marginLeft: -19, borderRadius: 19, backgroundColor: "#fff", alignItems: "center", justifyContent: "center" },
});
