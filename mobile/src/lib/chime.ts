import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAudioPlayer, type AudioPlayer } from "expo-audio";
import { useSyncExternalStore } from "react";
import done from "../../assets/sounds/done.wav";
import right from "../../assets/sounds/right.wav";
import tap from "../../assets/sounds/tap.wav";
import wrong from "../../assets/sounds/wrong.wav";
import { buzz, hush, sayBoth } from "@/lib/voice";

// The small sounds of the games, the same tunes as on the website. The player's choice (on or off) stays on this phone.

const KEY = "game-sound";
const files = { tap, right, wrong, done };
type Tune = keyof typeof files;
const players: Partial<Record<Tune, AudioPlayer>> = {};

let on = true;
const listeners = new Set<() => void>();
const tellAll = () => listeners.forEach((listener) => listener());
void AsyncStorage.getItem(KEY)
  .then((value) => {
    on = value !== "off";
    tellAll();
  })
  .catch(() => {});

export function setSound(value: boolean) {
  on = value;
  if (!value) hush();
  tellAll();
  void AsyncStorage.setItem(KEY, value ? "on" : "off").catch(() => {});
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
export const useSound = () => useSyncExternalStore(subscribe, () => on, () => true);

/** Plays a tune and vibrates. lift makes it higher, one half-tone per step, for right answers in a row. */
export function chime(name: Tune, lift = 0) {
  buzz(name === "done" ? "right" : name);
  if (!on) return;
  try {
    const player = (players[name] ??= createAudioPlayer(files[name]));
    player.shouldCorrectPitch = false;
    player.setPlaybackRate(Math.min(2, 2 ** (lift / 12)));
    void player.seekTo(0).catch(() => {});
    player.play();
  } catch {
    // No sound on this phone. The game works without it.
  }
}

/** Reads a word that the player just got right. Stays silent when the game sounds are off. */
export const readAloud = (text: string, bangla = "") => {
  if (on) sayBoth(text, bangla, true);
};
