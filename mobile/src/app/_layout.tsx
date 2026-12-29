import { useEffect } from "react";
import { View } from "react-native";
import { router, SplashScreen, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { CloudOff } from "lucide-react-native";
import { HindSiliguri_400Regular } from "@expo-google-fonts/hind-siliguri/400Regular";
import { HindSiliguri_600SemiBold } from "@expo-google-fonts/hind-siliguri/600SemiBold";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { PlusJakartaSans_700Bold } from "@expo-google-fonts/plus-jakarta-sans/700Bold";
import { PlusJakartaSans_800ExtraBold } from "@expo-google-fonts/plus-jakarta-sans/800ExtraBold";
import BarlowCondensed_600SemiBold from "../../assets/fonts/BarlowCondensed_600SemiBold.ttf";
import { Logo } from "@/components/logo";
import { Button, Empty } from "@/components/ui";
import { SiteAddress } from "@/components/site-address";
import { forgetSite, siteWasTyped } from "@/lib/api";
import { SessionProvider, useSession } from "@/lib/session";
import { useColors } from "@/lib/theme";

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, failed] = useFonts({ HindSiliguri_400Regular, HindSiliguri_600SemiBold, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold, BarlowCondensed_600SemiBold });
  if (!loaded && !failed) return null;
  return (
    <SessionProvider>
      <Screens />
    </SessionProvider>
  );
}

function Screens() {
  const { state, refresh, signOut } = useSession();
  const colors = useColors();
  // Which screens exist depends on who is signed in. The website checks every request again.
  const user = state.phase === "in" ? state.me.user : null;
  const ready = Boolean(user?.role && user.status === "approved");
  const start = state.phase === "out" ? "/welcome" : user && !ready ? "/waiting" : null;
  useEffect(() => {
    if (start) router.replace(start);
    if (state.phase !== "loading") void SplashScreen.hideAsync();
  }, [state.phase, start]);
  if (state.phase === "loading") return null;
  if (state.phase === "setup") return <SiteAddress onDone={() => void refresh()} />;
  if (state.phase === "offline") {
    return (
      <View style={{ flex: 1, justifyContent: "center", padding: 24, backgroundColor: colors.background }}>
        <View style={{ alignItems: "center", paddingBottom: 24 }}><Logo /></View>
        <Empty icon={CloudOff} text={state.error}>
          <Button label="Try again" onPress={() => void refresh()} />
          <Button label="Log out" look="quiet" onPress={() => void signOut()} />
          {siteWasTyped() && <Button label="Change the website's address" look="quiet" onPress={() => void forgetSite().then(refresh)} />}
        </Empty>
      </View>
    );
  }

  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Protected guard={ready}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="notifications" />
          <Stack.Screen name="schedule" />
          <Stack.Screen name="work/[id]" />
          <Stack.Screen name="lesson/[id]" options={{ animation: "slide_from_bottom" }} />
          <Stack.Screen name="games" />
          <Stack.Screen name="typing" />
          <Stack.Screen name="typing-round" />
          {/* No swipe back while playing: some games are played by pulling. */}
          {(["word-guess", "vocabulary-match", "sentence-builder"] as const).flatMap((game) => [
            <Stack.Screen key={game} name={`${game}/index`} />,
            <Stack.Screen key={`${game}-play`} name={`${game}/[level]`} options={{ gestureEnabled: false }} />,
          ])}
          <Stack.Screen name="web" />
        </Stack.Protected>
        <Stack.Protected guard={ready && user?.role === "student"}>
          <Stack.Screen name="practice/[id]" />
          <Stack.Screen name="mocks" />
          {/* No swipe back during a test. */}
          <Stack.Screen name="mock/[id]" options={{ gestureEnabled: false }} />
          <Stack.Screen name="vocabulary" />
          <Stack.Screen name="tutor" />
          <Stack.Screen name="progress" />
          <Stack.Screen name="feedback" />
        </Stack.Protected>
        <Stack.Protected guard={ready && user?.role === "teacher"}>
          <Stack.Screen name="students" />
          <Stack.Screen name="given-feedback" />
        </Stack.Protected>
        <Stack.Protected guard={ready && user?.role === "admin"}>
          <Stack.Screen name="reviews" />
        </Stack.Protected>
        <Stack.Protected guard={Boolean(user?.role)}>
          <Stack.Screen name="profile" />
          <Stack.Screen name="help" />
        </Stack.Protected>
        <Stack.Protected guard={Boolean(user) && !ready}>
          <Stack.Screen name="waiting" />
        </Stack.Protected>
        <Stack.Protected guard={!user}>
          <Stack.Screen name="welcome" />
          <Stack.Screen name="login" />
          <Stack.Screen name="register" />
        </Stack.Protected>
      </Stack>
    </>
  );
}
