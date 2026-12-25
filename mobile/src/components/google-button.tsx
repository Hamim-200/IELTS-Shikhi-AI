import { useEffect, useState } from "react";
import { Button } from "@/components/ui";
import { get, siteUrl } from "@/lib/api";
import { useSession } from "@/lib/session";
import type { SiteConfig } from "@/lib/types";

/** Only shown when Google sign-in is switched on for the website, and works from this phone. */
export function GoogleButton({ onError }: { onError: (message: string) => void }) {
  const { signInWithGoogle } = useSession();
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    // Google refuses plain http addresses such as 192.168.0.5, so there it would only fail.
    if (!siteUrl.startsWith("https://")) return;
    get<SiteConfig>("/config").then((config) => setOn(config.google), () => {});
  }, []);
  if (!on) return null;
  async function go() {
    setBusy(true);
    onError("");
    await signInWithGoogle().catch((error: Error) => onError(error.message));
    setBusy(false);
  }
  return <Button look="quiet" label="Continue with Google" busy={busy} onPress={() => void go()} />;
}
