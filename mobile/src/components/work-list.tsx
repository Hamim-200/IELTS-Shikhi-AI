import { router } from "expo-router";
import { Mic, PenLine } from "lucide-react-native";
import { Row, Tag } from "@/components/ui";
import { formatDateTime } from "@/lib/format";
import type { WorkRow } from "@/lib/types";

/** Writing and speaking that students sent. Students see their own, without a name. */
export function WorkList({ items, own }: { items: WorkRow[]; own?: boolean }) {
  return items.map((item, index) => (
    <Row
      key={item.id}
      last={index === items.length - 1}
      icon={item.skill === "speaking" ? Mic : PenLine}
      title={own ? item.title : item.student}
      text={own ? formatDateTime(item.at) : `${item.title} · ${formatDateTime(item.at)}`}
      onPress={() => router.push(`/work/${item.id}`)}
      right={own ? <Tag tone={item.status === "reviewed" ? "green" : "amber"} label={item.status === "reviewed" ? "Feedback ready" : "Waiting"} /> : undefined}
    />
  ));
}
