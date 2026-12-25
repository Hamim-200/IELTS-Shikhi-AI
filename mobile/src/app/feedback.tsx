import { WorkList } from "@/components/work-list";
import { Card, Empty, Screen, Waiting } from "@/components/ui";
import type { WorkRow } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

export default function Feedback() {
  const { data, error, reload, refresh, refreshing } = useLoad<{ work: WorkRow[] }>("/feedback");
  return (
    <Screen back title="Teacher feedback" text="The writing and speaking you sent." refresh={{ refreshing, refresh }}>
      {!data ? <Waiting error={error} retry={reload} /> : data.work.length ? <Card><WorkList items={data.work} own /></Card> : <Empty text="You haven't sent any writing or speaking yet. Open Practice to start." />}
    </Screen>
  );
}
