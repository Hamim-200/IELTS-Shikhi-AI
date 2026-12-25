import { View } from "react-native";
import { Bar, Card, Row, Screen, Text, Waiting } from "@/components/ui";
import { formatDateTime, percent, plural, skillNames } from "@/lib/format";
import type { Progress } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

export default function ProgressScreen() {
  const { data, error, reload, refresh, refreshing } = useLoad<Progress>("/progress");
  return (
    <Screen back title="Your progress" refresh={{ refreshing, refresh }}>
      {!data ? <Waiting error={error} retry={reload} /> : (
        <>
          <Card title="Lessons">{data.tracks.map((track) => <Line key={track.id} label={track.label} hint={`${track.done} of ${track.total}`} value={percent(track.done, track.total)} />)}</Card>
          <Card title="Practice average">
            {data.skills.length === 0 && <Text soft>Finish a practice set and your average appears here.</Text>}
            {data.skills.map((item) => <Line key={item.skill} label={skillNames[item.skill]} hint={`${item.percent}% in ${plural(item.sets, "set")}`} value={item.percent} />)}
          </Card>
          {data.recent.length > 0 && <Card title="Latest practice">{data.recent.map((item, index) => <Row key={item.at} last={index === data.recent.length - 1} title={item.title} text={`${skillNames[item.skill]} · ${formatDateTime(item.at)}`} right={<Text kind="bold">{item.correct}/{item.total}</Text>} />)}</Card>}
        </>
      )}
    </Screen>
  );
}
function Line({ label, hint, value }: { label: string; hint: string; value: number }) {
  return <View style={{ gap: 6 }}><View style={{ flexDirection: "row", justifyContent: "space-between" }}><Text kind="medium">{label}</Text><Text soft size="sm">{hint}</Text></View><Bar value={value} label={label} /></View>;
}
