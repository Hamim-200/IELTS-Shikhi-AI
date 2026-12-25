import { useState } from "react";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Platform, View } from "react-native";
import { router } from "expo-router";
import { CalendarPlus, Sparkles } from "lucide-react-native";
import { ScheduleList } from "@/components/schedule-list";
import { Button, Card, Choices, Empty, Field, Screen, Text, Waiting } from "@/components/ui";
import { act } from "@/lib/api";
import { confirm } from "@/lib/dialogs";
import { eventKinds, formatDateTime } from "@/lib/format";
import type { Course, ScheduleItem } from "@/lib/types";
import { useLoad } from "@/lib/use-load";
import { useTask } from "@/lib/use-task";

type Data = { items: ScheduleItem[]; courses: Course[] };

/** Classes, exams and deadlines. Teachers can add and remove them. */
export function ScheduleScreen({ teacher, back }: { teacher: boolean; back?: boolean }) {
  const { data, error, reload, refresh, refreshing } = useLoad<Data>("/schedule");
  const [adding, setAdding] = useState(false);
  const { run } = useTask();
  const now = Date.now();
  const coming = data?.items.filter((item) => new Date(item.at).getTime() >= now).sort((a, b) => a.at.localeCompare(b.at)) ?? [];
  const past = data?.items.filter((item) => new Date(item.at).getTime() < now).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 10) ?? [];
  const remove = (item: ScheduleItem) => confirm("Remove this?", `"${item.title}" will disappear for your students too.`, "Remove", () => void run(async () => { await act("deleteEvent", [item.id]); await reload(); }));
  return (
    <Screen back={back} title="Schedule" text="Classes, exams and deadlines, in Bangladesh time." refresh={{ refreshing, refresh }}>
      {!data ? <Waiting error={error} retry={reload} /> : data.courses.length === 0 ? <Empty text={teacher ? "The admin hasn't given you a course yet." : "You're not in a course yet. You can use all lessons and practice without one."} /> : (
        <>
          {teacher && (adding ? <AddEvent courses={data.courses} onDone={() => { setAdding(false); void reload(); }} /> : (
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Button style={{ flex: 1 }} icon={CalendarPlus} label="Add" onPress={() => setAdding(true)} />
              <Button style={{ flex: 1 }} look="quiet" icon={Sparkles} label="Plan with AI" onPress={() => router.push({ pathname: "/assistant", params: { tool: "schedule" } })} />
            </View>
          ))}
          <Card title="Coming up">{coming.length ? <ScheduleList items={coming} onRemove={teacher ? remove : undefined} /> : <Text soft>Nothing is planned yet.</Text>}</Card>
          {past.length > 0 && <Card title="Past"><ScheduleList items={past} /></Card>}
        </>
      )}
    </Screen>
  );
}

/** The website reads times as Bangladesh time, "2026-12-24T19:00", whatever the phone is set to. */
export function dhakaInput(date: Date) {
  return new Date(date.getTime() + 6 * 3_600_000).toISOString().slice(0, 16);
}

function AddEvent({ courses, onDone }: { courses: Course[]; onDone: () => void }) {
  const [courseId, setCourseId] = useState(courses[0].id);
  const [kind, setKind] = useState<ScheduleItem["kind"]>("class");
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [at, setAt] = useState(() => new Date(Math.ceil(Date.now() / 3_600_000) * 3_600_000 + 24 * 3_600_000));
  const { busy, run } = useTask();
  return (
    <Card title="Add to the schedule">
      <Text kind="bold" size="sm">Course</Text>
      <Choices label="Course" value={courseId} onChange={setCourseId} options={courses.map((course) => ({ value: course.id, label: course.title }))} />
      <Text kind="bold" size="sm">Type</Text>
      <Choices label="Type" value={kind} onChange={setKind} options={(["class", "exam", "deadline"] as const).map((value) => ({ value, label: eventKinds[value].label }))} />
      <Field label="Title" value={title} onChangeText={setTitle} maxLength={120} />
      <Text kind="bold" size="sm">Date and time</Text>
      <WhenPicker value={at} onChange={setAt} />
      <Field label="Note (room, link or homework)" value={note} onChangeText={setNote} maxLength={500} />
      <View style={{ flexDirection: "row", gap: 10 }}>
        <Button style={{ flex: 1 }} look="quiet" label="Cancel" onPress={onDone} />
        <Button style={{ flex: 1 }} label="Add" busy={busy} disabled={title.trim().length < 3} onPress={() => void run(async () => { await act("addEvent", [{ courseId, kind, title: title.trim(), note: note.trim(), at: dhakaInput(at) }]); onDone(); })} />
      </View>
    </Card>
  );
}

function WhenPicker({ value, onChange }: { value: Date; onChange: (date: Date) => void }) {
  const [open, setOpen] = useState<"date" | "time" | null>(null);
  const picker = (mode: "date" | "time") => <DateTimePicker value={value} mode={mode} timeZoneName="Asia/Dhaka" minimumDate={mode === "date" ? new Date() : undefined} onChange={(_, date) => { if (Platform.OS !== "ios") setOpen(null); if (date) onChange(date); }} />;
  if (Platform.OS === "ios") return <View style={{ flexDirection: "row" }}>{picker("date")}{picker("time")}</View>;
  return (
    <View style={{ gap: 10 }}>
      <Text>{formatDateTime(value.toISOString())}</Text>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <Button small style={{ flex: 1 }} look="quiet" label="Change date" onPress={() => setOpen("date")} />
        <Button small style={{ flex: 1 }} look="quiet" label="Change time" onPress={() => setOpen("time")} />
      </View>
      {open && picker(open)}
    </View>
  );
}
