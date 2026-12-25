import { useState } from "react";
import { Button, Field, Note, Screen } from "@/components/ui";
import { saveSite } from "@/lib/api";

// Only in apps built for testing, without EXPO_PUBLIC_SITE_URL. Students never see it.

export function SiteAddress({ onDone }: { onDone: () => void }) {
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save() {
    setBusy(true);
    setError("");
    try {
      await saveSite(address);
      onDone();
    } catch {
      setError("The website doesn't answer at this address. Check that it's running and that the phone uses the same Wi-Fi.");
      setBusy(false);
    }
  }
  return (
    <Screen title="Where is your website?" text="This is a test version of the app. Type the address of the computer that runs the website. The phone must use the same Wi-Fi.">
      <Field label="Website address" value={address} onChangeText={setAddress} placeholder="192.168.0.5:3000" autoCapitalize="none" autoCorrect={false} keyboardType="url" />
      {error ? <Note tone="red" text={error} /> : null}
      <Button label="Connect" busy={busy} disabled={address.trim().length < 4} onPress={() => void save()} />
    </Screen>
  );
}
