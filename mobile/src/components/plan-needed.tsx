import { router } from "expo-router";
import { Lock } from "lucide-react-native";
import { Button, Empty, Screen } from "@/components/ui";

export function PlanNeeded({ title, what }: { title: string; what: string }) {
  return (
    <Screen back title={title}>
      <Empty icon={Lock} text={`${what} is part of a paid plan. Everything marked "Free" is open to you.`}>
        <Button label="See plans" onPress={() => router.push({ pathname: "/web", params: { path: "/pricing", title: "Plans" } })} />
      </Empty>
    </Screen>
  );
}
