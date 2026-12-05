"""Horodatage mot par mot des voix (faster-whisper) -> audio/voix/mots.json, pour caler les animations."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from faster_whisper import WhisperModel
V = Path(__file__).resolve().parent.parent / "audio" / "voix"
m = WhisperModel("small", device="cpu", compute_type="int8")
out = {}
for f in sorted(V.glob("s?.wav")):
    a = np.frombuffer(subprocess.check_output(["ffmpeg", "-loglevel", "error", "-i", str(f), "-ar", "16000", "-ac", "1", "-f", "f32le", "-"]), np.float32)
    segs, _ = m.transcribe(a, language="fr", word_timestamps=True, beam_size=5)
    out[f.stem] = [[w.word.strip(), round(w.start, 2), round(w.end, 2)] for s in segs for w in s.words]
    print(f.stem, " ".join(f"{w}@{s}" for w, s, e in out[f.stem]))
(V / "mots.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
