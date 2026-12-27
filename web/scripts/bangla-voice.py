"""Records the Bangla of the games as small MP3 files, because most phones and computers have no Bangla voice.

Run it again after changing the Bangla in src/content/word-guess-words.ts or src/content/sentences.ts.
It only records what is new, and removes recordings that no text uses any more:

    pip install onnxruntime numpy huggingface_hub      (once; ffmpeg is needed too)
    python scripts/bangla-voice.py                     (in the web folder)

Voice: "Indic Tiny TTS: Bengali" by Sulabh Katiyar (CC BY 4.0), trained on the Rasa dataset by AI4Bharat (CC BY 4.0).
"""

import re
import subprocess
import sys
import unicodedata
from pathlib import Path

WEB = Path(__file__).absolute().parent.parent
CONTENT = WEB / "src" / "content"
SOUNDS = WEB / "public" / "sounds" / "bangla"
LISTS = [WEB / "src" / "lib" / "bangla-voice-files.ts", WEB.parent / "mobile" / "src" / "lib" / "bangla-voice-files.ts"]
MODEL = "sulabhkatiyar/indic-tiny-tts-bengali"
BANGLA = re.compile("[\u0980-\u09ff]")


def texts():
    """Every Bangla text that the games show: meanings, synonyms, sentences and the parts of a pattern."""
    found = []
    for line in (CONTENT / "word-guess-words.ts").read_text("utf-8").splitlines():
        parts = [part.strip() for part in line.split("|")]
        if len(parts) >= 4:
            found += [parts[1], *parts[5:6]]
    for line in (CONTENT / "sentences.ts").read_text("utf-8").splitlines():
        parts = [part.strip() for part in line.split(" | ")]
        if len(parts) >= 3:
            found += [part.split(" = ")[-1].strip() for part in parts[1].split("; ")] if line.startswith("# ") else [parts[1]]
    return sorted({unicodedata.normalize("NFC", text) for text in found if BANGLA.search(text)})


def code(text):
    """The file name of a text. The same sum as banglaRecording in src/lib/bangla-voice.ts."""
    value = 0x811C9DC5
    for letter in text:
        value = ((value ^ ord(letter)) * 0x01000193) & 0xFFFFFFFF
    return f"{value:08x}"


def spoken(text):
    """Slashes and brackets become short pauses."""
    text = re.sub(r"\s*[/(]\s*", ", ", text).replace(")", "")
    return text if text[-1] in "।?!" else text + "।"


def main():
    wanted = {}
    for text in texts():
        other = wanted.setdefault(code(text), text)
        if other != text:
            sys.exit(f"Two texts have the same code: {other} and {text}")
    SOUNDS.mkdir(parents=True, exist_ok=True)
    for file in SOUNDS.glob("*.mp3"):
        if file.stem not in wanted:
            file.unlink()
    missing = [name for name in wanted if not (SOUNDS / f"{name}.mp3").exists()]
    if missing:
        from huggingface_hub import snapshot_download

        folder = snapshot_download(MODEL, ignore_patterns=["*.safetensors"])
        sys.path.insert(0, folder)
        from indic_tiny_tts import TinyTTSOnnx

        voice = TinyTTSOnnx.from_pretrained(folder)
        for name in missing:
            sound = voice.synthesize(spoken(wanted[name]), voice="female", speed=0.9, seed=0)
            # Cuts the silence at both ends and makes all recordings equally loud.
            cut = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05"
            command = ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", "24000", "-ac", "1", "-i", "-"]
            command += ["-af", f"{cut},areverse,{cut},areverse,loudnorm=I=-16:TP=-1.5", "-ar", "24000", "-b:a", "40k"]
            subprocess.run([*command, str(SOUNDS / f"{name}.mp3")], input=sound.astype("<f4").tobytes(), check=True)
    lines = "\n".join(" ".join(sorted(wanted)[i : i + 12]) for i in range(0, len(wanted), 12))
    for path in LISTS:
        path.write_text(f"// Made by web/scripts/bangla-voice.py: the recordings in web/public/sounds/bangla.\nexport const recordings = `\n{lines}\n`;\n", "utf-8", newline="\n")
    print(f"{len(wanted)} recordings, {len(missing)} new.")


if __name__ == "__main__":
    main()
