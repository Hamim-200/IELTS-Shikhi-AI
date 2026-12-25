import { Avatar, Card, Empty, Row, Screen, Waiting } from "@/components/ui";
import { plural } from "@/lib/format";
import type { StudentRow } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

export default function Students() {
  const { data, error, reload, refresh, refreshing } = useLoad<{ students: StudentRow[] }>("/students");
  return (
    <Screen back title="My students" refresh={{ refreshing, refresh }}>
      {!data ? <Waiting error={error} retry={reload} /> : data.students.length === 0 ? <Empty text="No students yet. The admin adds students to your courses." /> : (
        <Card>{data.students.map((student, index) => <Row key={student.id} last={index === data.students.length - 1} left={<Avatar name={student.name} image={student.image} />} title={student.name} text={`${plural(student.lessonsDone, "lesson")} · practice ${student.practiceAverage === null ? "not started" : `${student.practiceAverage}%`} · ${plural(student.mocks, "mock test")}`} />)}</Card>
      )}
    </Screen>
  );
}
