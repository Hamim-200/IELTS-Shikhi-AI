import { View } from "react-native";
import { GameCard } from "@/components/games/game-card";
import { GameFrame } from "@/components/games/game-home";
import { GAMES } from "@/lib/games/list";

export default function Games() {
  return (
    <GameFrame title="Learn English by playing" text="Short games that train the small skills IELTS checks: spelling, vocabulary, grammar and speed.">
      <View style={{ gap: 16 }}>{GAMES.map((game) => <GameCard key={game.id} game={game} />)}</View>
    </GameFrame>
  );
}
