import { Pressable, View } from "react-native";
import { Minus, Plus } from "lucide-react-native";
import { Text } from "@/components/ui";
import { useColors } from "@/lib/theme";

/** A practice score from 1 to 9 in half steps, or no score. */
export function BandPicker({ label, value, onChange }: { label: string; value: number | null; onChange: (value: number | null) => void }) {
  const colors = useColors();
  const step = (by: number) => {
    if (value === null) return onChange(by > 0 ? 5 : null);
    const next = value + by;
    onChange(next < 1 ? null : Math.min(9, next));
  };
  const round = { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center" } as const;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      <Text kind="medium" style={{ flex: 1 }}>{label}</Text>
      <Pressable style={round} onPress={() => step(-0.5)} accessibilityRole="button" accessibilityLabel={`Lower ${label}`}><Minus size={18} color={colors.text} /></Pressable>
      <Text kind="title" center style={{ width: 76 }} color={value === null ? colors.soft : colors.text}>{value === null ? "No score" : value.toFixed(1)}</Text>
      <Pressable style={round} onPress={() => step(0.5)} accessibilityRole="button" accessibilityLabel={`Raise ${label}`}><Plus size={18} color={colors.text} /></Pressable>
    </View>
  );
}
