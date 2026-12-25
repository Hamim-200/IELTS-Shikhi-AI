import { useState } from "react";
import { router } from "expo-router";
import { Button, Field, Note, Screen, TextButton } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { useSession } from "@/lib/session";

export default function Login() {
  const { signIn } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!email.trim() || !password) return setError("Enter your email and password.");
    setBusy(true);
    setError("");
    try {
      await signIn(email, password);
    } catch (problem) {
      setError(problem instanceof ApiError && problem.status === 401 ? "The email or password isn't right." : (problem as Error).message);
      setBusy(false);
    }
  }
  return (
    <Screen back title="Welcome back" text="Use the same account as on the website.">
      <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="username" returnKeyType="next" />
      <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" autoComplete="current-password" textContentType="password" returnKeyType="go" onSubmitEditing={() => void submit()} />
      {error ? <Note tone="red" text={error} /> : null}
      <Button label="Log in" onPress={() => void submit()} busy={busy} />
      <TextButton label="New here? Create an account" onPress={() => router.replace("/register")} />
    </Screen>
  );
}
