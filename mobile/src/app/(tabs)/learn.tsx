import { useState } from "react";
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { Check, Lock, Play, Search } from "lucide-react-native";
import { AccessTag, Bar, Choices, Empty, Field, Screen, Text, Waiting } from "@/components/ui";
import { percent } from "@/lib/format";
import { useColors } from "@/lib/theme";
import type { LessonCard, PathTrack, Track } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

// The learning path: 12 stages of Basic English or the Path to IELTS, with a line that fills in as you go.
export default function Learn() {
  const { data, error, reload, refresh, refreshing } = useLoad<{ tracks: PathTrack[]; track: Track }>("/path");
  const [picked, setPicked] = useState<Track | null>(null);
  const [query, setQuery] = useState("");
  const track = data?.tracks.find((item) => item.id === (picked ?? data.track));
  const lessons = track?.phases.flatMap((phase) => phase.steps.flatMap((step) => step.lessons)) ?? [];
  const words = query.trim().toLowerCase();
  const found = words ? (data?.tracks ?? []).flatMap((item) => item.phases.flatMap((phase) => phase.steps.flatMap((step) => step.lessons))).filter((lesson) => `${lesson.title} ${lesson.titleBn}`.toLowerCase().includes(words)) : [];
  const nextId = lessons.find((lesson) => !lesson.done && !lesson.locked)?.id;

  return (
    <Screen title="Your learning path" refresh={{ refreshing, refresh }}>
      {!data || !track ? <Waiting error={error} retry={reload} /> : (
        <>
          <Field label="Search lessons" placeholder="For example: articles" value={query} onChangeText={setQuery} returnKeyType="search" clearButtonMode="while-editing" />
          {words ? (
            found.length ? <View style={{ gap: 10 }}>{found.map((lesson) => <LessonRow key={lesson.id} lesson={lesson} />)}</View> : <Empty icon={Search} text="No lessons match your search." />
          ) : (
            <>
              <Choices label="Track" value={track.id} onChange={setPicked} options={data.tracks.map((item) => ({ value: item.id, label: item.id === "basic" ? "Basic English" : "Path to IELTS" }))} />
              <View style={{ gap: 8 }}>
                <Text soft size="sm">{lessons.filter((lesson) => lesson.done).length} of {lessons.length} lessons finished</Text>
                <Bar value={percent(lessons.filter((lesson) => lesson.done).length, lessons.length)} label={`${track.label} progress`} />
              </View>
              {track.phases.map((phase) => (
                <View key={phase.id} style={{ gap: 4 }}>
                  <Text kind="heading" size="lg" accessibilityRole="header">{phase.title}</Text>
                  <Text soft size="sm" style={{ marginBottom: 12 }}>{phase.label}</Text>
                  {phase.steps.map((step, index) => <Step key={step.id} step={step} nextId={nextId} last={index === phase.steps.length - 1} />)}
                </View>
              ))}
            </>
          )}
        </>
      )}
    </Screen>
  );
}

function Step({ step, nextId, last }: { step: PathTrack["phases"][number]["steps"][number]; nextId?: string; last: boolean }) {
  const colors = useColors();
  const done = step.lessons.length > 0 && step.lessons.every((lesson) => lesson.done);
  const here = step.lessons.some((lesson) => lesson.id === nextId);
  return (
    <View style={{ flexDirection: "row", gap: 14 }}>
      <View style={{ alignItems: "center", width: 30 }}>
        <View style={{ width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: done ? colors.green : here ? colors.primary : colors.border, backgroundColor: done ? colors.green : colors.card }}>
          {done ? <Check size={17} color="#fff" strokeWidth={3} /> : <Text kind="bold" size="xs" color={here ? colors.primary : colors.soft}>{String(Number(step.label.match(/\d+/)?.[0] ?? 0))}</Text>}
        </View>
        {!last && <View style={{ flex: 1, width: 2, backgroundColor: done ? colors.green : colors.border }} />}
      </View>
      <View style={{ flex: 1, paddingBottom: 24, gap: 10 }}>
        <View>
          <Text kind="title">{step.title}</Text>
          <Text soft size="sm">{step.summary}</Text>
        </View>
        {step.lessons.map((lesson) => <LessonRow key={lesson.id} lesson={lesson} next={lesson.id === nextId} />)}
      </View>
    </View>
  );
}

function LessonRow({ lesson, next }: { lesson: LessonCard; next?: boolean }) {
  const colors = useColors();
  const Icon = lesson.done ? Check : lesson.locked ? Lock : Play;
  return (
    <Pressable onPress={() => router.push(`/lesson/${lesson.id}`)} accessibilityRole="button" style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 18, borderWidth: next ? 2 : 1, borderColor: next ? colors.primary : colors.border, backgroundColor: colors.card, opacity: pressed ? 0.7 : 1 })}>
      <View style={{ width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center", backgroundColor: lesson.done ? colors.greenBg : lesson.locked ? colors.muted : colors.tint }}>
        <Icon size={17} color={lesson.done ? colors.green : lesson.locked ? colors.soft : colors.onTint} />
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text kind="bold">{lesson.title}</Text>
        {lesson.titleBn ? <Text soft size="sm">{lesson.titleBn}</Text> : null}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <AccessTag free={lesson.free} locked={lesson.locked} score={lesson.score} />
          <Text soft size="xs">{lesson.minutes} min</Text>
        </View>
      </View>
    </Pressable>
  );
}
