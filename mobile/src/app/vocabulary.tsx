import { useState } from "react";
import { Pressable, View } from "react-native";
import { Check, RotateCcw, Volume2 } from "lucide-react-native";
import Animated, { FadeInRight } from "react-native-reanimated";
import { Bar, Button, Card, Empty, Row, Screen, Text, Waiting } from "@/components/ui";
import { act } from "@/lib/api";
import { tellError } from "@/lib/dialogs";
import { percent, plural } from "@/lib/format";
import { sky } from "@/lib/theme";
import type { Word, WordDeck } from "@/lib/types";
import { useLoad } from "@/lib/use-load";
import { buzz, say } from "@/lib/voice";

const ROUND = 12;

export default function Vocabulary() {
  const { data, error, reload, refresh, refreshing } = useLoad<{ decks: WordDeck[] }>("/vocabulary");
  const [round, setRound] = useState<Word[] | null>(null);
  if (round) return <Review words={round} onClose={() => { setRound(null); void reload(); }} />;
  const all = data?.decks.flatMap((deck) => deck.words) ?? [];
  const due = all.filter((word) => word.box !== null && word.due);
  /** Words to repeat first, then new ones. */
  const pick = (words: Word[]) => [...words.filter((word) => word.box !== null && word.due), ...words.filter((word) => word.box === null), ...words.filter((word) => word.box !== null && !word.due)].slice(0, ROUND);
  return (
    <Screen back title="Vocabulary" text="Words you know come back later. Words you forget come back today." refresh={{ refreshing, refresh }}>
      {!data ? <Waiting error={error} retry={reload} /> : all.length === 0 ? <Empty text="No words yet." /> : (
        <>
          <Card title={due.length ? `${plural(due.length, "word")} to repeat today` : "Nothing to repeat today"}>
            <Button label={due.length ? "Repeat now" : "Learn new words"} onPress={() => setRound(pick(due.length ? due : all))} />
          </Card>
          <Card title="Word lists">
            {data.decks.map((deck, index) => {
              const seen = deck.words.filter((word) => word.box !== null).length;
              return <Row key={deck.id} last={index === data.decks.length - 1} title={deck.title} text={`${deck.titleBn}\n${seen} of ${plural(deck.words.length, "word")} started`} onPress={() => setRound(pick(deck.words))}><View style={{ paddingTop: 6 }}><Bar value={percent(seen, deck.words.length)} label={`${deck.title} progress`} /></View></Row>;
            })}
          </Card>
        </>
      )}
    </Screen>
  );
}

function Review({ words, onClose }: { words: Word[]; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [known, setKnown] = useState(0);
  const word = words[index];
  function answer(yes: boolean) {
    buzz(yes ? "right" : "tap");
    act("reviewWord", [word.id, yes]).catch(tellError);
    if (yes) setKnown(known + 1);
    setOpen(false);
    setIndex(index + 1);
  }
  if (!word) return <Screen title="Round finished" text={`You knew ${known} of ${plural(words.length, "word")}.`}><Button label="Back to my words" onPress={onClose} /></Screen>;
  return (
    <Screen
      title={`${index + 1} of ${words.length}`}
      footer={open ? <View style={{ flexDirection: "row", gap: 12 }}><Button style={{ flex: 1 }} look="quiet" icon={RotateCcw} label="Not yet" onPress={() => answer(false)} /><Button style={{ flex: 1 }} icon={Check} label="I know it" onPress={() => answer(true)} /></View> : <Button label="Show the meaning" onPress={() => setOpen(true)} />}
    >
      <Bar value={percent(index, words.length)} label="Round progress" />
      <Animated.View key={word.id} entering={FadeInRight.duration(220)}>
        <Pressable onPress={() => setOpen(true)} accessibilityRole="button" accessibilityLabel={open ? `${word.word}: ${word.meaningBn}` : word.word} style={{ minHeight: 330, borderRadius: 28, backgroundColor: sky.navy, padding: 26, alignItems: "center", justifyContent: "center", gap: 14 }}>
          <Text kind="heading" color="#fff" center style={{ fontSize: 36, lineHeight: 44 }}>{word.word}</Text>
          <Text color={sky.soft} size="sm">{word.type}</Text>
          <Pressable onPress={() => say(word.word)} accessibilityRole="button" accessibilityLabel={`Hear ${word.word}`} style={{ width: 48, height: 48, borderRadius: 24, borderWidth: 1, borderColor: sky.line, alignItems: "center", justifyContent: "center" }}><Volume2 color="#fff" size={21} /></Pressable>
          {open && (
            <>
              <Text kind="title" size="xl" color={sky.gold} center>{word.meaningBn}</Text>
              {word.meaning ? <Text color="#fff" center>{word.meaning}</Text> : null}
              {word.example ? <Text color={sky.soft} center>{word.example}</Text> : null}
            </>
          )}
        </Pressable>
      </Animated.View>
      <Button look="quiet" small label="Stop here" onPress={onClose} />
    </Screen>
  );
}
