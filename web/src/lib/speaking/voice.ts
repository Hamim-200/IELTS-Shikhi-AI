// Reads the AI's words aloud: first with the AI voice, and with the browser's own voice when that fails.

export type Spoken = "done" | "stopped" | "no-bangla" | "silent";

let element: HTMLAudioElement | null = null;
let finish: ((how: Spoken) => void) | null = null;
const played = new Map<string, Blob>(); // so "Hear again" doesn't ask the AI again

/** Call this from a click. Some browsers only allow sound that starts with one. */
export function allowSound() {
  if (element) return;
  element = new Audio("data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=");
  element.play().catch(() => {});
}

export function stopVoice() {
  const end = finish;
  finish = null;
  element?.pause();
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
  end?.("stopped");
}

const LOAD_SECONDS = 15; // longer than the server's own limit
const wait = (seconds: number) => new Promise<void>((resolve) => setTimeout(resolve, seconds * 1000));

/** Plays one line and answers when it's over. "onStart" runs when the sound begins. */
export async function speakLine(url: string, text: string, onStart?: () => void): Promise<Spoken> {
  stopVoice();
  let settle: (how: Spoken) => void = () => {};
  const over = new Promise<Spoken>((resolve) => (settle = resolve));
  finish = settle;
  const mine = () => finish === settle;
  const end = (how: Spoken) => {
    if (mine()) finish = null;
    settle(how);
  };

  void (async () => {
    let sound = played.get(url);
    if (!sound) {
      const reply = await fetch(url, { signal: AbortSignal.timeout(LOAD_SECONDS * 1000) }).catch(() => null);
      sound = reply?.ok ? await reply.blob().catch(() => undefined) : undefined;
      if (sound) played.set(url, sound);
    }
    if (!mine()) return;
    onStart?.();
    if (sound) {
      const source = URL.createObjectURL(sound);
      const audio = (element ??= new Audio());
      const worked = await new Promise<boolean>((resolve) => {
        audio.onended = () => resolve(true);
        audio.onerror = () => resolve(false);
        audio.src = source;
        // Some computers never say that the sound is over.
        audio.onloadedmetadata = () => Number.isFinite(audio.duration) && void wait(audio.duration + 4).then(() => resolve(true));
        void wait(5).then(() => audio.readyState === 0 && resolve(false));
        audio.play().catch(() => resolve(false));
        void over.then(() => resolve(true)); // stopped by the learner
      });
      URL.revokeObjectURL(source);
      if (worked) return end("done");
      if (!mine()) return;
    }
    end(await browserVoice(text, mine));
  })();
  return over;
}

/** The browser reads English and Bangla with different voices, so the text is cut where the letters change. */
async function browserVoice(text: string, mine: () => boolean): Promise<Spoken> {
  const synth = window.speechSynthesis;
  if (!synth) return "silent";
  const voices = await loadVoices(synth);
  const find = (lang: string) => voices.filter((voice) => voice.lang.toLowerCase().startsWith(lang)).sort((a, b) => Number(/natural|google/i.test(b.name)) - Number(/natural|google/i.test(a.name)))[0];
  let skipped = false;
  for (const part of splitByLanguage(text)) {
    const voice = find(part.lang);
    if (!voice) {
      skipped ||= part.lang === "bn";
      continue;
    }
    // Short pieces: Chrome stops long ones after about 15 seconds.
    for (const piece of part.text.match(/[^.!?।]+[.!?।]*/g) ?? []) {
      if (!mine()) return "stopped";
      await new Promise<void>((resolve) => {
        const line = new SpeechSynthesisUtterance(piece.trim());
        line.voice = voice;
        line.lang = voice.lang;
        line.rate = 0.92;
        line.onend = line.onerror = () => resolve();
        setTimeout(resolve, 3000 + piece.length * 150); // some browsers never say they're done
        synth.speak(line);
      });
    }
  }
  return skipped ? "no-bangla" : voices.length ? "done" : "silent";
}

function loadVoices(synth: SpeechSynthesis): Promise<SpeechSynthesisVoice[]> {
  const ready = synth.getVoices();
  if (ready.length) return Promise.resolve(ready);
  return new Promise((resolve) => {
    synth.addEventListener("voiceschanged", () => resolve(synth.getVoices()), { once: true });
    setTimeout(() => resolve(synth.getVoices()), 800);
  });
}

/** "Say 'I went'. এভাবে বলো।" becomes an English part and a Bangla part. */
export function splitByLanguage(text: string) {
  const parts: { lang: "en" | "bn"; text: string }[] = [];
  for (const word of text.split(/(?<=\s)/)) {
    const last = parts.at(-1);
    const lang = /[\u0980-\u09ff]/.test(word) ? "bn" : /[a-z0-9]/i.test(word) ? "en" : (last?.lang ?? "en");
    if (last?.lang === lang) last.text += word;
    else parts.push({ lang, text: word });
  }
  return parts;
}
