#!/usr/bin/env python3
"""Génère les voix off françaises (gratuit, 100 % hors ligne) avec Piper.

Usage : .venv/bin/python scripts/voix.py voix/demo.json
Entrée : un fichier JSON {"voix": "fr-siwis-medium", "vitesse": 1.0,
          "scenes": [{"id": "...", "texte": "..."}]}
Sortie : public/audio/<nom>/<id>.wav (normalisé à -16 LUFS, 48 kHz)
         + public/audio/<nom>/manifest.json (durées en secondes)
"""
import json
import logging
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

from piper import PiperVoice, SynthesisConfig

logging.getLogger("piper").setLevel(logging.ERROR)

RACINE = Path(__file__).resolve().parent.parent


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit("Usage : python scripts/voix.py voix/<fichier>.json")
    source = Path(sys.argv[1]).resolve()
    data = json.loads(source.read_text(encoding="utf-8"))
    nom = source.stem
    modele = RACINE / "voices" / f"{data.get('voix', 'fr-siwis-medium')}.onnx"
    if not modele.exists():
        sys.exit(f"Voix introuvable : {modele} (lance scripts/installer.sh)")

    voix = PiperVoice.load(str(modele))
    # length_scale > 1 = plus lent ; vitesse 1.0 = normal
    cfg = SynthesisConfig(length_scale=1.0 / float(data.get("vitesse", 1.0)))

    sortie = RACINE / "public" / "audio" / nom
    sortie.mkdir(parents=True, exist_ok=True)
    manifest = {}
    for scene in data["scenes"]:
        with tempfile.NamedTemporaryFile(suffix=".wav") as brut:
            with wave.open(brut.name, "wb") as wav:
                voix.synthesize_wav(scene["texte"], wav, syn_config=cfg)
            final = sortie / f"{scene['id']}.wav"
            # Normalisation du volume + légère compression + 48 kHz stéréo
            subprocess.run(
                ["ffmpeg", "-y", "-loglevel", "error", "-i", brut.name,
                 "-af", "highpass=f=70,acompressor=threshold=-18dB:ratio=3,"
                        "loudnorm=I=-16:TP=-1.5:LRA=11",
                 "-ar", "48000", "-ac", "2", str(final)],
                check=True,
            )
        with wave.open(str(final)) as w:
            duree = w.getnframes() / w.getframerate()
        manifest[scene["id"]] = {"fichier": f"audio/{nom}/{scene['id']}.wav",
                                 "duree": round(duree, 3), "texte": scene["texte"]}
        print(f"✔ {scene['id']:<10} {duree:5.2f}s  {scene['texte']}")
    (sortie / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"→ {sortie.relative_to(RACINE)}/manifest.json")


if __name__ == "__main__":
    main()
