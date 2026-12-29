import { useEffect, useRef, type ReactNode } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from "react-native-reanimated";
import Svg, { Circle, G, Path, Rect, Text as SvgText } from "react-native-svg";
import { Floor, FLOOR_HEIGHT, Roof, WholeBuilding } from "@/components/games/building-art";
import { BUILDINGS, FLOORS, type Building } from "@/lib/games/town";
import { font } from "@/lib/theme";

// The building site and the town of Sentence Builder, like site.tsx and town.tsx on the website.
// Each moving part is its own layer over the whole picture, so the phone moves it without drawing it again.

const GROUND = 186;
const MIDDLE = 200;
const ARM = 14;

/** A layer that drops in from above when it is new. */
function Drop({ from, delay = 0, children }: { from: number; delay?: number; children: ReactNode }) {
  const still = useReducedMotion();
  const y = useSharedValue(still ? 0 : from);
  useEffect(() => {
    if (from) y.value = withDelay(delay, withSpring(0, { damping: 15, stiffness: 90 }));
    // Only when it appears.
  }, []);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return <Animated.View style={[StyleSheet.absoluteFill, style]}>{children}</Animated.View>;
}

/** The building site: the crane puts one floor on the building for every sentence. */
export function Site({ type, floors, width }: { type: Building; floors: number; width: number }) {
  const still = useReducedMotion();
  const scale = width / 400;
  const height = 200 * scale;
  // Floors that were there when the screen opened don't drop again.
  const before = useRef(floors).current;
  const cloud = useSharedValue(0);
  const hook = useSharedValue(0);
  useEffect(() => {
    if (still) return;
    cloud.value = withRepeat(withTiming(26 * scale, { duration: 12_000, easing: Easing.inOut(Easing.quad) }), -1, true);
    return () => cancelAnimation(cloud);
  }, [cloud, scale, still]);
  useEffect(() => {
    if (still || floors === before) return;
    // The hook goes down with every new floor and comes up again.
    const down = Math.max(GROUND - floors * FLOOR_HEIGHT - ARM - 24, 0) * scale;
    hook.value = withSequence(withTiming(down, { duration: 600 }), withDelay(220, withTiming(0, { duration: 680 })));
  }, [hook, floors, before, scale, still]);
  const clouds = useAnimatedStyle(() => ({ transform: [{ translateX: cloud.value }] }));
  const hooked = useAnimatedStyle(() => ({ transform: [{ translateY: hook.value }] }));
  const picture = (children: ReactNode) => <Svg width={width} height={height} viewBox="0 0 400 200">{children}</Svg>;
  const onSite = (children: ReactNode) => picture(<G x={MIDDLE} y={GROUND}>{children}</G>);

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`${type.name}: ${floors} of ${FLOORS} floors built`} style={{ width, height, overflow: "hidden" }}>
      <LinearGradient colors={["#a9d8ff", "#ffe1ea"]} style={StyleSheet.absoluteFill} />
      {picture(<><Circle cx={318} cy={52} r={20} fill="#ffd45e" /><Path d={`M0 ${GROUND}V126h12v16h34v-36h28v44h40v-22h38V${GROUND}ZM400 ${GROUND}V140h-26v-22h-34v30h-26v-14h-26V${GROUND}Z`} fill="#c9b8e6" opacity={0.55} /></>)}
      <Animated.View style={[StyleSheet.absoluteFill, clouds]}>
        {picture(<G fill="#fff"><Path d="M34 66a12 12 0 0 1 12-12a16 16 0 0 1 30-3a12 12 0 0 1 12 15Z" /><Path d="M262 92a9 9 0 0 1 9-9a12 12 0 0 1 22-2a9 9 0 0 1 9 11Z" opacity={0.85} /></G>)}
      </Animated.View>
      <View style={StyleSheet.absoluteFill}>
        {picture(
          <>
            <G stroke="#e0851a" strokeWidth={3} fill="none">
              <Path d={`M104 ${GROUND}V${ARM - 8}M112 ${GROUND}V${ARM - 8}M66 ${ARM}H${MIDDLE + 56}M108 ${ARM - 12}L66 ${ARM}M108 ${ARM - 12}L${MIDDLE + 40} ${ARM}`} />
              <Path d={Array.from({ length: 10 }, (_, i) => `M104 ${ARM + 4 + i * 17}l8 17`).join("")} strokeWidth={1.6} />
            </G>
            <Rect x={60} y={ARM} width={16} height={13} rx={2} fill="#101c3d" />
            {/* Where the next floor goes. */}
            {floors < FLOORS && <Rect x={MIDDLE - type.width / 2} y={GROUND - (floors + 1) * FLOOR_HEIGHT} width={type.width} height={FLOOR_HEIGHT} fill="#fff" fillOpacity={0.45} stroke="#101c3d" strokeOpacity={0.6} strokeWidth={1.6} strokeDasharray="5 5" />}
          </>,
        )}
      </View>
      <Animated.View style={[{ position: "absolute", left: 0, top: -200 * scale }, hooked]}>
        <Svg width={width} height={height * 2} viewBox="0 -200 400 400">
          <Path d={`M${MIDDLE} -200V${ARM + 16}`} stroke="#101c3d" strokeWidth={1.6} />
          <Path d={`M${MIDDLE} ${ARM + 14}v4a4 4 0 1 1 -4 4`} stroke="#101c3d" strokeWidth={2.6} fill="none" strokeLinecap="round" />
        </Svg>
      </Animated.View>
      <View style={StyleSheet.absoluteFill}>{picture(<Path d={`M${MIDDLE - 9} ${ARM - 4}h18v7h-18Z`} fill="#101c3d" />)}</View>
      {Array.from({ length: floors }, (_, floor) => <Drop key={`${type.name}-${floor}`} from={floor < before ? 0 : -190 * scale}>{onSite(<Floor type={type} floor={floor} />)}</Drop>)}
      {floors === FLOORS && <Drop key={`${type.name}-roof`} from={before === FLOORS ? 0 : -110 * scale} delay={500}>{onSite(<G y={-FLOORS * FLOOR_HEIGHT}><Roof type={type} flag={false} /></G>)}</Drop>}
      <View style={StyleSheet.absoluteFill}>{picture(<Rect x={0} y={GROUND} width={400} height={20} fill="#7cc576" />)}</View>
    </View>
  );
}

