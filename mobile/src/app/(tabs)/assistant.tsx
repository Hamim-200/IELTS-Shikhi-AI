import { useEffect, useState } from "react";
import { Share, View } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { Image } from "expo-image";
import { Camera, ImageIcon, Share2, Sparkles, Table2 } from "lucide-react-native";
import { Corrections } from "@/components/corrections";
import { Button, Card, Choices, Field, Note, Row, Screen, Tag, Text, TextButton } from "@/components/ui";
import { act } from "@/lib/api";
import { tell } from "@/lib/dialogs";
import { eventKinds, formatDateTime } from "@/lib/format";
import { draftComment } from "@/lib/homework";
import { homeworkPhoto } from "@/lib/photo";
import type { HomeworkDraft, PlanItem } from "@/lib/types";
import { useTask } from "@/lib/use-task";

type Tool = "homework" | "schedule";

/** The teacher's AI helper. It only prepares drafts: nothing is saved or sent before the teacher confirms. */
export default function Assistant() {
  const params = useLocalSearchParams<{ tool?: Tool }>();
  const [tool, setTool] = useState<Tool>("homework");
  useEffect(() => {
    if (params.tool) setTool(params.tool);
  }, [params.tool]);
  return (
    <Screen title="AI assistant" text="It prepares, you decide.">
      <Choices label="Tool" value={tool} onChange={setTool} options={[{ value: "homework", label: "Check homework" }, { value: "schedule", label: "Plan the schedule" }]} />
      {tool === "homework" ? <Homework /> : <Plan />}
      <Card><Row last icon={Table2} title="Fill in an Excel sheet" text="Opens the website's sheet tool" onPress={() => router.push({ pathname: "/web", params: { path: "/dashboard/assistant?tool=sheet", title: "Excel sheets" } })} /></Card>
    </Screen>
  );
}

function Homework() {
  const [skill, setSkill] = useState<"writing" | "speaking" | "other">("writing");
  const [task, setTask] = useState("");
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState<{ uri: string; data: string } | null>(null);
  const [draft, setDraft] = useState<HomeworkDraft | null>(null);
  const { busy, run } = useTask();
  const take = (from: "camera" | "library") => void run(async () => {
    const picked = await homeworkPhoto(from);
    if (picked) setPhoto(picked);
  });
  if (draft) {
    return (
      <>
        <Card title="Feedback draft">
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>{draft.scores.map((item) => <Tag key={item.label} tone="blue" label={`${item.label} ${item.band.toFixed(1)}`} />)}</View>
          <Text selectable>{draft.comment}</Text>
          <Button icon={Share2} label="Copy or share" onPress={() => void Share.share({ message: draftComment(draft) })} />
        </Card>
        {draft.corrections.length > 0 && <Card title="Corrections"><Corrections items={draft.corrections} /></Card>}
        {draft.studentText ? <Card title="What the AI read"><Text soft>{draft.studentText}</Text></Card> : null}
        <Note tone="amber" text="The AI can be wrong. Check it before you give it to the student." />
        <Button look="quiet" label="Check another one" onPress={() => { setDraft(null); setText(""); setPhoto(null); }} />
      </>
    );
  }
  return (
    <Card>
      <Choices label="Kind of homework" value={skill} onChange={setSkill} options={[{ value: "writing", label: "IELTS writing" }, { value: "speaking", label: "Speaking notes" }, { value: "other", label: "Other homework" }]} />
      <Field label="The task (optional)" value={task} onChangeText={setTask} multiline maxLength={3000} />
      {photo ? (
        <View style={{ gap: 8 }}>
          <Image source={photo.uri} style={{ width: "100%", height: 260, borderRadius: 16 }} contentFit="contain" accessibilityLabel="The homework photo" />
          <TextButton label="Remove the photo" onPress={() => setPhoto(null)} />
        </View>
      ) : (
        <>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Button style={{ flex: 1 }} look="quiet" icon={Camera} label="Camera" onPress={() => take("camera")} />
            <Button style={{ flex: 1 }} look="quiet" icon={ImageIcon} label="Gallery" onPress={() => take("library")} />
          </View>
          <Field tall label="Or paste the homework" value={text} onChangeText={setText} maxLength={12000} />
        </>
      )}
      <Button icon={Sparkles} busy={busy} disabled={!photo && text.trim().length < 10} label={busy ? "Reading the homework…" : "Check it"} onPress={() => void run(async () => setDraft((await act<{ draft: HomeworkDraft }>("checkHomework", [{ skill, task, text: photo ? "" : text, image: photo ? { mimeType: "image/jpeg", data: photo.data } : undefined }], { slow: true })).draft))} />
      <Text soft size="sm">The homework isn't stored.</Text>
    </Card>
  );
}

function Plan() {
  const [request, setRequest] = useState("");
  const [plan, setPlan] = useState<{ items: PlanItem[]; message: string } | null>(null);
  const { busy, run } = useTask();
  const change = (index: number, values: Partial<PlanItem>) => setPlan((old) => old && { ...old, items: old.items.map((item, i) => (i === index ? { ...item, ...values } : item)) });
  return (
    <>
      <Card>
        <Field tall label="What do you want to plan?" placeholder="For example: a reading mock test next Sunday at 7 pm for my IELTS batch" value={request} onChangeText={setRequest} maxLength={1500} />
        <Button icon={Sparkles} busy={busy} disabled={request.trim().length < 5} label="Make a plan" onPress={() => void run(async () => setPlan(await act<{ items: PlanItem[]; message: string }>("planSchedule", [request], { slow: true })))} />
      </Card>
      {plan?.message ? <Note tone="amber" text={plan.message} /> : null}
      {plan?.items.map((item, index) => (
        <Card key={index} title={eventKinds[item.kind].label} action={{ label: "Remove", onPress: () => setPlan({ ...plan, items: plan.items.filter((_, i) => i !== index) }) }}>
          <Field label="Title" value={item.title} onChangeText={(title) => change(index, { title })} />
          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 3 }}><Field label="Date" value={item.date} onChangeText={(date) => change(index, { date })} /></View>
            <View style={{ flex: 2 }}><Field label="Time" value={item.time} onChangeText={(time) => change(index, { time })} /></View>
          </View>
          <Text soft size="sm">{Number.isNaN(Date.parse(`${item.date}T${item.time}:00+06:00`)) ? "Write the date as 2026-12-31 and the time as 19:00." : formatDateTime(`${item.date}T${item.time}:00+06:00`)}</Text>
          <Field label="Note" value={item.note} onChangeText={(note) => change(index, { note })} />
        </Card>
      ))}
      {plan && plan.items.length > 0 && <Button busy={busy} label={`Add ${plan.items.length === 1 ? "it" : `all ${plan.items.length}`} to the schedule`} onPress={() => void run(async () => { const { message } = await act("saveSchedule", [plan.items]); setPlan(null); setRequest(""); tell(message ?? "Added", "Your students get a notification."); })} />}
    </>
  );
}
