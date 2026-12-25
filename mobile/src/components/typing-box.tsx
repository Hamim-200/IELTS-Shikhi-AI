import { useEffect, useRef, useState } from "react";
import { Pressable, Text as NativeText, TextInput, View, type TextInputInstance } from "react-native";
import { Bar, Button, Tag, Text } from "@/components/ui";
import { clock, percent } from "@/lib/format";
import { useColors } from "@/lib/theme";

// The typing box: right letters turn dark, wrong ones red. The website works out the speed and XP itself.

export type Round = { typed: string; durationMs: number; keystrokes: number; errorKeystrokes: number; troubleWords: number[] };

/** Phone keyboards write curly quotes and long dashes; the passage uses the simple ones. */
const simple = (text: string) => text.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, "-").replace(/\u2026/g, "...").replace(/\n/g, "");
const wordAt = (text: string, index: number) => text.slice(0, index).split(" ").length - 1;

export function TypingBox({ target, busy, onFinish }: { target: string; busy: boolean; onFinish: (round: Round) => void }) {
  const colors = useColors();
  const input = useRef<TextInputInstance>(null);
  const [typed, setTyped] = useState("");
  const [started, setStarted] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [keys, setKeys] = useState({ all: 0, wrong: 0 });
  const [ended, setEnded] = useState(false);
  const trouble = useRef<number[]>([]);

  useEffect(() => {
    if (!started || ended) return;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [started, ended]);

  function finish(value: string, count: typeof keys, begin: number) {
    if (ended) return;
    setEnded(true);
    onFinish({ typed: value, durationMs: Math.max(1000, Date.now() - begin), keystrokes: count.all, errorKeystrokes: count.wrong, troubleWords: trouble.current.slice(0, 2000) });
  }
  function change(raw: string) {
    if (ended) return;
    const value = simple(raw).slice(0, target.length);
    // A whole sentence at once is a paste or a keyboard suggestion, not typing.
    if (value.length - typed.length > 25) return;
    const begin = started ?? Date.now();
    if (!started && value) {
      setStarted(begin);
      setNow(begin);
    }
    const count = { ...keys };
    for (let i = typed.length; i < value.length; i++) {
      count.all++;
      if (value[i] !== target[i]) {
        count.wrong++;
        trouble.current.push(wordAt(target, i));
      }
    }
    setKeys(count);
    setTyped(value);
    if (value.length === target.length) finish(value, count, begin);
  }

  const elapsed = started ? now - started : 0;
  const right = [...typed].filter((char, i) => char === target[i]).length;
  const speed = elapsed > 3000 ? Math.round(right / 5 / (elapsed / 60_000)) : 0;
  // Only the part around the cursor is shown, so it stays above the keyboard.
  const from = Math.max(0, target.lastIndexOf(" ", Math.max(0, typed.length - 70)) + 1);
  const shown = target.slice(from, from + 230);
  return (
    <View style={{ gap: 14 }}>
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
        <Tag tone="blue" label={clock(elapsed / 1000)} />
        <Tag label={`${speed} WPM`} />
        <Tag tone={keys.wrong ? "amber" : "green"} label={`${keys.all ? percent(keys.all - keys.wrong, keys.all) : 100}% right`} />
      </View>
      <Bar value={percent(typed.length, target.length)} label="Passage progress" />
      <Pressable onPress={() => input.current?.focus()} accessible={false} style={{ borderRadius: 20, borderWidth: 1.5, borderColor: colors.primary, backgroundColor: colors.card, padding: 17 }}>
        <NativeText accessibilityLabel={`Type this: ${target.slice(typed.length)}`} style={{ fontFamily: "monospace", fontSize: 19, lineHeight: 32, color: colors.soft }}>
          {[...shown].map((char, i) => {
            const place = from + i;
            if (place > typed.length) return char;
            if (place === typed.length) return <NativeText key={i} style={{ backgroundColor: colors.primary, color: colors.onPrimary }}>{char}</NativeText>;
            const good = typed[place] === char;
            return <NativeText key={i} style={good ? { color: colors.text } : { color: colors.red, backgroundColor: colors.redBg }}>{!good && char === " " ? "·" : char}</NativeText>;
          })}
          {from + shown.length < target.length ? "…" : ""}
        </NativeText>
      </Pressable>
      <TextInput ref={input} value={typed} onChangeText={change} editable={!ended && !busy} autoFocus multiline autoCapitalize="none" autoCorrect={false} spellCheck={false} autoComplete="off" contextMenuHidden importantForAutofill="no" accessibilityLabel="Type the passage here" placeholder="Start typing here" placeholderTextColor={colors.soft} style={{ borderRadius: 16, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, color: colors.text, padding: 14, height: 84, fontSize: 16, textAlignVertical: "top" }} />
      {ended ? <Text soft center>{busy ? "Saving your round…" : ""}</Text> : <Button small look="quiet" label="Stop and send" disabled={!typed} onPress={() => started && finish(typed, keys, started)} />}
    </View>
  );
}
