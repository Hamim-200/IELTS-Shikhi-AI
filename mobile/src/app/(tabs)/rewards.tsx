import { View } from "react-native";
import { Award, CheckCircle2, Circle, Flame } from "lucide-react-native";
import { Sky } from "@/components/sky";
import { Bar, Card, Row, Screen, Tag, Text, Waiting } from "@/components/ui";
import { percent, plural } from "@/lib/format";
import { sky, useColors } from "@/lib/theme";
import type { Goal, Rewards } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

export default function RewardsScreen() {
  const { data, error, reload, refresh, refreshing } = useLoad<Rewards>("/rewards");
  const colors = useColors();
  return (
    <Screen title="Rewards" refresh={{ refreshing, refresh }}>
      {!data ? <Waiting error={error} retry={reload} /> : (
        <>
          <Sky style={{ borderRadius: 26, padding: 22, gap: 12 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" }}>
              <View><Text color={sky.soft} size="sm">{data.level.title}</Text><Text kind="heading" size="xxl" color="#fff">Level {data.level.level}</Text></View>
              <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}><Flame color={sky.gold} size={21} /><Text kind="title" color="#fff">{plural(data.streak, "day")}</Text></View>
            </View>
            <Bar value={data.level.percent} label="Progress to the next level" color={sky.gold} />
            <Text size="sm" color={sky.soft}>{data.xp} XP in total, {data.level.needed - data.level.current} to the next level</Text>
          </Sky>
          <Card title="Today's missions">{data.missions.map((goal, index) => <GoalRow key={goal.id} goal={goal} last={index === data.missions.length - 1} />)}</Card>
          <Card title="This week"><GoalRow goal={data.weekly} last /></Card>
          <Card title="Leaderboard this week">
            {data.leaders.length === 0 && <Text soft>Nobody has XP this week yet. You could be first.</Text>}
            {data.leaders.map((leader, index) => <Row key={leader.rank} last={index === data.leaders.length - 1} left={<Text kind="heading" size="lg" style={{ width: 30 }} color={leader.rank <= 3 ? colors.amber : colors.soft}>{leader.rank}</Text>} title={leader.me ? `${leader.name} (you)` : leader.name} right={<Text kind="bold" size="sm">{leader.xp} XP</Text>} />)}
          </Card>
          <Card title={`Badges: ${data.badges.filter((badge) => badge.earned).length} of ${data.badges.length}`}>
            {data.badges.map((badge, index) => (
              <Row key={badge.id} last={index === data.badges.length - 1} left={<View style={{ width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center", backgroundColor: badge.earned ? sky.gold : colors.muted }}><Award size={21} color={badge.earned ? sky.navy : colors.soft} /></View>} title={badge.title} text={badge.description} right={badge.earned ? <Tag tone="green" label="Earned" /> : <View />} />
            ))}
          </Card>
        </>
      )}
    </Screen>
  );
}

function GoalRow({ goal, last }: { goal: Goal; last: boolean }) {
  const colors = useColors();
  return (
    <Row last={last} left={goal.done ? <CheckCircle2 color={colors.green} size={24} /> : <Circle color={colors.soft} size={24} />} title={goal.title} right={<Text kind="bold" size="sm" color={colors.amber}>+{goal.xp} XP</Text>}>
      <View style={{ paddingTop: 5, gap: 3 }}><Bar value={goal.done ? 100 : percent(goal.value, goal.target)} label={goal.title} /><Text soft size="xs">{goal.done ? "Done" : `${goal.value} of ${goal.target}`}</Text></View>
    </Row>
  );
}
