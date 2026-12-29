import { Pressable, ScrollView, View } from "react-native";
import { router } from "expo-router";
import { Bell, CalendarClock, Camera, Flame, Megaphone } from "lucide-react-native";
import { SmallGameCard } from "@/components/games/game-card";
import { ScheduleList } from "@/components/schedule-list";
import { Sky } from "@/components/sky";
import { WorkList } from "@/components/work-list";
import { Avatar, Bar, Button, Card, Note, Row, Screen, Stats, Text, TextButton, Waiting } from "@/components/ui";
import { plural } from "@/lib/format";
import { GAMES } from "@/lib/games/list";
import { useSession } from "@/lib/session";
import { useUnread } from "@/lib/seen";
import { sky, useColors } from "@/lib/theme";
import type { AdminHome, Home, StudentHome, TeacherHome } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

export default function HomeScreen() {
  const { me, refresh: refreshMe } = useSession();
  const { data, error, reload, refreshing, refresh } = useLoad<Home>("/home");
  const unread = useUnread(me?.user.id ?? "", me?.notices ?? []);
  if (!me) return null;
  return (
    <Screen refresh={{ refreshing, refresh: () => void Promise.all([refresh(), refreshMe()]) }}>
      <Header name={me.user.name} image={me.user.image} unread={unread} />
      {me.announcement ? <Note tone="amber" text={me.announcement} /> : null}
      {!data ? <Waiting error={error} retry={reload} /> : data.role === "student" ? <Student data={data} /> : data.role === "teacher" ? <Teacher data={data} /> : <Admin data={data} />}
    </Screen>
  );
}

function Header({ name, image, unread }: { name: string; image: string | null; unread: number }) {
  const colors = useColors();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
      <Pressable onPress={() => router.push("/profile")} accessibilityRole="button" accessibilityLabel="Your profile"><Avatar name={name} image={image} /></Pressable>
      <Text kind="heading" size="xl" style={{ flex: 1 }} numberOfLines={1} accessibilityRole="header">Hi, {name.split(" ")[0]}</Text>
      <Pressable onPress={() => router.push("/notifications")} accessibilityRole="button" accessibilityLabel={unread ? `Notifications, ${unread} new` : "Notifications"} style={{ width: 46, height: 46, borderRadius: 23, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, alignItems: "center", justifyContent: "center" }}>
        <Bell size={21} color={colors.text} />
        {unread > 0 && <View style={{ position: "absolute", top: -2, right: -2, minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 4, backgroundColor: colors.red, alignItems: "center", justifyContent: "center" }}><Text kind="bold" color="#fff" style={{ fontSize: 11, lineHeight: 14 }}>{unread > 9 ? "9+" : unread}</Text></View>}
      </Pressable>
    </View>
  );
}

function Student({ data }: { data: StudentHome }) {
  const { next } = data;
  return (
    <>
      <Sky style={{ borderRadius: 26, padding: 22, gap: 6 }}>
        <Text kind="bold" size="sm" color={sky.gold}>{next ? next.stepLabel : "All done"}</Text>
        <Text kind="heading" size="xl" color="#fff">{next?.title ?? "You've finished every open lesson"}</Text>
        {next && <Text color={sky.soft}>{next.titleBn}</Text>}
        <View style={{ marginTop: 14, gap: 8 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text size="sm" color={sky.soft}>{data.track === "basic" ? "Basic English" : "Path to IELTS"}</Text>
            <Text kind="bold" size="sm" color="#fff">{data.trackPercent}%</Text>
          </View>
          <Bar value={data.trackPercent} label="Track progress" color={sky.gold} />
        </View>
        <Button look="gold" style={{ marginTop: 16 }} label={next ? "Start lesson" : "Go to practice"} onPress={() => (next ? router.push(`/lesson/${next.id}`) : router.push("/practice"))} />
      </Sky>
      <PlayRow />
      <Card title={`Level ${data.level.level} · ${data.level.title}`} action={{ label: "Rewards", onPress: () => router.push("/rewards") }}>
        <Bar value={data.level.percent} label="Progress to the next level" />
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text soft size="sm">{data.level.current} / {data.level.needed} XP</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}><Flame size={16} color={sky.gold} /><Text kind="bold" size="sm">{plural(data.streak, "day")} streak</Text></View>
        </View>
      </Card>
      <Stats items={[
        { label: "Lessons finished", value: data.lessonsDone, hint: `of ${data.lessonsTotal}` },
        { label: "Practice average", value: data.practiceAverage === null ? "–" : `${data.practiceAverage}%`, hint: plural(data.practiceCount, "set") },
      ]} />
      <Card title="Coming up" action={{ label: "Schedule", onPress: () => router.push("/schedule") }}>
        {data.upcoming.length ? <ScheduleList items={data.upcoming} /> : <Text soft>No classes or deadlines planned.</Text>}
      </Card>
    </>
  );
}

/** The four games, to pull sideways. */
function PlayRow() {
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text kind="title" size="lg" accessibilityRole="header">Play and learn</Text>
        <TextButton label="All games" onPress={() => router.push("/games")} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -18 }} contentContainerStyle={{ gap: 12, paddingHorizontal: 18 }}>
        {GAMES.map((game) => <SmallGameCard key={game.id} game={game} />)}
      </ScrollView>
    </View>
  );
}

function Teacher({ data }: { data: TeacherHome }) {
  return (
    <>
      <Stats items={[{ label: "Homework waiting", value: data.waitingCount }, { label: "Students", value: data.students }, { label: "Active courses", value: data.courses }]} />
      <Sky style={{ borderRadius: 26, padding: 20, gap: 12 }}>
        <Text kind="title" size="lg" color="#fff">What can the AI take off your list?</Text>
        <Button look="gold" icon={Camera} label="Check homework" onPress={() => router.push("/assistant")} />
        <Button look="quiet" icon={CalendarClock} label="Plan an exam or class" onPress={() => router.push({ pathname: "/assistant", params: { tool: "schedule" } })} />
      </Sky>
      <Card title="Review next" action={{ label: "See all", onPress: () => router.push("/submissions") }}>
        {data.waiting.length ? <WorkList items={data.waiting} /> : <Text soft>Nothing is waiting for you.</Text>}
      </Card>
      <Card title="Coming up" action={{ label: "Schedule", onPress: () => router.push("/calendar") }}>
        {data.upcoming.length ? <ScheduleList items={data.upcoming} /> : <Text soft>No classes or deadlines planned.</Text>}
      </Card>
    </>
  );
}

function Admin({ data }: { data: AdminHome }) {
  return (
    <>
      <Card title="Needs you">
        <Row title={data.pending ? `${plural(data.pending, "account")} to approve` : "No accounts to approve"} onPress={() => router.push("/approvals")} />
        <Row last title={data.openTickets ? `${plural(data.openTickets, "message")} to answer` : "No messages to answer"} onPress={() => router.push("/tickets")} />
      </Card>
      <Stats items={[
        { label: "Students", value: data.students, hint: `${data.active} active in 14 days` },
        { label: "Teachers", value: data.teachers },
        { label: "Active plans", value: data.plans },
        { label: "Work waiting", value: data.waiting, hint: "for a teacher" },
      ]} />
      <Button look="quiet" icon={Megaphone} label="Change the announcement" onPress={() => router.push({ pathname: "/web", params: { path: "/dashboard/site-settings", title: "Site settings" } })} />
    </>
  );
}
