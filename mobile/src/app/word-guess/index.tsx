import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text as NativeText, useWindowDimensions, View } from "react-native";
import { router } from "expo-router";
import { useReducedMotion } from "react-native-reanimated";
import { BOARD, FlapBoard } from "@/components/games/flap-board";
import { Stamp } from "@/components/games/flight";
import { GameHome, LevelBar, PlayerStats, Section, SIDE } from "@/components/games/game-home";
import { Text } from "@/components/ui";
import { CITIES, flightRoute } from "@/lib/games/route";
import { levelNames } from "@/lib/games/words";
import { font, sky, useColors } from "@/lib/theme";
import type { WordGuessHome } from "@/lib/types";

export default function WordGuess() {
  return (
    <GameHome<WordGuessHome> game="word-guess" title="Word Guess" text="Learn five words and fly to the next city. Guess each word, build it, write it and learn a synonym." aside={<StepBoard />}>
      {(data) => (
        <>
          <Departures data={data} />
          <Passport flights={data.flights} />
        </>
      )}
    </GameHome>
  );
}

const steps = [
  { board: "guess", text: "Find the word from its Bangla meaning" },
  { board: "build", text: "Put the mixed letters in order" },
  { board: "write", text: "Write it by yourself" },
  { board: "learn", text: "Get a synonym" },
];
/** Shows the four steps of a word once, then the player can turn the board to any step. */
function StepBoard() {
  const [now, setNow] = useState(0);
  const [touched, setTouched] = useState(false);
  const still = useReducedMotion();
  useEffect(() => {
    if (touched || still || now === steps.length - 1) return;
    const timer = setTimeout(() => setNow(now + 1), 2200);
    return () => clearTimeout(timer);
  }, [now, touched, still]);
  return (
    <View style={{ gap: 10 }}>
      <FlapBoard roll flaps={[...steps[now].board].map((letter) => ({ letter }))} />
      <View style={{ flexDirection: "row", justifyContent: "center", gap: 4 }}>
        {steps.map((step, i) => (
          <Pressable key={step.board} onPress={() => { setTouched(true); setNow(i); }} accessibilityRole="button" accessibilityState={{ selected: i === now }} style={[styles.step, i === now && { backgroundColor: "#fff" }]}>
            <Text kind="bold" size="sm" color={i === now ? sky.navy : sky.soft}>{step.board[0].toUpperCase() + step.board.slice(1)}</Text>
          </Pressable>
        ))}
      </View>
      <Text color="rgba(255,255,255,0.88)" center>{steps[now].text}</Text>
    </View>
  );
}

/** The levels as a departures board. */
function Departures({ data }: { data: WordGuessHome }) {
  const { from, to } = flightRoute(data.flights);
  return (
    <View style={{ borderRadius: 26, overflow: "hidden", backgroundColor: sky.navy, borderWidth: 1, borderColor: sky.line }}>
      <View style={{ padding: 18, gap: 8 }}>
        <Text kind="heading" size="xl" color="#fff" accessibilityRole="header">{from.name} to {to.name}</Text>
        <Text color={sky.soft}>Choose a level to take off. New to English? Start with A1.</Text>
        <PlayerStats stats={data} color="#fff" />
      </View>
      {data.levels.map(({ level, total, done, open }) => (
        <Pressable key={level} onPress={() => router.push(`/word-guess/${level}`)} accessibilityRole="button" accessibilityLabel={`${open ? "Continue" : "Fly"} ${level}, ${levelNames[level]}, ${done} of ${total} words`} style={({ pressed }) => [styles.row, pressed && { backgroundColor: sky.glass }]}>
          <View style={{ flexDirection: "row", gap: 3 }}>
            {[...level].map((letter) => (
              <View key={letter} style={styles.flap}>
                <NativeText allowFontScaling={false} style={{ fontFamily: font.accent, fontSize: 29, lineHeight: 44, color: BOARD.amber }}>{letter}</NativeText>
                <View style={styles.hinge} />
              </View>
            ))}
          </View>
          <View style={{ flex: 1, gap: 5 }}>
            <Text kind="bold" color="#fff">{levelNames[level]}</Text>
            <LevelBar done={done} total={total} back="rgba(255,255,255,0.15)" />
            <Text size="sm" color={sky.soft}>{done} of {total} words</Text>
          </View>
          <View style={styles.fly}><Text kind="bold" size="sm" color={sky.navy}>{open ? "Continue" : "Fly"}</Text></View>
        </Pressable>
      ))}
    </View>
  );
}

function Passport({ flights }: { flights: number }) {
  const colors = useColors();
  const size = Math.floor((Math.min(useWindowDimensions().width, 720) - 2 * SIDE - 3 * 10) / 4);
  const visited = Math.min(flights, CITIES.length - 1);
  const { to } = flightRoute(flights);
  const inks = [colors.primary, colors.onTint, colors.green];
  const turns = ["-12deg", "6deg", "-3deg"];
  return (
    <Section title="Your passport" text={visited === 0 ? `Finish your first session to get the ${to.name} stamp.` : `${visited} of ${CITIES.length - 1} stamps. Next stop: ${to.name}.`}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {CITIES.slice(1).map((city, i) => (
          <View key={city.code} accessible accessibilityLabel={`${city.name}, ${i < visited ? "visited" : "not visited yet"}`}>
            {i < visited ? <Stamp city={city} size={size} color={inks[i % 3]} style={{ transform: [{ rotate: turns[i % 3] }] }} /> : <Stamp city={city} size={size} color={i === visited ? colors.amber : colors.soft} dashed={i === visited} style={i === visited ? undefined : { opacity: 0.4 }} />}
          </View>
        ))}
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  step: { flex: 1, maxWidth: 96, minHeight: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  row: { flexDirection: "row", alignItems: "center", gap: 13, paddingHorizontal: 16, paddingVertical: 13, borderTopWidth: 1, borderColor: "rgba(255,255,255,0.1)" },
  flap: { width: 32, height: 44, borderRadius: 6, backgroundColor: BOARD.tile, alignItems: "center" },
  hinge: { position: "absolute", left: 0, right: 0, top: 21, height: 2, backgroundColor: BOARD.back },
  fly: { minHeight: 44, borderRadius: 22, paddingHorizontal: 17, backgroundColor: sky.gold, alignItems: "center", justifyContent: "center" },
});
