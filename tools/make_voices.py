"""Renders every spoken line to voices/<key>.mp3 with Piper (run by .github/workflows/voices.yml).
Voices are synthetic; none of them copies a real person."""
import json, os, subprocess, urllib.request, wave

BASE = "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US"
# character: (piper voice, pitch factor, tempo, extra ffmpeg filter)
CAST = {
    "doc":     ("norman",   0.90, 0.92, "vibrato=f=5.5:d=0.12,lowpass=f=6500"),   # old man
    "george":  ("joe",      1.20, 1.02, "rubberband=pitch=1.85:formant=preserved,highpass=f=150"),  # boy
    "lena":    ("ljspeech", 1.10, 1.02, ""),                                      # girl
    "soldier": ("john",     1.00, 1.08, "highpass=f=120,lowpass=f=4200"),         # man on a radio
    "npcm":    ("john",     1.00, 1.00, ""),
    "npcf":    ("ljspeech", 0.96, 0.97, ""),
}
here = os.path.dirname(os.path.abspath(__file__))
lines = json.load(open(os.path.join(here, "voice_lines.json")))
os.makedirs("voices", exist_ok=True)
os.makedirs("/tmp/piper", exist_ok=True)

def model(name):
    path = f"/tmp/piper/en_US-{name}-medium.onnx"
    if not os.path.exists(path):
        for suffix in ("", ".json"):
            urllib.request.urlretrieve(f"{BASE}/{name}/medium/en_US-{name}-medium.onnx{suffix}", path + suffix)
    return path

for key, (who, text) in lines.items():
    voice, pitch, tempo, extra = CAST[who]
    m = model(voice)
    subprocess.run(["piper", "-m", m, "-f", "/tmp/piper/line.wav"], input=text, text=True, check=True)
    rate = wave.open("/tmp/piper/line.wav").getframerate()
    chain = [f"asetrate={int(rate * pitch)}", f"aresample={rate}", f"atempo={tempo / pitch:.4f}"]
    if extra:
        chain.append(extra)
    chain.append("loudnorm=I=-14:TP=-1.5")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "/tmp/piper/line.wav", "-af", ",".join(chain),
                    "-ar", "22050", "-ac", "1", "-b:a", "64k", f"voices/{key}.mp3"], check=True)
    print(key)
