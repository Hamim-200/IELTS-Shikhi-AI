import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { Pause, Play } from "lucide-react-native";
import { Button } from "@/components/ui";
import { clock } from "@/lib/format";

export function AudioButton({ uri, headers, label }: { uri: string; headers?: Record<string, string>; label: string }) {
  const player = useAudioPlayer({ uri, headers });
  const status = useAudioPlayerStatus(player);
  async function toggle() {
    if (status.playing) return player.pause();
    if (status.didJustFinish || (status.duration && status.currentTime >= status.duration - 0.1)) await player.seekTo(0);
    player.play();
  }
  return <Button look="quiet" icon={status.playing ? Pause : Play} label={status.playing || status.currentTime > 0 ? `${clock(status.currentTime)} / ${clock(status.duration || 0)}` : label} onPress={() => void toggle()} />;
}
