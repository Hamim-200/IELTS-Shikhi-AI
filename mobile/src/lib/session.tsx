import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import * as Crypto from "expo-crypto";
import * as WebBrowser from "expo-web-browser";
import { act, authPost, get, loadSite, loadToken, saveToken, siteUrl, whenSignedOut } from "@/lib/api";
import type { Me } from "@/lib/types";

// Who is signed in. Every screen reads it with useSession().

type State = { phase: "loading" } | { phase: "setup" } | { phase: "out" } | { phase: "offline"; error: string } | { phase: "in"; me: Me };
type Register = { name: string; email: string; password: string; role: "student" | "teacher"; phone: string; institution: string };

type Session = {
  state: State;
  me: Me | null;
  refresh: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (values: Register) => Promise<void>;
  signInWithGoogle: () => Promise<boolean>;
  signOut: () => Promise<void>;
};
const Context = createContext<Session | null>(null);
const REDIRECT = "ieltsshikhi://signed-in";

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ phase: "loading" });

  const refresh = useCallback(async () => {
    if (!(await loadSite())) return setState({ phase: "setup" });
    if (!(await loadToken())) return setState({ phase: "out" });
    try {
      setState({ phase: "in", me: await get<Me>("/me") });
    } catch (error) {
      // An ended session already moved us to "out". Without internet, keep the token and offer to try again.
      setState((old) => (old.phase === "out" || old.phase === "in" ? old : { phase: "offline", error: (error as Error).message }));
    }
  }, []);

  useEffect(() => {
    whenSignedOut(() => setState({ phase: "out" }));
    void refresh();
  }, [refresh]);

  const value = useMemo<Session>(
    () => ({
      state,
      me: state.phase === "in" ? state.me : null,
      refresh,
      async signIn(email, password) {
        await authPost("/sign-in/email", { email: email.trim().toLowerCase(), password });
        await refresh();
      },
      async signUp(values) {
        await authPost("/sign-up/email", { ...values, email: values.email.trim().toLowerCase() });
        await refresh();
      },
      /** Google only allows sign-in in the phone's real browser, which then hands a one-time code back to the app. */
      async signInWithGoogle() {
        const verifier = Crypto.randomUUID() + Crypto.randomUUID();
        const challenge = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, verifier);
        const result = await WebBrowser.openAuthSessionAsync(`${siteUrl}/api/mobile/google?challenge=${challenge}`, REDIRECT);
        if (result.type !== "success") return false;
        const code = new URL(result.url).searchParams.get("code");
        if (!code) throw new Error("Google sign-in didn't finish. Please try again.");
        const { token } = await act<{ token: string }>("redeemCode", [code, verifier]);
        await saveToken(token);
        await refresh();
        return true;
      },
      async signOut() {
        await authPost("/sign-out", {}).catch(() => {}); // Offline: still sign out on this phone.
        await saveToken(null);
        setState({ phase: "out" });
      },
    }),
    [state, refresh],
  );
  return <Context value={value}>{children}</Context>;
}

export function useSession() {
  const session = use(Context);
  if (!session) throw new Error("useSession needs SessionProvider");
  return session;
}
/** For screens that only open after sign-in. */
export function useUser() {
  const { me } = useSession();
  return me?.user ?? null;
}
