import { useEffect, useState } from "react";
import { Bell, BellDot } from "lucide-react-native";
import { Card, Empty, Row, Screen, Waiting } from "@/components/ui";
import { formatDateTime } from "@/lib/format";
import { openPath } from "@/lib/open-path";
import { getSeen, setSeen } from "@/lib/seen";
import { useUser } from "@/lib/session";
import type { Notice } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

export default function Notifications() {
  const user = useUser();
  const [seen, setOld] = useState<string[] | null>(null);
  const { data, error, reload, refresh, refreshing } = useLoad<{ items: Notice[] }>("/notifications");
  useEffect(() => {
    if (!data || !user) return;
    // On this visit they still look new.
    void getSeen(user.id).then((old) => {
      setOld((first) => first ?? old);
      return setSeen(user.id, data.items.map((item) => item.id));
    });
  }, [data, user]);
  return (
    <Screen back title="Notifications" refresh={{ refreshing, refresh }}>
      {!data ? <Waiting error={error} retry={reload} /> : data.items.length === 0 ? <Empty icon={Bell} text="Nothing new." /> : (
        <Card>
          {data.items.map((item, index) => <Row key={item.id} last={index === data.items.length - 1} icon={!seen || seen.includes(item.id) ? Bell : BellDot} title={item.title} text={[item.body, item.date && formatDateTime(item.date)].filter(Boolean).join("\n")} onPress={item.href ? () => openPath(item.href!, user?.role ?? null) : undefined} />)}
        </Card>
      )}
    </Screen>
  );
}
