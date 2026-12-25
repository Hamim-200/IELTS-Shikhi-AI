import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Pressable, TextInput, View, type FlatListInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SendHorizontal, Square } from "lucide-react-native";
import { Logo } from "@/components/logo";
import { RichText } from "@/components/rich-text";
import { BackButton, Text } from "@/components/ui";
import { chat } from "@/lib/api";
import { font, useColors } from "@/lib/theme";

type Message = { id: number; role: "user" | "assistant"; content: string; failed?: boolean };
const ideas = ["Check my sentence: She don't like coffee.", "Explain present perfect in Bangla", "How is IELTS Writing Task 2 marked?"];

/** Shikhi Buddy, the same AI helper as on the website. */
export default function Tutor() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const list = useRef<FlatListInstance>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [stop, setStop] = useState<AbortController | null>(null);
  const running = useRef<AbortController>(undefined);
  useEffect(() => () => running.current?.abort(), []);

  async function send(content: string) {
    const question = content.trim();
    if (!question || stop) return;
    const controller = new AbortController();
    running.current = controller;
    setStop(controller);
    setText("");
    const id = Date.now();
    const history = [...messages.filter((item) => !item.failed && item.content), { id, role: "user" as const, content: question }];
    setMessages([...history, { id: id + 1, role: "assistant", content: "" }]);
    const update = (change: (old: Message) => Message) => setMessages((all) => all.map((item) => (item.id === id + 1 ? change(item) : item)));
    try {
      await chat(history.slice(-12).map((item) => ({ role: item.role, content: item.content })), (part) => update((old) => ({ ...old, content: old.content + part })), controller.signal);
    } catch (error) {
      if (!controller.signal.aborted) update((old) => ({ ...old, failed: true, content: old.content || (error as Error).message }));
    }
    setStop(null);
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View style={{ flexDirection: "row", alignItems: "center", paddingTop: insets.top + 6, paddingHorizontal: 10, paddingBottom: 8, borderBottomWidth: 1, borderColor: colors.border, backgroundColor: colors.card }}>
        <BackButton color={colors.text} />
        <View style={{ flex: 1 }}><Text kind="title" accessibilityRole="header">Shikhi Buddy</Text><Text soft size="xs">AI helper · Bangla or English</Text></View>
        <Logo small markOnly />
      </View>
      <FlatList
        ref={list}
        data={messages}
        keyExtractor={(item) => String(item.id)}
        onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, gap: 12, flexGrow: 1 }}
        ListEmptyComponent={
          <View style={{ gap: 12 }}>
            <Text size="lg">Ask me about grammar, vocabulary or IELTS. You can write in Bangla or English.</Text>
            {ideas.map((idea) => <Pressable key={idea} onPress={() => void send(idea)} accessibilityRole="button" style={{ borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, borderRadius: 16, padding: 14 }}><Text kind="medium" color={colors.primary}>{idea}</Text></Pressable>)}
          </View>
        }
        renderItem={({ item }) => {
          const mine = item.role === "user";
          return (
            <View style={{ alignSelf: mine ? "flex-end" : "flex-start", maxWidth: "88%", borderRadius: 20, padding: 14, backgroundColor: mine ? colors.primary : item.failed ? colors.redBg : colors.card, borderWidth: mine ? 0 : 1, borderColor: colors.border }}>
              {item.content ? (mine ? <Text color={colors.onPrimary}>{item.content}</Text> : <RichText text={item.content} color={item.failed ? colors.red : undefined} />) : stop ? <ActivityIndicator color={colors.primary} accessibilityLabel="Thinking" /> : <Text soft>Stopped.</Text>}
            </View>
          );
        }}
      />
      <View style={{ padding: 12, paddingBottom: insets.bottom + 10, gap: 6, borderTopWidth: 1, borderColor: colors.border, backgroundColor: colors.card }}>
        <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-end" }}>
          <TextInput value={text} onChangeText={setText} multiline maxLength={2000} placeholder="Ask about IELTS, grammar or English…" placeholderTextColor={colors.soft} accessibilityLabel="Your question" style={{ flex: 1, minHeight: 48, maxHeight: 130, borderRadius: 24, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background, paddingHorizontal: 17, paddingVertical: 12, fontSize: 16, fontFamily: font.body, color: colors.text }} />
          <Pressable onPress={() => (stop ? stop.abort() : void send(text))} accessibilityRole="button" accessibilityLabel={stop ? "Stop" : "Send"} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" }}>{stop ? <Square color={colors.onPrimary} size={18} /> : <SendHorizontal color={colors.onPrimary} size={20} />}</Pressable>
        </View>
        <Text soft size="xs" center>AI can make mistakes. It is not an official IELTS score.</Text>
      </View>
    </KeyboardAvoidingView>
  );
}
