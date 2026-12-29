import { Pressable, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { ArrowUpRight } from "lucide-react-native";
import Svg, { Circle, G, Path, Rect, Text as SvgText } from "react-native-svg";
import { Text } from "@/components/ui";
import { font, sky } from "@/lib/theme";
import type { Game, GameId } from "@/lib/games/list";

/** One big game card: soft colours, the title, and a faint line drawing behind it, like on the website. */
export function GameCard({ game }: { game: Game }) {
  return (
    <Pressable onPress={() => router.push(game.path)} accessibilityRole="button" accessibilityLabel={`${game.title}. ${game.subtitle}`} style={({ pressed }) => [styles.card, { minHeight: 220, justifyContent: "flex-end", padding: 22 }, pressed && styles.pressed]}>
      <LinearGradient colors={game.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={{ position: "absolute", right: -28, bottom: -24 }}><GameArt id={game.id} color={game.art} width={230} /></View>
      <View style={styles.top}>
        <View style={{ borderRadius: 20, backgroundColor: "#047857", paddingHorizontal: 12, paddingVertical: 4 }}><Text kind="bold" size="xs" color="#fff">Play now</Text></View>
        <View style={styles.arrow}><ArrowUpRight size={20} color={sky.navy} /></View>
      </View>
      <View style={{ gap: 6, paddingTop: 54 }}>
        <Text kind="heading" color={game.accent} style={{ fontSize: 29, lineHeight: 36 }}>{game.title}</Text>
        <Text kind="bold" color={sky.navy}>{game.subtitle}</Text>
        <Text size="sm" color="rgba(16,28,61,0.8)">Helps with: {game.benefit}</Text>
      </View>
    </Pressable>
  );
}

/** The small card for the row on the home screen. */
export function SmallGameCard({ game }: { game: Game }) {
  return (
    <Pressable onPress={() => router.push(game.path)} accessibilityRole="button" style={({ pressed }) => [styles.card, { width: 168, height: 126, justifyContent: "flex-end", padding: 14 }, pressed && styles.pressed]}>
      <LinearGradient colors={game.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={{ position: "absolute", right: -14, top: 8 }}><GameArt id={game.id} color={game.art} width={120} /></View>
      <Text kind="heading" size="lg" color={game.accent}>{game.title}</Text>
    </Pressable>
  );
}

const line = { fill: "none", strokeWidth: 5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
/** The website's line drawings (web/src/components/games/game-art.tsx). */
function GameArt({ id, color, width }: { id: GameId; color: string; width: number }) {
  const pen = { ...line, stroke: color };
  const [w, h] = { typing: [240, 150], "word-guess": [226, 140], "vocab-match": [240, 160], "sentence-builder": [240, 150] }[id];
  return <Svg width={width} height={(width * h) / w} viewBox={`0 0 ${w} ${h}`}>{drawings[id](pen, color)}</Svg>;
}
type Pen = typeof line & { stroke: string };
const drawings: Record<GameId, (pen: Pen, color: string) => React.ReactNode> = {
  typing: (pen) => (
    <>
      <Rect x={6} y={6} width={228} height={138} rx={20} {...pen} />
      {[[26, 22, 7], [56, 36, 6], [86, 22, 7]].map(([y, start, keys]) => Array.from({ length: keys }, (_, i) => <Rect key={`${y}-${i}`} x={start + i * 29} y={y} width={20} height={18} rx={5} {...pen} />))}
      <Rect x={64} y={114} width={112} height={16} rx={6} {...pen} />
    </>
  ),
  "word-guess": (pen, color) =>
    Array.from({ length: 15 }, (_, i) => {
      const x = 6 + (i % 5) * 44;
      const row = Math.floor(i / 5);
      return (
        <G key={i}>
          <Rect x={x} y={6 + row * 44} width={36} height={36} rx={8} {...pen} strokeDasharray={row === 2 ? "6 7" : undefined} />
          {"WORD"[i] && <SvgText x={x + 18} y={33} textAnchor="middle" fontSize={24} fontFamily={font.heading} fill={color}>{"WORD"[i]}</SvgText>}
        </G>
      );
    }),
  "vocab-match": (pen, color) => {
    const ys = [22, 80, 138];
    return (
      <>
        {ys.map((y) => <G key={y}><Rect x={6} y={y - 15} width={72} height={30} rx={15} {...pen} /><Rect x={162} y={y - 15} width={72} height={30} rx={15} {...pen} /><Path d={`M22 ${y}h34M178 ${y}h28`} {...pen} /></G>)}
        {[[0, 1], [1, 2], [2, 0]].map(([from, to]) => <G key={from}><Path d={`M86 ${ys[from]}C120 ${ys[from]} 120 ${ys[to]} 154 ${ys[to]}`} {...pen} /><Circle cx={86} cy={ys[from]} r={4} fill={color} /><Circle cx={154} cy={ys[to]} r={4} fill={color} /></G>)}
      </>
    );
  },
  "sentence-builder": (pen) => (
    <>
      {[[6, 112, 72], [86, 112, 56], [150, 112, 84], [30, 70, 92], [130, 70, 58]].map(([x, y, w]) => <G key={`${x}-${y}`}><Rect x={x} y={y} width={w} height={32} rx={8} {...pen} /><Path d={`M${x + 14} ${y + 16}h${w - 28}`} {...pen} /></G>)}
      <Rect x={196} y={70} width={38} height={32} rx={8} {...pen} strokeDasharray="6 7" />
      <G transform="rotate(-10 120 26)"><Rect x={84} y={10} width={64} height={32} rx={8} {...pen} /><Path d="M98 26h36" {...pen} /></G>
      <Path d="M160 22C190 18 212 34 214 58" {...pen} strokeDasharray="2 9" />
      <Path d="M206 52l8 8 7-9" {...pen} />
    </>
  ),
};

const styles = StyleSheet.create({
  card: { borderRadius: 28, overflow: "hidden" },
  pressed: { opacity: 0.88, transform: [{ scale: 0.985 }] },
  top: { position: "absolute", left: 20, right: 18, top: 18, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  arrow: { width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.75)", alignItems: "center", justifyContent: "center" },
});
