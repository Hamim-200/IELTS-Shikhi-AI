import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { GameHome, LevelPicker, PlayerStats, Section, SIDE } from "@/components/games/game-home";
import { Town } from "@/components/games/town";
import { Text } from "@/components/ui";
import { buildingAt, BUILDINGS } from "@/lib/games/town";
import { sky } from "@/lib/theme";
import type { SentenceBuilderHome } from "@/lib/types";

export default function SentenceBuilder() {
  return (
    <GameHome<SentenceBuilderHome> game="sentence-builder" title="Sentence Builder" text="Stack word bricks into sentences. Every sentence is one floor, and every five floors add a building to your town." aside={<HowItWorks />}>
      {(data) => (
        <>
          <Section title="Choose your level" text="New to English? Start with A1.">
            <PlayerStats stats={data} />
            <LevelPicker game="sentence-builder" levels={data.levels} unit="patterns" start="Build" />
          </Section>
          <Section title="Your town" text={townText(data.town.length)}><Town town={data.town} margin={2 * SIDE} /></Section>
        </>
      )}
    </GameHome>
  );
}

function townText(count: number) {
  if (!count) return `Build your first five sentences to put up the ${buildingAt(0).name.toLowerCase()}.`;
  const finished = Math.floor(count / BUILDINGS.length);
  return `${((count - 1) % BUILDINGS.length) + 1} of ${BUILDINGS.length} buildings. Next: ${buildingAt(count).name.toLowerCase()}. Five sentences with no mistakes earn a gold flag.${finished ? ` Finished towns: ${finished}.` : ""}`;
}

/** A small wall of bricks, to show how the game works. */
function HowItWorks() {
  const brick = (text: string, turn = "0deg") => <View style={[styles.brick, { transform: [{ rotate: turn }] }]}><Text kind="bold" size="lg" color="#fff">{text}</Text></View>;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel="Example: the bricks She, drinks and tea. make the sentence She drinks tea. The brick drink is left over." style={{ borderRadius: 20, overflow: "hidden", padding: 18, gap: 14 }}>
      <LinearGradient colors={["#a9d8ff", "#ffe1ea"]} style={StyleSheet.absoluteFill} />
      <Text kind="bold" size="lg" color={sky.navy} center>সে চা পান করে।</Text>
      <View style={styles.wall}>
        {brick("She")}
        {brick("drinks")}
        <View style={styles.slot}><Text kind="bold" size="lg" color="rgba(16,28,61,0.7)">3</Text></View>
      </View>
      <View style={{ flexDirection: "row", justifyContent: "center", gap: 14 }}>
        {brick("tea.", "-6deg")}
        {brick("drink", "3deg")}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wall: { flexDirection: "row", justifyContent: "center", gap: 6, padding: 12, borderRadius: 12, borderBottomWidth: 8, borderColor: "#b9b4cc", backgroundColor: "rgba(255,255,255,0.7)" },
  brick: { height: 46, borderRadius: 7, paddingHorizontal: 15, justifyContent: "center", backgroundColor: "#c4432a", boxShadow: "inset 0px 2px 0px rgba(255,255,255,0.25), 0px 5px 0px #7f2514" },
  slot: { height: 46, borderRadius: 7, paddingHorizontal: 17, justifyContent: "center", borderWidth: 2, borderStyle: "dashed", borderColor: "rgba(16,28,61,0.5)" },
});
