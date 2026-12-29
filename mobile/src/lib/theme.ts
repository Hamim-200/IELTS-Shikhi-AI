import { useColorScheme } from "react-native";

// The website's colours and fonts (web/src/app/globals.css).

const light = {
  background: "#f5f7fc",
  card: "#ffffff",
  text: "#17233d",
  soft: "#56657a",
  border: "#dde3f0",
  muted: "#eef2fb",
  primary: "#3158c8",
  onPrimary: "#ffffff",
  tint: "#e8eefc",
  onTint: "#2449a5",
  green: "#15803d",
  greenBg: "#e3f3e9",
  amber: "#b45309",
  amberBg: "#fdf0d9",
  red: "#dc2626",
  redBg: "#fce8e8",
};
export type Colors = typeof light;
const dark: Colors = {
  background: "#0b1224",
  card: "#141e38",
  text: "#e8edf9",
  soft: "#a3b0cc",
  border: "#26345a",
  muted: "#1b2747",
  primary: "#6d8ff0",
  onPrimary: "#0b1224",
  tint: "#1f2f5c",
  onTint: "#b9c9f7",
  green: "#5fd38a",
  greenBg: "#143524",
  amber: "#f5b94f",
  amberBg: "#3b2c12",
  red: "#f58a8a",
  redBg: "#431c22",
};
export const useColors = () => (useColorScheme() === "dark" ? dark : light);

/** Fixed colours for the dark navy "flight" screens. */
export const sky = {
  navy: "#101c3d",
  deep: "#0b1430",
  panel: "#1b2b5c",
  royal: "#2449a5",
  blue: "#3158c8",
  softBlue: "#9db4f3",
  gold: "#f5a524",
  green: "#6ee7b7",
  rose: "#fda4af",
  line: "rgba(255,255,255,0.16)",
  glass: "rgba(255,255,255,0.08)",
  soft: "rgba(255,255,255,0.75)",
};

export const font = {
  heading: "PlusJakartaSans_800ExtraBold",
  title: "PlusJakartaSans_700Bold",
  body: "Inter_400Regular",
  medium: "Inter_500Medium",
  bold: "Inter_600SemiBold",
  bn: "HindSiliguri_400Regular",
  bnBold: "HindSiliguri_600SemiBold",
  /** Narrow capitals for the letter boards, stamps and signs of the games. */
  accent: "BarlowCondensed_600SemiBold",
};
