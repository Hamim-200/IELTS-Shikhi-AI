import { useState } from "react";
import { PersonCard } from "@/components/person-card";
import { Choices, Empty, Field, Screen, Tag, Waiting } from "@/components/ui";
import type { Person } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

export default function People() {
  const { data, error, reload, refresh, refreshing } = useLoad<{ people: Person[] }>("/people");
  const [role, setRole] = useState<"student" | "teacher">("student");
  const [query, setQuery] = useState("");
  const words = query.trim().toLowerCase();
  const shown = data?.people.filter((person) => person.role === role && `${person.name} ${person.email} ${person.institution}`.toLowerCase().includes(words)) ?? [];
  return (
    <Screen title="People" refresh={{ refreshing, refresh }}>
      <Choices label="Show" value={role} onChange={setRole} options={[{ value: "student", label: "Students" }, { value: "teacher", label: "Teachers" }]} />
      <Field label="Search" placeholder="Name, email or institution" value={query} onChangeText={setQuery} autoCapitalize="none" />
      {!data ? <Waiting error={error} retry={reload} /> : shown.length ? shown.map((person) => <PersonCard key={person.id} person={person}><Tag tone={person.status === "approved" ? "green" : person.status === "pending" ? "amber" : "red"} label={person.status[0].toUpperCase() + person.status.slice(1)} /></PersonCard>) : <Empty text="Nobody found." />}
    </Screen>
  );
}
