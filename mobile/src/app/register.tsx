import { useState } from "react";
import { router } from "expo-router";
import { TermsBox } from "@/components/terms";
import { Button, Choices, Field, Note, Screen, Text, TextButton } from "@/components/ui";
import { useSession } from "@/lib/session";
import { checkAccount, checkProfile, type Errors } from "@/lib/validate";

export default function Register() {
  const { signUp } = useSession();
  const [role, setRole] = useState<"student" | "teacher">("student");
  const [values, setValues] = useState({ name: "", email: "", phone: "", institution: "", password: "", again: "" });
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const field = (key: keyof typeof values) => ({ value: values[key], error: errors[key], onChangeText: (text: string) => setValues((old) => ({ ...old, [key]: text })) });

  async function submit() {
    const found: Errors = { ...checkProfile(values), ...checkAccount(values) };
    if (values.again !== values.password) found.again = "Passwords do not match.";
    if (!terms) found.terms = "Please agree before you create an account.";
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await signUp({ role, name: values.name.trim(), email: values.email, phone: values.phone.trim(), institution: values.institution.trim(), password: values.password });
    } catch (error) {
      setErrors({ form: (error as Error).message });
      setBusy(false);
    }
  }
  return (
    <Screen back title="Create your account" text="The admin checks every new account before it opens.">
      <Text kind="bold" size="sm">I am a</Text>
      <Choices label="I am a" value={role} onChange={setRole} options={[{ value: "student", label: "Student" }, { value: "teacher", label: "Teacher" }]} />
      <Field label="Full name" autoComplete="name" textContentType="name" {...field("name")} />
      <Field label="Email" keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="username" {...field("email")} />
      <Field label="Contact number" keyboardType="phone-pad" autoComplete="tel" placeholder="01712345678" {...field("phone")} />
      <Field label="Institution" placeholder="School, college or university" {...field("institution")} />
      <Field label="Password" hint="At least 8 characters, with a letter and a number." secureTextEntry autoCapitalize="none" autoComplete="new-password" textContentType="newPassword" {...field("password")} />
      <Field label="Password again" secureTextEntry autoCapitalize="none" autoComplete="new-password" textContentType="newPassword" {...field("again")} />
      <TermsBox checked={terms} onChange={setTerms} error={errors.terms} />
      {errors.form ? <Note tone="red" text={errors.form} /> : null}
      <Button label="Create account" onPress={() => void submit()} busy={busy} />
      <TextButton label="Already have an account? Log in" onPress={() => router.replace("/login")} />
    </Screen>
  );
}
