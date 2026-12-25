import { View } from "react-native";
import { Star } from "lucide-react-native";
import { Button, Card, Empty, Screen, Tag, Text, Waiting } from "@/components/ui";
import { act } from "@/lib/api";
import { sky } from "@/lib/theme";
import type { SiteReview } from "@/lib/types";
import { useLoad } from "@/lib/use-load";
import { useTask } from "@/lib/use-task";

export default function Reviews() {
  const { data, error, reload, refresh, refreshing } = useLoad<{ reviews: SiteReview[] }>("/reviews");
  const { busy, run } = useTask();
  const set = (id: string, status: "approved" | "rejected") => void run(async () => { await act("reviewStatus", [id, status]); await reload(); });
  return (
    <Screen back title="Student reviews" text="Approved reviews appear on the website's homepage." refresh={{ refreshing, refresh }}>
      {!data ? <Waiting error={error} retry={reload} /> : data.reviews.length === 0 ? <Empty text="No reviews yet." /> : data.reviews.map((review) => (
        <Card key={review.id} title={review.name}>
          <View style={{ flexDirection: "row", gap: 3 }} accessible accessibilityLabel={`${review.rating} of 5 stars`}>{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={18} color={sky.gold} fill={star <= review.rating ? sky.gold : "transparent"} />)}</View>
          <Text>{review.text}</Text>
          <Text soft size="sm">{review.goal}</Text>
          <Tag tone={review.status === "approved" ? "green" : review.status === "pending" ? "amber" : "plain"} label={review.status === "approved" ? "On the homepage" : review.status === "pending" ? "New" : "Hidden"} />
          <View style={{ flexDirection: "row", gap: 10 }}>
            {review.status !== "rejected" && <Button small look="quiet" style={{ flex: 1 }} label="Hide" disabled={busy} onPress={() => set(review.id, "rejected")} />}
            {review.status !== "approved" && <Button small style={{ flex: 1 }} label="Approve" disabled={busy} onPress={() => set(review.id, "approved")} />}
          </View>
        </Card>
      ))}
    </Screen>
  );
}
