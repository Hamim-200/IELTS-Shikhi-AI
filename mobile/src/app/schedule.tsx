import { ScheduleScreen } from "@/components/schedule-screen";
import { useUser } from "@/lib/session";

export default function Schedule() {
  return <ScheduleScreen back teacher={useUser()?.role === "teacher"} />;
}
