import { useRef, useState } from "react";
import { ActivityIndicator, BackHandler, View } from "react-native";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { Logo } from "@/components/logo";
import { BackButton, Text, Waiting } from "@/components/ui";
import { authHeaders, siteUrl } from "@/lib/api";
import { useColors } from "@/lib/theme";

// A page of the website inside the app, already signed in. Used for the big teacher and admin forms.

const STRIPE = /^https:\/\/([a-z0-9-]+\.)*stripe\.com(\/|$)/;

export default function WebPage() {
  const { path = "/dashboard", title } = useLocalSearchParams<{ path: string; title: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const view = useRef<WebView<object>>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [failed, setFailed] = useState(false);
  // The Android back button goes back inside the page first.
  useFocusEffect(() => {
    const handler = BackHandler.addEventListener("hardwareBackPress", () => {
      if (canGoBack) view.current?.goBack();
      return canGoBack;
    });
    return () => handler.remove();
  });
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingBottom: insets.bottom }}>
      <View style={{ flexDirection: "row", alignItems: "center", paddingTop: insets.top + 4, paddingHorizontal: 10, borderBottomWidth: 1, borderColor: colors.border, backgroundColor: colors.card }}>
        <BackButton color={colors.text} />
        <Text kind="title" style={{ flex: 1 }} numberOfLines={1} accessibilityRole="header">{title}</Text>
        <Logo small markOnly />
      </View>
      {failed ? <Waiting error={{ message: "This page didn't open. Check your internet and try again." }} retry={() => setFailed(false)} /> : (
        <WebView<object>
          ref={view}
          // The website checks the token, signs this view in and then opens the page.
          source={{ uri: `${siteUrl}/api/mobile/open?to=${encodeURIComponent(path)}`, headers: authHeaders() }}
          originWhitelist={["http://*", "https://*"]}
          onShouldStartLoadWithRequest={({ url, isTopFrame }) => {
            if (!isTopFrame || url === "about:blank" || url === siteUrl || url.startsWith(`${siteUrl}/`) || STRIPE.test(url)) return true;
            void WebBrowser.openBrowserAsync(url);
            return false;
          }}
          onNavigationStateChange={(state) => setCanGoBack(state.canGoBack)}
          onError={() => setFailed(true)}
          startInLoadingState
          renderLoading={() => <ActivityIndicator size="large" color={colors.primary} style={{ position: "absolute", top: 80, alignSelf: "center" }} />}
          allowsBackForwardNavigationGestures
          incognito
          style={{ backgroundColor: colors.background }}
        />
      )}
    </View>
  );
}
