import { useEffect, useState } from "react";
import { RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder, useAudioRecorderState } from "expo-audio";
import { Mic, Square } from "lucide-react-native";
import { AudioButton } from "@/components/audio-button";
import { Button, Card, Note, Text } from "@/components/ui";
import { tellError } from "@/lib/dialogs";
import { clock } from "@/lib/format";

const LIMIT = 240; // seconds. The website accepts small files only.
// Speech is clear at this size, and it uploads quickly on mobile data.
const SPEECH = { ...RecordingPresets.HIGH_QUALITY, numberOfChannels: 1, bitRate: 48_000 };

export function Recorder({ onChange }: { onChange: (uri: string | null) => void }) {
  const recorder = useAudioRecorder(SPEECH);
  const { isRecording, durationMillis } = useAudioRecorderState(recorder, 250);
  const [saved, setSaved] = useState<string | null>(null);
  const [denied, setDenied] = useState(false);
  const seconds = Math.floor(durationMillis / 1000);

  async function start() {
    const { granted } = await requestRecordingPermissionsAsync();
    setDenied(!granted);
    if (!granted) return;
    setSaved(null);
    onChange(null);
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    await recorder.prepareToRecordAsync();
    recorder.record();
  }
  async function stop() {
    await recorder.stop();
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    setSaved(recorder.uri);
    onChange(recorder.uri);
  }
  useEffect(() => {
    if (isRecording && seconds >= LIMIT) stop().catch(tellError);
  });

  return (
    <Card title="Record your answer">
      {denied && <Note tone="amber" text="The app needs the microphone for this. Allow it in your phone's settings, or write your answer below." />}
      {isRecording ? <Button look="danger" icon={Square} label={`Stop · ${clock(seconds)}`} onPress={() => void stop().catch(tellError)} /> : <Button icon={Mic} label={saved ? "Record again" : "Start recording"} onPress={() => void start().catch(tellError)} />}
      {saved && !isRecording ? <AudioButton uri={saved} label="Listen to your recording" /> : <Text soft size="sm">Up to {LIMIT / 60} minutes.</Text>}
    </Card>
  );
}
