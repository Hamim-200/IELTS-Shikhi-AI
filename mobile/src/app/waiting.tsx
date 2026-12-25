import { useState } from "react";
import { router } from "expo-router";
import { Clock3, LifeBuoy, LogOut, RefreshCw, UserRound, XCircle } from "lucide-react-native";
import { TermsBox } from "@/components/terms";
import { Button, Card, Choices, Empty, Field, Row, Screen, Text } from "@/components/ui";
import { act } from "@/lib/api";
import { useSession } from "@/lib/session";
import { useTask } from "@/lib/use-task";
import { checkProfile, type Errors } from "@/lib/validate";

// For accounts that can't use the app yet: no role after Google sign-in, waiting for the admin, or rejected.
export default function Waiting() {
  const { me, refresh, signOut } = useSession();
  const { busy, run } = useTask();
  const user = me?.user;
  if (!user) return null;
  if (!user.role) return <CompleteProfile name={user.name} />;
  const rejected = user.status === "rejected";
  return (
    <Screen title={`Hi, ${user.name.split(" ")[0]}`}>
      <Empty icon={rejected ? XCircle : Clock3} text={rejected ? "The admin didn't approve this account. Send a message if you think that's a mistake." : "Your account is waiting for the admin. You'll get an email when it's approved, and then everything opens here."}>
        <Button small icon={RefreshCw} label="Check again" busy={busy} onPress={() => void run(refresh)} />
      </Empty>
      <Card>
        <Row icon={UserRound} title="Profile" onPress={() => router.push("/profile")} />
        <Row icon={LifeBuoy} title="Help & support" onPress={() => router.push("/help")} />
        <Row last icon={LogOut} title="Log out" onPress={() => void signOut()} />
      </Card>
    </Screen>
  );
}

function CompleteProfile({ name }: { name: string }) {
  const { refresh, signOut } = useSession();
  const { busy, run } = useTask();
  const [role, setRole] = useState<"student" | "teacher">("student");
  const [phone, setPhone] = useState("");
  const [institution, setInstitution] = useState("");
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  function submit() {
    const found = checkProfile({ name, phone, institution });
    delete found.name;
    if (!terms) found.terms = "Please agree before you continue.";
    setErrors(found);
    if (Object.keys(found).length) return;
    void run(async () => {
      await act("completeProfile", [{ role, phone: phone.trim(), institution: institution.trim(), acceptTerms: true }]);
      await refresh();
    });
  }
  return (
    <Screen title="Complete your profile" text={`Hi, ${name.split(" ")[0]}. We need a few more details.`}>
      <Text kind="bold" size="sm">I am a</Text>
      <Choices label="I am a" value={role} onChange={setRole} options={[{ value: "student", label: "Student" }, { value: "teacher", label: "Teacher" }]} />
      <Field label="Contact number" keyboardType="phone-pad" value={phone} onChangeText={setPhone} error={errors.phone} />
      <Field label="Institution" value={institution} onChangeText={setInstitution} error={errors.institution} />
      <TermsBox checked={terms} onChange={setTerms} error={errors.terms} />
      <Button label="Save and continue" busy={busy} onPress={submit} />
      <Button look="quiet" label="Log out" onPress={() => void signOut()} />
    </Screen>
  );
}
