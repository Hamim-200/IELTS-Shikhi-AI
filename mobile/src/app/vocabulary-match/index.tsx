import { StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { GameHome, LevelPicker, PlayerStats, Section, SIDE } from "@/components/games/game-home";
import { Quilt } from "@/components/games/patch";
import { Text } from "@/components/ui";
import { motifAt, MOTIFS, THREADS } from "@/lib/games/motifs";
import { sky } from "@/lib/theme";
import type { VocabMatchHome } from "@/lib/types";

export default function VocabularyMatch() {
  return (
    <GameHome<VocabMatchHome> game="vocabulary-match" title="Vocabulary Match" text="Pull a thread from each word to its partner. Five words make one patch, and the patches make your own quilt." aside={<HowItWorks />}>
      {(data) => (
        <>
          <Section title="Choose your level" text="New to English? Start with A1.">
            <PlayerStats stats={data} />
            <LevelPicker game="vocabulary-match" levels={data.levels} unit="words" start="Sew" />
          </Section>
          <Section title="Your quilt" text={quiltText(data.quilt.length)}><Quilt patches={data.quilt} margin={2 * SIDE} /></Section>
        </>
      )}
    </GameHome>
  );
}

function quiltText(count: number) {
  if (!count) return `Match your first five words to sew the ${motifAt(0).name.toLowerCase()} patch.`;
  const finished = Math.floor(count / MOTIFS.length);
  return `${((count - 1) % MOTIFS.length) + 1} of ${MOTIFS.length} patches. Next: ${motifAt(count).name.toLowerCase()}. A set with no mistakes gets a gold edge.${finished ? ` Finished quilts: ${finished}.` : ""}`;
}

const pairs = [{ word: "big", partner: "large", row: 1 }, { word: "book", partner: "বই", row: 2 }, { word: "begin", partner: "start", row: 0 }];
const HIGH = 50;
const GAP = 10;
/** Three sewn pairs, to show how the game works. */
function HowItWorks() {
  const right = [...pairs.keys()].sort((a, b) => pairs[a].row - pairs[b].row);
  const height = 3 * HIGH + 2 * GAP;
  const middle = (row: number) => HIGH / 2 + row * (HIGH + GAP);
  const cloth = (i: number, text: string) => <View key={i} style={[styles.cloth, { backgroundColor: THREADS[i] }]}><View style={styles.stitch} /><Text kind="bold" size="lg" color={sky.navy}>{text}</Text></View>;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel="Examples: big and large, book and বই, begin and start, joined with thread" style={{ flexDirection: "row", borderRadius: 20, backgroundColor: "#0b5154", padding: 14 }}>
      <View style={{ flex: 1, gap: GAP }}>{pairs.map((pair, i) => cloth(i, pair.word))}</View>
      <Svg width={64} height={height}>{pairs.map((pair, i) => <Path key={pair.word} d={`M0 ${middle(i)}C32 ${middle(i)} 32 ${middle(pair.row)} 64 ${middle(pair.row)}`} fill="none" stroke={THREADS[i]} strokeWidth={4.5} strokeDasharray="10 8" strokeLinecap="round" />)}</Svg>
      <View style={{ flex: 1, gap: GAP }}>{right.map((i) => cloth(i, pairs[i].partner))}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  cloth: { height: HIGH, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  stitch: { position: "absolute", inset: 4, borderRadius: 8, borderWidth: 1.5, borderStyle: "dashed", borderColor: "rgba(16,28,61,0.3)" },
});
