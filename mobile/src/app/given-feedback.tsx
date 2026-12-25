import { WorkList } from "@/components/work-list";
import { Card, Empty, Screen, Waiting } from "@/components/ui";
import type { WorkRow } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

export default function GivenFeedback() {
  const { data, error, reload, refresh, refreshing } = useLoad<{ work: WorkRow[] }>("/given-feedback");
  return (
    <Screen back title="Feedback you've given" refresh={{ refreshing, refresh }}>
      {!data ? <Waiting error={error} retry={reload} /> : data.work.length ? <Card><WorkList items={data.work} /></Card> : <Empty text="Your feedback appears here after you send it." />}
    </Screen>
  );
}
