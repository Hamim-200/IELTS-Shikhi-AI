import { View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Plane } from "lucide-react-native";
import { Text } from "@/components/ui";
import { sky, useColors } from "@/lib/theme";

/** The website's logo: the plane badge and the name. `light` is for navy backgrounds. */
export function Logo({ light, small, markOnly }: { light?: boolean; small?: boolean; markOnly?: boolean }) {
  const colors = useColors();
  const size = small ? 28 : 36;
  const text = small ? "sm" : "lg";
  return (
    <View accessible accessibilityRole="image" accessibilityLabel="IELTS Shikhi AI" style={{ flexDirection: "row", alignItems: "center", gap: small ? 8 : 10 }}>
      <LinearGradient colors={[sky.blue, sky.royal]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: size, height: size, borderRadius: size * 0.32, borderWidth: 1, borderColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" }}>
        <Plane size={size * 0.5} color="#fff" strokeWidth={2.2} />
      </LinearGradient>
      {!markOnly && <Text kind="title" size={text} color={light ? "#fff" : colors.text}>IELTS Shikhi <Text kind="title" size={text} color={light ? sky.softBlue : colors.primary}>AI</Text></Text>}
    </View>
  );
}
