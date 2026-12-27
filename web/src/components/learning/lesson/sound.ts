"use client";

import { useSyncExternalStore } from "react";

// Small sounds and the reading voice for lessons. Both come from the browser, so there are no audio files.
// The learner's choice (sound on or off) is remembered on this device.

const KEY = "lesson-sound";
const listeners = new Set<() => void>();
let on: boolean | null = null;

function isOn() {
  if (on === null) {
    try {
      on = localStorage.getItem(KEY) !== "off";
    } catch {
      on = true;
    }
  }
  return on;
}

export function setSound(value: boolean) {
  on = value;
  try {
    localStorage.setItem(KEY, value ? "on" : "off");
  } catch {}
  if (!value) window.speechSynthesis?.cancel();
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
export const useSound = () => useSyncExternalStore(subscribe, isOn, () => true);

let audio: AudioContext | null = null;
const tunes = { tap: [520], right: [523, 784], wrong: [220, 175], done: [523, 659, 784, 1047] };

/** lift makes the tune higher, one half-tone per step. A game can use it for right answers in a row. */
export function chime(name: keyof typeof tunes, lift = 0) {
  if (!isOn()) return;
  try {
    audio ??= new AudioContext();
    void audio.resume();
    const start = audio.currentTime;
    tunes[name].forEach((pitch, index) => {
      const at = start + index * 0.11;
      const tone = audio!.createOscillator();
      const volume = audio!.createGain();
      tone.type = "sine";
      tone.frequency.value = pitch * 2 ** (lift / 12);
      volume.gain.setValueAtTime(0.0001, at);
      volume.gain.exponentialRampToValueAtTime(name === "tap" ? 0.03 : 0.08, at + 0.015);
      volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.24);
      tone.connect(volume).connect(audio!.destination);
      tone.start(at);
      tone.stop(at + 0.26);
    });
  } catch {
    // No sound on this device. The lesson works without it.
  }
}

/** Says an English word or sentence. The learner asked for it, so it also works when the small sounds are off. */
export function say(text: string) {
  const synth = window.speechSynthesis;
  if (!synth) return;
  synth.cancel();
  // Short pieces: Chrome stops long ones after about 15 seconds.
  for (const piece of text.match(/[^.!?]+[.!?]*/g) ?? [text]) {
    if (!piece.trim()) continue;
    const utterance = new SpeechSynthesisUtterance(piece.trim());
    utterance.lang = "en-GB";
    const voices = synth.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith("en"));
    // Voices stored on the computer first: they work offline.
    utterance.voice = voices.find((voice) => voice.localService) ?? voices[0] ?? null;
    utterance.rate = 0.9;
    synth.speak(utterance);
  }
}
