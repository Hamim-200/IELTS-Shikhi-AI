import { useState } from "react";
import { WorkList } from "@/components/work-list";
import { Card, Choices, Empty, Screen, Waiting } from "@/components/ui";
import type { WorkRow } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

export default function Submissions() {
  const { data, error, reload, refresh, refreshing } = useLoad<{ waiting: WorkRow[]; reviewed: WorkRow[] }>("/submissions");
  const [show, setShow] = useState<"waiting" | "reviewed">("waiting");
  const items = data?.[show] ?? [];
  return (
    <Screen title="Homework" text="Writing and speaking from your students. The oldest comes first." refresh={{ refreshing, refresh }}>
      <Choices label="Show" value={show} onChange={setShow} options={[{ value: "waiting", label: `Waiting${data ? ` (${data.waiting.length})` : ""}` }, { value: "reviewed", label: "Reviewed" }]} />
      {!data ? <Waiting error={error} retry={reload} /> : items.length ? <Card><WorkList items={items} /></Card> : <Empty text={show === "waiting" ? "Nothing is waiting for you." : "You haven't reviewed any work yet."} />}
    </Screen>
  );
}
