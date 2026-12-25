import { Tabs } from "expo-router";
import { CalendarDays, ClipboardCheck, House, LayoutGrid, LifeBuoy, Route, ShieldCheck, Sparkles, Target, Trophy, Users, type LucideIcon } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useUser } from "@/lib/session";
import { font, useColors } from "@/lib/theme";
import type { Role } from "@/lib/types";

// The tab bar. Each role has its own five tabs; the others stay hidden.
const tabs: { name: string; title: string; icon: LucideIcon; roles: Role[] }[] = [
  { name: "index", title: "Home", icon: House, roles: ["student", "teacher", "admin"] },
  { name: "learn", title: "Learn", icon: Route, roles: ["student"] },
  { name: "practice", title: "Practice", icon: Target, roles: ["student"] },
  { name: "rewards", title: "Rewards", icon: Trophy, roles: ["student"] },
  { name: "submissions", title: "Homework", icon: ClipboardCheck, roles: ["teacher"] },
  { name: "assistant", title: "AI", icon: Sparkles, roles: ["teacher"] },
  { name: "calendar", title: "Schedule", icon: CalendarDays, roles: ["teacher"] },
  { name: "approvals", title: "Approvals", icon: ShieldCheck, roles: ["admin"] },
  { name: "people", title: "People", icon: Users, roles: ["admin"] },
  { name: "tickets", title: "Messages", icon: LifeBuoy, roles: ["admin"] },
  { name: "more", title: "More", icon: LayoutGrid, roles: ["student", "teacher", "admin"] },
];

export default function TabsLayout() {
  const role = useUser()?.role ?? "student";
  const colors = useColors();
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.primary, tabBarInactiveTintColor: colors.soft, tabBarLabelStyle: { fontFamily: font.bold, fontSize: 11, lineHeight: 15 }, tabBarStyle: { height: 60 + bottom, paddingTop: 4, backgroundColor: colors.card, borderTopColor: colors.border } }}>
      {tabs.map(({ name, title, icon: Icon, roles }) => (
        <Tabs.Protected key={name} guard={roles.includes(role)}>
          <Tabs.Screen name={name} options={{ title, tabBarIcon: ({ color, focused }) => <Icon size={23} color={color as string} strokeWidth={focused ? 2.5 : 2} /> }} />
        </Tabs.Protected>
      ))}
    </Tabs>
  );
}
