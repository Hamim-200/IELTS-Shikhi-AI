import { useState } from "react";
import { View } from "react-native";
import { UserCheck } from "lucide-react-native";
import { PersonCard } from "@/components/person-card";
import { Button, Choices, Empty, Screen, Waiting } from "@/components/ui";
import { act } from "@/lib/api";
import { confirm } from "@/lib/dialogs";
import type { Person, Status } from "@/lib/types";
import { useLoad } from "@/lib/use-load";
import { useTask } from "@/lib/use-task";

const names: Record<Status, string> = { pending: "Waiting", approved: "Approved", rejected: "Rejected" };

export default function Approvals() {
  const [status, setStatus] = useState<Status>("pending");
  const { data, error, reload, refresh, refreshing } = useLoad<{ people: Person[]; counts: Record<Status, number>; status: Status }>(`/approvals?status=${status}`);
  const { busy, run } = useTask();
  const set = (person: Person, next: "approved" | "rejected") => void run(async () => { await act("setUserStatus", [person.id, next]); await reload(); });
  return (
    <Screen title="Approvals" text="New students and teachers wait here. They get an email when you approve them." refresh={{ refreshing, refresh }}>
      <Choices label="Show" value={status} onChange={setStatus} options={(Object.keys(names) as Status[]).map((value) => ({ value, label: `${names[value]}${data ? ` (${data.counts[value]})` : ""}` }))} />
      {!data || data.status !== status ? <Waiting error={error} retry={reload} /> : data.people.length === 0 ? <Empty icon={UserCheck} text={status === "pending" ? "Nobody is waiting." : "Nobody here."} /> : data.people.map((person) => (
        <PersonCard key={person.id} person={person}>
          <View style={{ flexDirection: "row", gap: 10 }}>
            {status !== "rejected" && <Button small style={{ flex: 1 }} look="danger" label="Reject" disabled={busy} onPress={() => confirm(`Reject ${person.name}?`, "They can't use the website or the app until you approve them.", "Reject", () => set(person, "rejected"))} />}
            {status !== "approved" && <Button small style={{ flex: 1 }} label="Approve" disabled={busy} onPress={() => set(person, "approved")} />}
          </View>
        </PersonCard>
      ))}
    </Screen>
  );
}
