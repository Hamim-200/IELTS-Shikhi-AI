import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { BookOpen, ClipboardList, GraduationCap, Headphones, Keyboard, Mic, PenLine, SpellCheck, type LucideIcon } from "lucide-react-native";
import { AccessTag, Card, Choices, Empty, Row, Screen, Text, Waiting } from "@/components/ui";
import { skillNames } from "@/lib/format";
import type { SetCard, Skill } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

export const skillIcons: Record<Skill, LucideIcon> = { listening: Headphones, reading: BookOpen, writing: PenLine, speaking: Mic, grammar: SpellCheck };

export default function Practice() {
  const { data, error, reload, refresh, refreshing } = useLoad<{ sets: SetCard[] }>("/practice");
  const [skill, setSkill] = useState<Skill>("listening");
  const shown = data?.sets.filter((set) => set.skill === skill) ?? [];
  return (
    <Screen title="Practice" refresh={{ refreshing, refresh }}>
      <Card>
        <Row icon={ClipboardList} title="Mock tests" text="A full test with a clock" onPress={() => router.push("/mocks")} />
        <Row icon={GraduationCap} title="Vocabulary" text="Word cards that come back when you need them" onPress={() => router.push("/vocabulary")} />
        <Row last icon={Keyboard} title="Typing game" text="Read, type and write real English" onPress={() => router.push("/typing")} />
      </Card>
      <Text kind="heading" size="xl" accessibilityRole="header">Train one skill</Text>
      <Choices label="Skill" value={skill} onChange={setSkill} options={(Object.keys(skillNames) as Skill[]).map((value) => ({ value, label: skillNames[value] }))} />
      {!data ? <Waiting error={error} retry={reload} /> : shown.length === 0 ? <Empty text="No practice sets here yet." /> : (
        <Card>
          {shown.map((set, index) => (
            <Row key={set.id} last={index === shown.length - 1} icon={skillIcons[set.skill]} title={set.title} text={[set.focus, `${set.minutes} min`].filter(Boolean).join(" · ")} onPress={() => router.push(`/practice/${set.id}`)}>
              <View style={{ paddingTop: 4 }}><AccessTag free={set.free} locked={set.locked} score={set.best} /></View>
            </Row>
          ))}
        </Card>
      )}
    </Screen>
  );
}
