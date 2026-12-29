import { useEffect, useState } from "react";
import { Text as NativeText, View } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";
import { useStageWidth } from "@/components/games/play-kit";
import { font, sky } from "@/lib/theme";

// The letter board of Word Guess, like the boards in an airport: each letter turns over until it is right.

export type Tone = "plain" | "right" | "wrong" | "extra" | "missing" | "next";
export type Flap = { letter: string; tone?: Tone; /** Small letter below: what it should be. */ fix?: string };

const LETTERS = "abcdefghijklmnopqrstuvwxyz";
const TICK = 55;
export const BOARD = { gap: 4, pad: 8, back: "#080f22", tile: "#18264d", amber: "#ffc861" };

const tones: Record<Tone, { back: string; color: string; border?: string; dashed?: boolean }> = {
  plain: { back: BOARD.tile, color: BOARD.amber },
  right: { back: "#059669", color: "#fff" },
  wrong: { back: "#e11d48", color: "#fff" },
  extra: { back: "rgba(225,29,72,0.5)", color: "#fff" },
  missing: { back: "rgba(245,165,36,0.25)", color: "#fff", border: sky.gold, dashed: true },
  next: { back: BOARD.tile, color: "#fff", border: sky.gold },
};

/** The size of one letter, so the whole word fits on the phone. */
export function useTile(count: number) {
  const width = Math.min(64, Math.floor((useStageWidth() - 2 * BOARD.pad - (count - 1) * BOARD.gap) / count));
  return { width, height: Math.round((width * 4) / 3) };
}

/** A letter that fills its tile. Its size doesn't follow the phone's text size, because the tile can't grow. */
export function Glyph({ letter, width, height, color, crossed }: { letter: string; width: number; height: number; color: string; crossed?: boolean }) {
  return <NativeText allowFontScaling={false} style={{ fontFamily: font.accent, fontSize: width * 0.9, lineHeight: height, width, textAlign: "center", color, textDecorationLine: crossed ? "line-through" : "none" }}>{letter.toUpperCase()}</NativeText>;
}

/** roll: turn through other letters first, one place after another. Only a picture unless label is given. */
export function FlapBoard({ flaps, roll, label }: { flaps: Flap[]; roll?: boolean; label?: string }) {
  const { width, height } = useTile(flaps.length);
  return (
    <View accessible={Boolean(label)} accessibilityLabel={label} importantForAccessibility={label ? "yes" : "no-hide-descendants"} accessibilityElementsHidden={!label} style={{ flexDirection: "row", gap: BOARD.gap, padding: BOARD.pad, borderRadius: 16, backgroundColor: BOARD.back, alignSelf: "center" }}>
      {flaps.map((flap, i) => (
        <View key={i}>
          <FlapLetter {...flap} width={width} height={height} turns={roll && flap.letter ? 4 + i * 3 : 0} />
          {flap.fix && <Glyph letter={flap.fix} width={width} height={26} color="#6ee7b7" />}
        </View>
      ))}
    </View>
  );
}

function FlapLetter({ letter, tone = "plain", turns, width, height }: Flap & { turns: number; width: number; height: number }) {
  const still = useReducedMotion();
  const [turning, setTurning] = useState<string | null>(null);
  const flip = useSharedValue(1);

  useEffect(() => {
    if (!turns || still) return;
    let left = turns;
    const timer = setInterval(() => {
      left--;
      setTurning(left > 0 ? LETTERS[(LETTERS.indexOf(letter) + 26 * 5 - left * 5) % 26] : null);
      if (left <= 0) clearInterval(timer);
    }, TICK);
    return () => {
      clearInterval(timer);
      setTurning(null);
    };
  }, [letter, turns, still]);

  const shown = turning ?? letter;
  useEffect(() => {
    if (still || !shown) return;
    flip.value = 0;
    flip.value = withTiming(1, { duration: 90 });
  }, [flip, shown, still]);
  const style = useAnimatedStyle(() => ({ transform: [{ perspective: 400 }, { rotateX: `${(1 - flip.value) * -80}deg` }], transformOrigin: "top" }));

  const look = tones[turning ? "plain" : tone];
  const round = Math.min(9, width * 0.16);
  return (
    <View style={{ width, height, borderRadius: round, backgroundColor: BOARD.back, overflow: "hidden" }}>
      <Animated.View style={[{ width, height, borderRadius: round, backgroundColor: look.back }, style]}>
        <Glyph letter={shown} width={width} height={height} color={look.color} crossed={tone === "extra"} />
        {look.border && <View style={{ position: "absolute", inset: 0, borderRadius: round, borderWidth: 2, borderColor: look.border, borderStyle: look.dashed ? "dashed" : "solid" }} />}
      </Animated.View>
      <View style={{ position: "absolute", left: 0, right: 0, top: height / 2 - 1, height: 2, backgroundColor: "rgba(8,15,34,0.8)" }} />
    </View>
  );
}
