#!/usr/bin/env python3
"""Dialogues + données de synchronisation labiale (gratuit, hors ligne, Piper).

Usage : .venv/bin/python scripts/dialogues.py voix/classic-burger.json
Sortie : public/audio/<nom>/<id>.wav  et  public/audio/<nom>/dialogues.json
Pour chaque image (30 i/s) : o = ouverture de la bouche (0-1),
w = largeur (-1 rond « o/u » … +1 large « i/é »), s = sifflante (dents visibles).
"""
import json, logging, subprocess, sys, tempfile, wave
from pathlib import Path
import numpy as np
from piper import PiperVoice, SynthesisConfig

logging.getLogger("piper").setLevel(logging.ERROR)
RACINE = Path(__file__).resolve().parent.parent
FPS = 30
SR = 48000


def lire(path):
    with wave.open(str(path)) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
        if w.getnchannels() == 2:
            a = a.reshape(-1, 2).mean(axis=1)
        return a, w.getframerate()


def analyse(a, sr):
    hop = sr // FPS
    win = hop * 2
    n = int(np.ceil(len(a) / hop))
    pad = np.concatenate([np.zeros(win // 2), a, np.zeros(win)])
    freqs = np.fft.rfftfreq(win, 1 / sr)
    hann = np.hanning(win)
    rms, f2, hi = [], [], []
    for i in range(n):
        seg = pad[i * hop: i * hop + win] * hann
        spec = np.abs(np.fft.rfft(seg)) ** 2
        tot = spec.sum() + 1e-12
        rms.append(np.sqrt(np.mean(seg ** 2)))
        voix = spec[(freqs > 200) & (freqs < 4000)]
        fv = freqs[(freqs > 200) & (freqs < 4000)]
        f2.append(float((voix * fv).sum() / (voix.sum() + 1e-12)))
        hi.append(float(spec[freqs > 4000].sum() / tot))
    rms = np.array(rms)
    ref = np.percentile(rms[rms > 0.005], 90) if (rms > 0.005).any() else 1
    o = np.clip((rms / ref) ** 0.8, 0, 1)
    o[rms < 0.01] = 0
    f2 = np.array(f2)
    w = np.clip((f2 - 1300) / 700, -1, 1)
    s = np.clip((np.array(hi) - 0.15) / 0.35, 0, 1) * (o > 0.05)
    # lissage léger (la bouche ne « vibre » pas)
    k = np.array([0.25, 0.5, 0.25])
    o = np.convolve(o, k, mode="same")
    w = np.convolve(w, k, mode="same")
    return [{"o": round(float(x), 3), "w": round(float(y), 3), "s": round(float(z), 3)} for x, y, z in zip(o, w, s)]


def main():
    src = Path(sys.argv[1]).resolve()
    data = json.loads(src.read_text(encoding="utf-8"))
    out = RACINE / "public" / "audio" / src.stem
    out.mkdir(parents=True, exist_ok=True)
    voix = {}
    res = {}
    for l in data["lignes"]:
        if l["voix"] not in voix:
            voix[l["voix"]] = PiperVoice.load(str(RACINE / "voices" / f"{l['voix']}.onnx"))
        cfg = SynthesisConfig(length_scale=1 / l.get("vitesse", 1.0), noise_scale=0.7, noise_w_scale=0.9,
                              speaker_id=l.get("speaker"))
        final = out / f"{l['id']}.wav"
        with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
            with wave.open(tmp.name, "wb") as wf:
                voix[l["voix"]].synthesize_wav(l["texte"], wf, syn_config=cfg)
            # Traitement « studio » : coupe-bas, présence, compression douce, petite pièce, -16 LUFS
            eq = ("highpass=f=80,equalizer=f=200:t=q:w=1:g=2,equalizer=f=3500:t=q:w=1.2:g=3,"
                  "deesser=i=0.4,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,"
                  "aecho=0.9:0.5:25|47:0.12|0.08,silenceremove=start_periods=1:start_threshold=-45dB,"
                  "areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
                  "adelay=60|60,apad=pad_dur=0.12,loudnorm=I=-16:TP=-1.5:LRA=9")
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp.name, "-af", eq,
                            "-ar", str(SR), "-ac", "2", str(final)], check=True)
        a, sr = lire(final)
        res[l["id"]] = {"fichier": f"audio/{src.stem}/{l['id']}.wav", "perso": l["perso"],
                        "texte": l.get("affiche", l["texte"]), "duree": round(len(a) / sr, 3),
                        "bouche": analyse(a, sr)}
        print(f"✔ {l['id']} {l['perso']:<5} {len(a)/sr:5.2f}s  {l['texte']}")
    (out / "dialogues.json").write_text(json.dumps(res, ensure_ascii=False), encoding="utf-8")


if __name__ == "__main__":
    main()
