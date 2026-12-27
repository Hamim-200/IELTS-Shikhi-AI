"use client";

import { useSyncExternalStore } from "react";
import { banglaRecording } from "@/lib/bangla-voice";

// Small sounds and the reading voice for lessons. Both come from the browser. Only the Bangla of the games is
// recorded, because most devices have no Bangla voice.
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
  if (!value) hush();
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

let clip: HTMLAudioElement | null = null; // One player for all recordings: iPhones let it speak by itself after its first tap.
let turn = 0; // Goes up with every new sound, so an older one knows that it has to stay quiet.

/** Stops the reading voice. */
export function hush() {
  turn++;
  window.speechSynthesis?.cancel();
  clip?.pause();
}

/** Says a word or sentence, and after it the text in `then`, mostly its Bangla. The learner asked for it, so it also works when the small sounds are off. Bangla without a recording is read only when this device has a Bangla voice. */
export function say(text: string, then = "", rate = 0.9) {
  hush();
  const mine = turn;
  const next = () => {
    if (then && mine === turn) say(then);
  };
  const recording = banglaRecording(text);
  if (!recording) {
    const later = banglaRecording(then);
    if (later) {
      // Loads the second text now, and counts as the tap that an iPhone wants.
      clip ??= new Audio();
      clip.src = later;
      clip.play().catch(() => {});
      clip.pause();
    }
    return speak(text, rate, next);
  }
  clip ??= new Audio();
  clip.src = recording;
  clip.onended = next;
  clip.play().catch(() => {
    if (mine === turn) speak(text, rate, next);
  });
}

function speak(text: string, rate: number, onEnd: () => void) {
  const synth = window.speechSynthesis;
  if (!synth) return onEnd();
  const bangla = /[\u0980-\u09FF]/.test(text);
  const voices = synth.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith(bangla ? "bn" : "en"));
  if (bangla && !voices.length) return onEnd();
  // Short pieces: Chrome stops long ones after about 15 seconds.
  const pieces = (text.match(/[^.!?]+[.!?]*/g) ?? [text]).filter((piece) => piece.trim());
  pieces.forEach((piece, i) => {
    const utterance = new SpeechSynthesisUtterance(piece.trim());
    utterance.lang = bangla ? "bn-BD" : "en-GB";
    // Voices stored on the computer first: they work offline.
    utterance.voice = voices.find((voice) => voice.localService) ?? voices[0] ?? null;
    utterance.rate = rate;
    if (i === pieces.length - 1) utterance.onend = onEnd;
    synth.speak(utterance);
  });
}
