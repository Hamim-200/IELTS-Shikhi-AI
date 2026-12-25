import { setAudioModeAsync } from "expo-audio";
import * as Haptics from "expo-haptics";
import * as Speech from "expo-speech";
import { tell } from "@/lib/dialogs";
import { isBangla } from "@/lib/format";

// Reads text aloud with the phone's own voices.

/** The first voice language this phone has, in our order. Undefined when it has none of them. */
async function findLanguage(wanted: string[]) {
  const voices = await Speech.getAvailableVoicesAsync().catch(() => []);
  if (!voices.length) return wanted[0]; // Some phones don't list their voices. Then just try.
  const has = new Set(voices.map((voice) => voice.language.replace("_", "-").toLowerCase()));
  return wanted.find((language) => has.has(language.toLowerCase()));
}

// Goes up with every new sound, so an older one knows that it has to stay quiet.
let turn = 0;
let whenCut: (() => void) | null = null; // Tells the button of a cut-off sound to reset.
const START_MS = 6_000;

type Line = { text: string; languages: string[]; pitch?: number; onDone: () => void; onFail: () => void };
async function speak(line: Line, mine: number) {
  let waiting: ReturnType<typeof setTimeout> | undefined;
  const fail = (text: string) => {
    clearTimeout(waiting);
    if (mine !== turn) return;
    turn++;
    whenCut = null;
    void Speech.stop();
    line.onFail();
    tell("No sound", text);
  };
  // Without this, an iPhone stays silent while its ring switch is off, and quiet after a recording.
  await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }).catch(() => {});
  const language = await findLanguage(line.languages);
  if (mine !== turn) return;
  if (!language) return fail(isBangla(line.text) ? "This phone has no Bangla voice yet. You can add one in the phone's settings for spoken text." : "This phone has no English voice yet. You can add one in the phone's settings for spoken text.");
  waiting = setTimeout(() => fail("The phone's voice didn't start. Check the volume and try again."), START_MS);
  Speech.speak(line.text, {
    language,
    pitch: line.pitch,
    rate: 0.92,
    onStart: () => clearTimeout(waiting),
    onDone: () => {
      clearTimeout(waiting);
      if (mine === turn) line.onDone();
    },
    onStopped: () => clearTimeout(waiting),
    onError: () => fail("The phone's voice stopped working. Please try again."),
  });
}

export function hush() {
  turn++;
  void Speech.stop();
  whenCut?.();
  whenCut = null;
}

/** Reads one text aloud. `onEnd` also runs when it fails or something else starts. */
export function say(text: string, onEnd: () => void = () => {}) {
  hush();
  whenCut = onEnd;
  void speak({ text: text.slice(0, Speech.maxSpeechInputLength - 1), languages: isBangla(text) ? ["bn-BD", "bn-IN"] : ["en-GB", "en-US", "en-AU", "en-IN"], onDone: onEnd, onFail: onEnd }, turn);
}

export function buzz(kind: "tap" | "right" | "wrong") {
  const run = kind === "tap" ? Haptics.selectionAsync() : Haptics.notificationAsync(kind === "right" ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error);
  run.catch(() => {}); // Some phones and the browser have no vibration.
}

// Each speaker in a listening script gets another accent, like in the real test, and another pitch.
const SPEAKERS = [
  { languages: ["en-GB", "en-US"], pitch: 1 },
  { languages: ["en-AU", "en-US", "en-GB"], pitch: 0.85 },
  { languages: ["en-US", "en-GB"], pitch: 1.15 },
  { languages: ["en-IE", "en-GB", "en-US"], pitch: 0.95 },
];

/** Plays a listening script ("Name: line"). Returns a stop function. */
export function playScript(script: string, onEnd: (failed: boolean) => void) {
  hush();
  const mine = turn;
  whenCut = () => onEnd(false);
  const lines = script.split("\n").map((line) => line.trim()).filter(Boolean);
  const names: string[] = [];
  function next(index: number) {
    if (index >= lines.length) return onEnd(false);
    const match = lines[index].match(/^([A-Z][\w .'-]{0,24}):\s*(.+)$/);
    const name = match?.[1] ?? "";
    if (!names.includes(name)) names.push(name);
    void speak({ text: match?.[2] ?? lines[index], ...SPEAKERS[names.indexOf(name) % SPEAKERS.length], onDone: () => next(index + 1), onFail: () => onEnd(true) }, mine);
  }
  next(0);
  return () => {
    if (mine === turn) hush();
  };
}
