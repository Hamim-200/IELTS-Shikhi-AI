import { View } from "react-native";
import { Row, Tag, Text, TextButton } from "@/components/ui";
import { eventKinds, formatDateTime } from "@/lib/format";
import type { ScheduleItem } from "@/lib/types";

export function ScheduleList({ items, onRemove }: { items: ScheduleItem[]; onRemove?: (item: ScheduleItem) => void }) {
  return items.map((item, index) => (
    <Row key={item.id} last={index === items.length - 1} title={item.title} text={`${formatDateTime(item.at)} · ${item.course}`} right={<View style={{ alignItems: "flex-end", gap: 8 }}><Tag tone={eventKinds[item.kind].tone} label={eventKinds[item.kind].label} />{onRemove && <TextButton label="Remove" onPress={() => onRemove(item)} />}</View>}>
      {item.note ? <Text size="sm">{item.note}</Text> : null}
    </Row>
  ));
}
