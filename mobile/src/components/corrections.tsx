import { View } from "react-native";
import { Text } from "@/components/ui";
import { useColors } from "@/lib/theme";

export function Corrections({ items }: { items: { original: string; correction: string; why: string }[] }) {
  const colors = useColors();
  return items.map((item, index) => (
    <View key={index} style={{ gap: 2 }}>
      <Text color={colors.red} style={{ textDecorationLine: "line-through" }}>{item.original}</Text>
      <Text kind="bold" color={colors.green}>{item.correction}</Text>
      {item.why ? <Text soft size="sm">{item.why}</Text> : null}
    </View>
  ));
}
