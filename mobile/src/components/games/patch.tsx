import { useEffect } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { GOLD, MOTIFS, THREADS, type Motif } from "@/lib/games/motifs";

/** The cloth behind each patch. */
const CLOTHS = ["#7a1f4b", "#123c69", "#5b2a86", "#0d5c4a", "#8a3416"];

/** The picture of a patch in running stitch. chalk: only the line of what comes next, in this colour. */
export function MotifArt({ motif, chalk, size }: { motif: Motif; chalk?: string; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {motif.shapes.map((shape, i) => (
        <Path key={i} d={shape.d} fill={shape.fill && !chalk ? THREADS[shape.thread] : "none"} fillOpacity={0.28} stroke={chalk ?? THREADS[shape.thread]} strokeWidth={chalk ? 1 : 2.4} strokeDasharray={chalk ? undefined : "4.5 3.2"} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </Svg>
  );
}

/** The embroidery hoop: the chalk line of the picture, sewn from the bottom up. */
export function Hoop({ motif, sewn, size = 88 }: { motif: Motif; sewn: number; size?: number }) {
  const still = useReducedMotion();
  const up = useSharedValue(sewn);
  useEffect(() => {
    up.value = withTiming(sewn, { duration: still ? 0 : 700 });
  }, [up, sewn, still]);
  const art = size - 22;
  const style = useAnimatedStyle(() => ({ height: art * Math.min(1, up.value) }));
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`${motif.name}, ${Math.round(sewn * 100)}% sewn`}>
      <View style={{ alignSelf: "center", width: 16, height: 12, marginBottom: -6, borderRadius: 3, backgroundColor: "#d9a566" }} />
      <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 6, borderColor: "#d9a566", backgroundColor: "#083537", alignItems: "center", justifyContent: "center" }}>
        <View style={{ width: art, height: art }}>
          <MotifArt motif={motif} size={art} chalk="rgba(255,255,255,0.45)" />
          <Animated.View style={[{ position: "absolute", left: 0, bottom: 0, width: art, overflow: "hidden" }, style]}>
            <View style={{ position: "absolute", left: 0, bottom: 0 }}><MotifArt motif={motif} size={art} /></View>
          </Animated.View>
        </View>
      </View>
    </View>
  );
}

/** One square of the quilt. gold: sewn without a mistake, so it has a gold edge. */
function Patch({ index, gold, size }: { index: number; gold: boolean; size: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: 9, backgroundColor: CLOTHS[index % CLOTHS.length], alignItems: "center", justifyContent: "center" }}>
      <View style={{ position: "absolute", inset: size * 0.05, borderRadius: 7, borderStyle: "dashed", borderWidth: gold ? 3 : 1.5, borderColor: gold ? GOLD : "rgba(255,255,255,0.6)" }} />
      <MotifArt motif={MOTIFS[index]} size={size * 0.72} />
    </View>
  );
}

/** The quilt being sewn: one square for each finished set. fresh: the last patch was just made, so it flies in. */
export function Quilt({ patches, fresh, margin }: { patches: boolean[]; fresh?: boolean; /** Space on both sides together. */ margin: number }) {
  const room = Math.min(useWindowDimensions().width, 720) - margin - 20;
  const size = Math.floor((room - 3 * 6) / 4);
  // A full quilt stays in view until the next patch starts a new one.
  const start = Math.floor(Math.max(patches.length - 1, 0) / MOTIFS.length) * MOTIFS.length;
  const sewn = patches.slice(start);
  return (
    <View style={styles.quilt}>
      <View style={styles.stitches} />
      {MOTIFS.map((motif, i) => {
        const has = i < sewn.length;
        const isNew = Boolean(fresh) && i === sewn.length - 1;
        return (
          <View key={motif.name} accessible accessibilityLabel={`${motif.name}, ${!has ? "not sewn yet" : sewn[i] ? "sewn with gold thread" : "sewn"}`} style={{ zIndex: isNew ? 5 : 0 }}>
            {isNew ? <FlyIn><Patch index={i} gold={sewn[i]} size={size} /></FlyIn> : has ? <Patch index={i} gold={sewn[i]} size={size} /> : (
              <View style={{ width: size, height: size, borderRadius: 9, borderWidth: 1.5, borderStyle: "dashed", borderColor: i === sewn.length ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" }}>
                <MotifArt motif={motif} size={size * 0.7} chalk={i === sewn.length ? "rgba(255,255,255,0.65)" : "rgba(255,255,255,0.22)"} />
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}
function FlyIn({ children }: { children: React.ReactNode }) {
  const still = useReducedMotion();
  const land = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    land.value = withDelay(400, withSpring(1, { damping: 13, stiffness: 160 }));
  }, [land]);
  const style = useAnimatedStyle(() => ({ opacity: Math.min(1, land.value * 4), transform: [{ scale: 3 - 2 * land.value }, { rotate: `${-25 * (1 - land.value)}deg` }] }));
  return <Animated.View style={[{ borderRadius: 9, boxShadow: "0px 0px 0px 4px #ffffff" }, style]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  quilt: { flexDirection: "row", flexWrap: "wrap", gap: 6, padding: 10, borderRadius: 18, backgroundColor: "#083537", alignSelf: "center" },
  stitches: { position: "absolute", inset: 3, borderRadius: 15, borderWidth: 1.5, borderStyle: "dashed", borderColor: "rgba(255,194,51,0.7)" },
});
