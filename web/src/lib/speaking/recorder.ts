// Records the microphone in the browser and tells how loud it is.

export type Take = {
  blob: Blob;
  seconds: number;
  /** "quiet": there was sound, but it didn't seem like a voice. "nothing": the microphone sent no sound at all. */
  heard: "voice" | "quiet" | "nothing";
  /** The microphone's name. */
  microphone: string;
};

type Options = {
  maxSeconds: number;
  /** Stop by itself after this many quiet seconds, once the learner has spoken. */
  quietSeconds?: number;
  /** 0 to 1, about 20 times a second. */
  onLevel: (level: number) => void;
  /** "voice" is false while nobody has spoken yet. */
  onSecond: (seconds: number, voice: boolean) => void;
  /** Null when the recording was cancelled. */
  onDone: (take: Take | null) => void;
};
export type Recorder = { stop: () => void; cancel: () => void };

// How loud a voice is depends on the microphone, so it is compared with the room's own noise.
const QUIETEST_VOICE = 0.003;
const LOUDEST_ROOM = 0.02; // louder than this is always a voice
const VOICE_CHECKS = 5; // a quarter of a second of voice
const CHOICE = "speaking-microphone";
const FORMATS = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus"];

/** Why the microphone didn't start, in words the learner can use. */
export function microphoneProblem(error: unknown) {
  const name = (error as { name?: string })?.name;
  if (name === "NotAllowedError") return "Your browser is blocking the microphone. Click the lock or microphone icon next to the web address, allow it, and try again.";
  if (name === "NotFoundError") return "We can't find a microphone. Plug one in, or check your computer's sound settings.";
  if (name === "NotReadableError") return "Another app is using your microphone. Close it and try again.";
  return "We couldn't start your microphone. Please try Chrome or Edge.";
}

/** The microphones of this computer. Their names are known once one has been allowed. */
export async function listMicrophones() {
  const devices = await navigator.mediaDevices.enumerateDevices().catch(() => []);
  return devices.filter((device) => device.kind === "audioinput" && device.deviceId && device.deviceId !== "communications").map(({ deviceId, label }) => ({ id: deviceId, name: label || "Microphone" }));
}
export function chosenMicrophone() {
  try {
    return localStorage.getItem(CHOICE) ?? "default";
  } catch {
    return "default";
  }
}
export function chooseMicrophone(id: string) {
  try {
    localStorage.setItem(CHOICE, id);
  } catch {
    // Private windows can refuse this. The browser's own choice is used then.
  }
}

/** Starts recording. Throws when the microphone can't be used. */
export async function record(options: Options): Promise<Recorder> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1, deviceId: { ideal: chosenMicrophone() } } });
  const mimeType = FORMATS.find((type) => MediaRecorder.isTypeSupported(type));
  const recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 32_000 });
  const chunks: Blob[] = [];
  const microphone = stream.getAudioTracks()[0]?.label ?? "";
  const context = new AudioContext();
  const meter = context.createAnalyser();
  meter.fftSize = 2048;
  let connected = true;
  try {
    context.createMediaStreamSource(stream).connect(meter);
  } catch {
    connected = false; // Firefox refuses some microphones here. The recording itself still works.
  }
  void context.resume();
  const samples = new Float32Array(meter.fftSize);

  const start = performance.now();
  let voiced = 0; // how many checks heard a voice
  let measured = false; // false when the browser never let us measure the sound
  let loudest = 0;
  const recent: number[] = []; // the last 3 seconds
  let lastVoice = 0;
  let shown = 0;
  let cancelled = false;

  const timer = setInterval(() => {
    meter.getFloatTimeDomainData(samples);
    const loud = Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length);
    const now = (performance.now() - start) / 1000;
    measured ||= connected && context.state === "running";
    if (context.state === "suspended") void context.resume();
    loudest = Math.max(loudest, loud);
    recent.push(loud);
    if (recent.length > 60) recent.shift();
    const room = Math.min(...recent);
    if (loud > Math.min(LOUDEST_ROOM, Math.max(QUIETEST_VOICE, room * 3))) {
      voiced++;
      lastVoice = now;
    }
    options.onLevel(Math.min(1, loud * 6));
    if (Math.floor(now) !== shown) options.onSecond((shown = Math.floor(now)), voiced >= VOICE_CHECKS || !measured);
    if (now >= options.maxSeconds || (options.quietSeconds && voiced >= VOICE_CHECKS && now - lastVoice > options.quietSeconds)) stop();
  }, 50);

  function stop() {
    if (recorder.state !== "inactive") recorder.stop();
  }
  recorder.ondataavailable = (event) => event.data.size && chunks.push(event.data);
  recorder.onstop = () => {
    clearInterval(timer);
    stream.getTracks().forEach((track) => track.stop());
    void context.close();
    options.onLevel(0);
    // When we couldn't measure, the AI decides.
    const heard = voiced >= VOICE_CHECKS || !measured ? "voice" : loudest > 0.0002 ? "quiet" : "nothing";
    options.onDone(cancelled ? null : { blob: new Blob(chunks, { type: recorder.mimeType }), seconds: (performance.now() - start) / 1000, heard, microphone });
  };
  recorder.start();
  return {
    stop,
    cancel: () => {
      cancelled = true;
      stop();
    },
  };
}
