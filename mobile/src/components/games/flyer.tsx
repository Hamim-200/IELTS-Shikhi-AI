import { useEffect, useRef, type ReactNode } from "react";
import { Pressable, View, type GestureResponderEvent } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from "react-native-reanimated";

// A letter or a brick that flies to its place on the board. The board gives x and y; it can also be pulled with a finger.

const SPRING = { damping: 26, stiffness: 320 };
/** A shorter move is still a tap. */
const PULL = 8;

type Props = {
  x: number;
  y: number;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  /** Called when it is let go after a pull, with the place on the screen. Without it, it can't be pulled. */
  onDrop?: (pageX: number, pageY: number) => void;
  children: ReactNode;
};

export function Flyer({ x, y, label, onPress, disabled, onDrop, children }: Props) {
  const still = useReducedMotion();
  const left = useSharedValue(x);
  const top = useSharedValue(y);
  const lift = useSharedValue(0);
  const place = useRef({ x, y });
  const from = useRef<{ x: number; y: number; pulled: boolean } | null>(null);

  function fly() {
    left.value = still ? place.current.x : withSpring(place.current.x, SPRING);
    top.value = still ? place.current.y : withSpring(place.current.y, SPRING);
  }
  useEffect(() => {
    place.current = { x, y };
    fly();
  }, [x, y]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: left.value }, { translateY: top.value }, { scale: 1 + lift.value * 0.08 }], zIndex: lift.value > 0 ? 10 : 1 }));

  const start = ({ nativeEvent: { pageX, pageY } }: GestureResponderEvent) => {
    from.current = { x: pageX, y: pageY, pulled: false };
    return true; // Keeps the page from scrolling on Android.
  };
  const move = ({ nativeEvent: { pageX, pageY } }: GestureResponderEvent) => {
    const begin = from.current;
    if (!begin) return;
    const dx = pageX - begin.x;
    const dy = pageY - begin.y;
    if (!begin.pulled && Math.hypot(dx, dy) < PULL) return;
    if (!begin.pulled) lift.value = withTiming(1, { duration: 100 });
    begin.pulled = true;
    left.value = place.current.x + dx;
    top.value = place.current.y + dy;
  };
  const end = (event: GestureResponderEvent | null) => {
    const begin = from.current;
    from.current = null;
    lift.value = withTiming(0, { duration: 120 });
    if (!begin?.pulled) return event ? onPress() : undefined;
    fly(); // Back home, unless the drop gives it a new place.
    if (event) onDrop?.(event.nativeEvent.pageX, event.nativeEvent.pageY);
  };

  return (
    <Animated.View style={[{ position: "absolute", left: 0, top: 0 }, style]}>
      {onDrop && !disabled ? (
        <View
          accessible
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityActions={[{ name: "activate" }]}
          onAccessibilityAction={onPress}
          onStartShouldSetResponder={() => true}
          onResponderGrant={start}
          onResponderMove={move}
          onResponderRelease={end}
          onResponderTerminate={() => end(null)}
          onResponderTerminationRequest={() => false}
        >
          {children}
        </View>
      ) : (
        <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label}>{children}</Pressable>
      )}
    </Animated.View>
  );
}

/** Puts boxes of these widths in centred lines, like words in a text. */
export function flowLines(widths: number[], room: number, gapX: number, height: number, gapY: number) {
  const lines: number[][] = [];
  let used = 0;
  widths.forEach((width, i) => {
    if (!lines.length || used + gapX + width > room) {
      lines.push([i]);
      used = width;
    } else {
      lines[lines.length - 1].push(i);
      used += gapX + width;
    }
  });
  const spots: { x: number; y: number }[] = [];
  lines.forEach((line, row) => {
    let x = (room - line.reduce((sum, i) => sum + widths[i], 0) - gapX * (line.length - 1)) / 2;
    for (const i of line) {
      spots[i] = { x, y: row * (height + gapY) };
      x += widths[i] + gapX;
    }
  });
  return { spots, height: Math.max(1, lines.length) * (height + gapY) - gapY };
}