/** Buildings in one block. Two blocks make a street. */
const PER_BLOCK = 2;
const PLOT = 132;
const HEIGHT = 208;
const STREET = 188;

/** The player's town. Empty plots show what comes next. fresh: the last building was just finished, so it rises. */
export function Town({ town, fresh, margin }: { town: boolean[]; fresh?: boolean; /** Space on both sides together. */ margin: number }) {
  const width = (Math.min(useWindowDimensions().width, 720) - margin) / 2;
  const height = (width * HEIGHT) / (PLOT * PER_BLOCK);
  // A full town stays in view until the next building starts a new one.
  const start = Math.floor(Math.max(town.length - 1, 0) / BUILDINGS.length) * BUILDINGS.length;
  const built = town.slice(start);
  const newest = fresh ? built.length - 1 : -1;
  const picture = (children: ReactNode) => <Svg width={width} height={height} viewBox={`0 0 ${PLOT * PER_BLOCK} ${HEIGHT}`}>{children}</Svg>;
  return (
    <View style={{ borderRadius: 22, overflow: "hidden", flexDirection: "row", flexWrap: "wrap" }}>
      <LinearGradient colors={["#bfe2ff", "#ffe3ea"]} style={StyleSheet.absoluteFill} />
      {Array.from({ length: BUILDINGS.length / PER_BLOCK }, (_, block) => {
        const types = BUILDINGS.slice(block * PER_BLOCK, (block + 1) * PER_BLOCK);
        return (
          <View key={block} accessible accessibilityRole="image" accessibilityLabel={types.map((type, i) => `${type.name}, ${block * PER_BLOCK + i < built.length ? "built" : "not built yet"}`).join("; ")} style={{ width, height, overflow: "hidden" }}>
            {types.map((type, i) => {
              const number = block * PER_BLOCK + i;
              const at = { x: PLOT * (i + 0.5), y: STREET - 6 };
              const next = number === built.length;
              if (number < built.length) return <Drop key={type.name} from={number === newest ? height : 0} delay={400}>{picture(<G {...at}><WholeBuilding type={type} flag={built[number]} /></G>)}</Drop>;
              return (
                <View key={type.name} style={StyleSheet.absoluteFill}>
                  {picture(
                    <G {...at}>
                      <Rect x={-type.width / 2} y={-FLOORS * FLOOR_HEIGHT} width={type.width} height={FLOORS * FLOOR_HEIGHT} rx={3} fill={next ? "#fff" : "none"} fillOpacity={0.5} stroke="#101c3d" strokeOpacity={next ? 0.75 : 0.25} strokeWidth={2} strokeDasharray="6 6" />
                      {next && <SvgText y={-FLOORS * FLOOR_HEIGHT * 0.5} textAnchor="middle" fontSize={17} fontFamily={font.bold} fill="#101c3d">Next</SvgText>}
                    </G>,
                  )}
                </View>
              );
            })}
            {/* In front of the buildings, so a new one comes up from behind the grass. */}
            <View style={StyleSheet.absoluteFill}>
              {picture(
                <>
                  <Rect x={0} y={STREET - 7} width={PLOT * PER_BLOCK} height={7} fill="#7cc576" />
                  <Rect x={0} y={STREET} width={PLOT * PER_BLOCK} height={HEIGHT - STREET} fill="#48506e" />
                  <Path d={`M0 ${STREET + 10}H${PLOT * PER_BLOCK}`} stroke="#fff" strokeWidth={2} strokeDasharray="12 12" />
                </>,
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}
