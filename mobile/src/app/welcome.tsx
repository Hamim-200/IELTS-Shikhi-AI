import { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Flight, Sky } from "@/components/sky";
import { Logo } from "@/components/logo";
import { GoogleButton } from "@/components/google-button";
import { Button, Note, Text, TextButton } from "@/components/ui";
import { forgetSite, siteWasTyped } from "@/lib/api";
import { useSession } from "@/lib/session";
import { sky } from "@/lib/theme";

export default function Welcome() {
  const insets = useSafeAreaInsets();
  const { refresh } = useSession();
  const [error, setError] = useState("");
  return (
    <Sky style={{ flex: 1 }}>
      <StatusBar style="light" />
      <View style={{ flex: 1, padding: 24, paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24, justifyContent: "space-between", width: "100%", maxWidth: 520, alignSelf: "center" }}>
        <Logo light />
        <View style={{ gap: 20 }}>
          <Flight />
          <Text kind="heading" color="#fff" style={{ fontSize: 38, lineHeight: 45 }} accessibilityRole="header">From your first letter to your IELTS test</Text>
          <Text color={sky.soft} size="lg">Short lessons in Bangla and English, practice for all four skills, and feedback from your teacher.</Text>
        </View>
        <View style={{ gap: 12 }}>
          {error ? <Note tone="red" text={error} /> : null}
          <Button look="gold" label="Create an account" onPress={() => router.push("/register")} />
          <Button look="quiet" label="Log in" onPress={() => router.push("/login")} />
          <GoogleButton onError={setError} />
          {siteWasTyped() && <TextButton color={sky.softBlue} label="Change the website's address" onPress={() => void forgetSite().then(refresh)} />}
        </View>
      </View>
    </Sky>
  );
}
