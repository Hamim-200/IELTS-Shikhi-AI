import { File } from "expo-file-system";

/** A student's answer, with the recording if there is one. */
export function audioForm(setId: string, text: string, recording: string | null) {
  const form = new FormData();
  form.append("setId", setId);
  form.append("text", text);
  if (recording) form.append("audio", new File(recording) as unknown as Blob);
  return form;
}
