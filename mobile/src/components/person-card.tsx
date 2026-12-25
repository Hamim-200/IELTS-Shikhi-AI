import type { ReactNode } from "react";
import { View } from "react-native";
import { Avatar, Card, Tag, Text } from "@/components/ui";
import { formatDate } from "@/lib/format";
import type { Person } from "@/lib/types";

export function PersonCard({ person, children }: { person: Person; children?: ReactNode }) {
  return (
    <Card>
      <View style={{ flexDirection: "row", gap: 13 }}>
        <Avatar name={person.name} image={person.image} size={50} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text kind="title">{person.name}</Text>
          <Text soft size="sm" selectable>{person.email}</Text>
          <Text soft size="sm" selectable>{[person.phone, person.institution].filter(Boolean).join(" · ")}</Text>
          <Text soft size="xs">Joined {formatDate(person.at)}</Text>
        </View>
        <Tag tone={person.role === "teacher" ? "blue" : "plain"} label={person.role === "teacher" ? "Teacher" : "Student"} />
      </View>
      {children}
    </Card>
  );
}
