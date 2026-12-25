import { View } from "react-native";
import { Card, Tag, Text } from "@/components/ui";
import { badgeTitle } from "@/lib/badges";
import type { Reward } from "@/lib/types";

export function RewardCard({ reward }: { reward: Reward }) {
  return (
    <Card title={`+${reward.xp} XP${reward.leveledUp ? `, you reached level ${reward.level}!` : ""}`}>
      {reward.lines.map((line) => <View key={line.label} style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}><Text soft size="sm" style={{ flex: 1 }}>{line.label}</Text>{line.xp !== 0 && <Text kind="bold" size="sm">{line.xp > 0 ? "+" : ""}{line.xp}</Text>}</View>)}
      {reward.newBadges.map((id) => <Tag key={id} tone="amber" label={`New badge: ${badgeTitle(id)}`} />)}
    </Card>
  );
}
