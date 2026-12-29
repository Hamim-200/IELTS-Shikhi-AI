import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { ArrowRight, CalendarDays, CheckCircle2, Circle, Flame, Gauge, Keyboard, Lock, PenLine, Sparkles, type LucideIcon } from "lucide-react-native";
import { GameFrame } from "@/components/games/game-home";
import { Card, Empty, Row, Tag, Text, Waiting } from "@/components/ui";
import { formatDateTime, plural } from "@/lib/format";
import { sky, useColors } from "@/lib/theme";
import type { TypingHome } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

type Mode = "read-type" | "daily" | "write";
const modes: { id: Mode; icon: LucideIcon; title: string; text: string; steps: string }[] = [
  { id: "read-type", icon: Keyboard, title: "Read & Type", text: "Read a passage with its key words in Bangla, then type it. Passages open one by one.", steps: "Read, type, see your results" },
  { id: "daily", icon: CalendarDays, title: "Daily Challenge", text: "A random passage to type. See how your speed improves over time.", steps: "Type, see your improvement" },
  { id: "write", icon: PenLine, title: "Write Your Own", text: "Read a passage, then write your own version and get AI feedback.", steps: "Read, write, AI review" },
];

export default function Typing() {
  const { data, error, reload, refresh, refreshing } = useLoad<TypingHome>("/typing");
  return (
    <GameFrame title="Typing Speed Test" text="Read, type and write real English. Learn new words with their Bangla meanings." refresh={{ refreshing, refresh }}>
      {!data ? <Waiting error={error} retry={reload} /> : data.passages.length === 0 ? <Empty text="No passages yet. Your teacher's passages will appear here." /> : <Start data={data} />}
    </GameFrame>
  );
}

function Start({ data }: { data: TypingHome }) {
  const colors = useColors();
  /** Which list of passages is open. */
  const [list, setList] = useState<"read-type" | "write">("read-type");
  const open = (id: string, mode: Mode) => router.push({ pathname: "/typing-round", params: { id, mode } });
  // Like the website: the first passage that isn't finished.
  const next = data.passages.find((passage) => passage.state === "open") ?? data.passages[0];
  const done = data.passages.filter((passage) => passage.state === "done").length;
  const stats = [
    { icon: Sparkles, label: `Level ${data.level}`, value: `${data.xp} XP` },
    { icon: Flame, label: "Daily streak", value: plural(data.streak, "day") },
    { icon: Gauge, label: "Best speed", value: `${data.bestWpm} WPM` },
    { icon: Keyboard, label: "Passages finished", value: `${done} / ${data.passages.length}` },
  ];
  return (
    <View style={{ gap: 18 }}>
      <View style={{ borderRadius: 26, backgroundColor: sky.navy, borderWidth: 1, borderColor: sky.line, padding: 18, gap: 14 }}>
        <Text kind="title" size="lg" color="#fff">Next passage: {next.title}</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          {stats.map(({ icon: Icon, label, value }) => (
            <View key={label} style={styles.stat}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}><Icon size={14} color={sky.soft} /><Text size="xs" color={sky.soft}>{label}</Text></View>
              <Text kind="heading" size="xl" color="#fff">{value}</Text>
            </View>
          ))}
        </View>
      </View>

      {modes.map(({ id, icon: Icon, title, text, steps }) => {
        const passage = id === "daily" ? data.dailyId : next.id;
        if (!passage) return null;
        return (
          <Pressable key={id} onPress={() => open(passage, id)} accessibilityRole="button" style={({ pressed }) => [styles.mode, { backgroundColor: colors.card, borderColor: colors.border, transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
              <View style={[styles.icon, { backgroundColor: colors.primary }]}><Icon size={24} color={colors.onPrimary} /></View>
              <Text kind="title" size="lg" style={{ flex: 1 }}>{title}</Text>
              {id === "daily" && data.doubleXp && <Tag tone="amber" label="Double XP" />}
            </View>
            <Text soft>{text}</Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Text kind="bold" size="sm" style={{ flex: 1 }}>{steps}</Text>
              <Text kind="bold" size="sm" color={colors.primary}>Play</Text>
              <ArrowRight size={17} color={colors.primary} />
            </View>
          </Pressable>
        );
      })}

      <Card title="All passages">
        <View accessibilityRole="tablist" style={{ flexDirection: "row", gap: 8 }}>
          {(["read-type", "write"] as const).map((id) => {
            const on = id === list;
            return <Pressable key={id} onPress={() => setList(id)} accessibilityRole="tab" accessibilityState={{ selected: on }} style={[styles.tab, { backgroundColor: on ? colors.primary : colors.muted }]}><Text kind="bold" size="sm" color={on ? colors.onPrimary : colors.text}>{id === "write" ? "Write about" : "Type"}</Text></Pressable>;
          })}
        </View>
        <View style={{ gap: 8 }}>
          {data.passages.map((passage, index) => {
            // Any passage can be a writing topic. For typing they open one by one.
            const state = list === "write" ? "open" : passage.state;
            const Icon = state === "done" ? CheckCircle2 : state === "locked" ? Lock : Circle;
            return (
              <Pressable key={passage.id} disabled={state === "locked"} onPress={() => open(passage.id, list)} accessibilityRole="button" accessibilityState={{ disabled: state === "locked" }} accessibilityLabel={`${passage.title}, ${state === "locked" ? "finish the one before first" : state}`} style={({ pressed }) => [styles.passage, { borderColor: list === "read-type" && passage.id === next.id ? colors.primary : colors.border, opacity: state === "locked" ? 0.6 : pressed ? 0.7 : 1 }]}>
                <Icon size={18} color={state === "done" ? colors.green : state === "locked" ? colors.soft : colors.primary} />
                <Text style={{ flex: 1 }}>{index + 1}. {passage.title}</Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      {data.recent.length > 0 && <Card title="Your last rounds">{data.recent.map((round, index) => <Row key={round.at} last={index === data.recent.length - 1} title={round.title} text={formatDateTime(round.at)} right={round.wpm === null ? <Tag label="Writing" /> : <Text kind="bold" size="sm">{round.wpm} WPM · {round.accuracy}%</Text>} />)}</Card>}
    </View>
  );
}

const styles = StyleSheet.create({
  stat: { flexGrow: 1, flexBasis: "45%", borderRadius: 18, backgroundColor: "rgba(255,255,255,0.1)", padding: 13, gap: 3 },
  mode: { borderRadius: 26, borderWidth: 1, padding: 18, gap: 12 },
  icon: { width: 48, height: 48, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  tab: { minHeight: 44, borderRadius: 22, paddingHorizontal: 18, justifyContent: "center" },
  passage: { minHeight: 48, borderRadius: 14, borderWidth: 1, paddingHorizontal: 13, paddingVertical: 10, flexDirection: "row", alignItems: "center", gap: 10 },
});
