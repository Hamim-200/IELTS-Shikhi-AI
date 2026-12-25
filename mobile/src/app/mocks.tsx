import { View } from "react-native";
import { router } from "expo-router";
import { Lock } from "lucide-react-native";
import { AccessTag, Button, Card, Empty, Note, Row, Screen, Text, Waiting } from "@/components/ui";
import { act } from "@/lib/api";
import { confirm } from "@/lib/dialogs";
import { formatDate, formatDateTime, skillNames } from "@/lib/format";
import type { MockCard, MockList } from "@/lib/types";
import { useLoad } from "@/lib/use-load";
import { useTask } from "@/lib/use-task";

export default function Mocks() {
  const { data, error, reload, refresh, refreshing } = useLoad<MockList>("/mocks");
  const { busy, run } = useTask();
  const start = (mock: MockCard) =>
    confirm(`Start ${mock.title}?`, `It takes about ${mock.minutes} minutes. The clock keeps running if you leave the app.`, "Start", () =>
      void run(async () => {
        const { id } = await act<{ id: string }>("startMock", [mock.id]);
        router.push(`/mock/${id}`);
      }),
    );
  return (
    <Screen back title="Mock tests" text="The same order and timing as the real test." refresh={{ refreshing, refresh }}>
      {!data ? <Waiting error={error} retry={reload} /> : (
        <>
          {data.mocks.length === 0 && <Empty text="No mock tests yet." />}
          {data.mocks.map((mock) => {
            const later = mock.opensAt && new Date(mock.opensAt) > new Date();
            return (
              <Card key={mock.id} title={mock.title}>
                {mock.description ? <Text soft>{mock.description}</Text> : null}
                <View>{mock.parts.map((part, index) => <Row key={part.skill} last={index === mock.parts.length - 1} title={skillNames[part.skill]} right={<Text soft size="sm">{part.minutes} min</Text>} />)}</View>
                <AccessTag free={mock.free} locked={mock.locked} />
                {later ? <Note text={`Opens ${formatDateTime(mock.opensAt!)}`} /> : mock.locked ? <Button look="quiet" icon={Lock} label="See plans" onPress={() => router.push({ pathname: "/web", params: { path: "/pricing", title: "Plans" } })} /> : <Button label="Start the test" busy={busy} onPress={() => start(mock)} />}
              </Card>
            );
          })}
          {data.results.length > 0 && (
            <Card title="Your results">
              {data.results.map((result, index) => <Row key={result.id} last={index === data.results.length - 1} title={result.title} text={`${formatDate(result.finishedAt)} · ${result.scores.map((score) => `${skillNames[score.skill]} ${score.correct}/${score.total}${score.band ? ` (estimated band ${score.band})` : ""}`).join(", ") || "Writing and speaking sent"}`} onPress={() => router.push(`/mock/${result.id}`)} />)}
            </Card>
          )}
        </>
      )}
    </Screen>
  );
}
