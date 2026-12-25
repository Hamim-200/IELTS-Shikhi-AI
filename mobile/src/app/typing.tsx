import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { CalendarDays, Check, Keyboard, Lock } from "lucide-react-native";
import { Button, Card, Choices, Empty, Row, Screen, Stats, Tag, Text, Waiting } from "@/components/ui";
import { countWords, formatDateTime, plural } from "@/lib/format";
import type { TypingHome } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

type Mode = "read-type" | "write";

export default function Typing() {
  const { data, error, reload, refresh, refreshing } = useLoad<TypingHome>("/typing");
  const [mode, setMode] = useState<Mode>("read-type");
  const open = (id: string, kind: Mode | "daily") => router.push({ pathname: "/typing-round", params: { id, mode: kind } });
  const done = data?.passages.filter((item) => item.state === "done").length ?? 0;
  return (
    <Screen back title="Typing game" text="Read, type and write real English." refresh={{ refreshing, refresh }}>
      {!data ? <Waiting error={error} retry={reload} /> : data.passages.length === 0 ? <Empty text="No passages yet. Your teacher's passages will appear here." /> : (
        <>
          <Stats items={[{ label: "Best speed", value: `${data.bestWpm} WPM` }, { label: "Passages finished", value: `${done}/${data.passages.length}` }]} />
          {data.dailyId && (
            <Card title="Daily Challenge">
              <Text soft>One random passage. {data.doubleXp ? "Your first one today gives double XP." : "You already have today's double XP, but you can play again."}</Text>
              <Button icon={CalendarDays} label="Play" onPress={() => open(data.dailyId!, "daily")} />
            </Card>
          )}
          <Choices label="Game" value={mode} onChange={setMode} options={[{ value: "read-type", label: "Read & Type" }, { value: "write", label: "Write Your Own" }]} />
          <Text soft>{mode === "read-type" ? "Read a passage, learn the key words, then type it. Finish one to open the next." : "Read a passage, then write your own version. The AI shows you how to improve."}</Text>
          <Card>
            {data.passages.map((passage, index) => {
              const locked = mode === "read-type" && passage.state === "locked";
              return <Row key={passage.id} last={index === data.passages.length - 1} icon={locked ? Lock : mode === "read-type" && passage.state === "done" ? Check : Keyboard} title={passage.title} text={locked ? "Finish the one before first" : plural(countWords(passage.passage), "word")} onPress={locked ? undefined : () => open(passage.id, mode)} />;
            })}
          </Card>
          {data.recent.length > 0 && <Card title="Your last rounds">{data.recent.map((round, index) => <Row key={round.at} last={index === data.recent.length - 1} title={round.title} text={formatDateTime(round.at)} right={<View style={{ alignItems: "flex-end" }}>{round.wpm === null ? <Tag label="Writing" /> : <Text kind="bold" size="sm">{round.wpm} WPM · {round.accuracy}%</Text>}</View>} />)}</Card>}
        </>
      )}
    </Screen>
  );
}
