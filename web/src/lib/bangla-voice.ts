import { recordings } from "@/lib/bangla-voice-files";

// The recorded Bangla of the games. Most phones and computers have no Bangla voice of their own.
// Teachers' own words have no recording: those are read by the device, when it can.

const known = new Set(recordings.trim().split(/\s+/));

/** The address of the recording of a Bangla text, or null when there is none. */
export function banglaRecording(text: string) {
  let code = 0x811c9dc5;
  for (const letter of text.trim().normalize("NFC")) code = Math.imul(code ^ letter.codePointAt(0)!, 0x01000193);
  const name = (code >>> 0).toString(16).padStart(8, "0");
  return known.has(name) ? `/sounds/bangla/${name}.mp3` : null;
}
