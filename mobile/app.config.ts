import type { ConfigContext, ExpoConfig } from "expo/config";

// The settings are in app.json. Android refuses plain http addresses in finished apps, which is right for the real app.
// Only a test build without an https website address may use http, for example http://192.168.0.5:3000.
export default ({ config }: ConfigContext): ExpoConfig => {
  const secure = process.env.EXPO_PUBLIC_SITE_URL?.startsWith("https://");
  return {
    ...(config as ExpoConfig),
    plugins: [...(config.plugins ?? []), ["expo-build-properties", { android: { usesCleartextTraffic: !secure } }]],
  };
};
