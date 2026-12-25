import { Pressable, View } from "react-native";
import * as WebBrowser from "expo-web-browser";
import { Check } from "lucide-react-native";
import { Text, TextButton } from "@/components/ui";
import { siteUrl } from "@/lib/api";
import { useColors } from "@/lib/theme";

const pages = [["Terms", "/terms"], ["Refund Policy", "/refund"], ["Privacy Policy", "/privacy"]];

export function TermsBox({ checked, onChange, error }: { checked: boolean; onChange: (value: boolean) => void; error?: string }) {
  const colors = useColors();
  return (
    <View style={{ gap: 8 }}>
      <Pressable onPress={() => onChange(!checked)} accessibilityRole="checkbox" accessibilityState={{ checked }} style={{ flexDirection: "row", gap: 12, alignItems: "center", minHeight: 44 }}>
        <View style={{ width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: error ? colors.red : colors.primary, backgroundColor: checked ? colors.primary : "transparent", alignItems: "center", justifyContent: "center" }}>
          {checked && <Check size={17} color={colors.onPrimary} />}
        </View>
        <Text size="sm" style={{ flex: 1 }}>I agree to the Terms, Refund Policy and Privacy Policy.</Text>
      </Pressable>
      <View style={{ flexDirection: "row", gap: 18, flexWrap: "wrap" }}>
        {pages.map(([label, path]) => <TextButton key={path} label={label} onPress={() => void WebBrowser.openBrowserAsync(siteUrl + path)} />)}
      </View>
      {error ? <Text size="sm" color={colors.red}>{error}</Text> : null}
    </View>
  );
}
