import { Alert } from "react-native";

export function confirm(title: string, text: string, button: string, onYes: () => void) {
  Alert.alert(title, text, [
    { text: "Cancel", style: "cancel" },
    { text: button, style: "destructive", onPress: onYes },
  ]);
}
export const tell = (title: string, text?: string) => Alert.alert(title, text);
export const tellError = (error: unknown) => Alert.alert("That didn't work", error instanceof Error ? error.message : "Please try again.");
