#!/usr/bin/env python3
"""Bande-son finale : voix (7 répliques ElevenLabs) posées sur le montage + effets sonores
discrets 11 dB sous la voix, puis normalisation deux passes à -14 LUFS / -1 dBTP (réseaux sociaux).
Aucune musique. Sortie : audio/bande-son.wav (48 kHz stéréo, 46,6 s).

Usage : studio/.venv/bin/python scripts/mixage.py
"""
import json
import os
import subprocess
import numpy as np
from scipy.io import wavfile

SR, DUREE = 48000, 46.6
ICI = os.path.dirname(os.path.abspath(__file__))
P = lambda *a: os.path.join(ICI, '..', *a)
# départ global de chaque réplique (s) : début de scène + respiration
VOIX = {'s1': 0.40, 's2': 5.60, 's3': 12.10, 's4': 17.90, 's5': 27.60, 's6': 33.80, 's7': 42.20}
GAIN_SFX_DB = -11.0

N = int(SR * DUREE)
mix = np.zeros((N, 2))
durees = json.load(open(P('audio', 'voix', 'durees.json')))
for k, debut in VOIX.items():
    sr, x = wavfile.read(P('audio', 'voix', f'{k}.wav'))
    assert sr == SR, (k, sr)
    x = x.astype(np.float64) / 32768.0
    if x.ndim == 2:
        x = x.mean(axis=1)
    i = int(round(debut * SR))
    fin = i + len(x)
    assert fin <= N, f'{k} dépasse la fin du film'
    # la réplique ne doit pas déborder sur la transition suivante de plus de 0,4 s
    mix[i:fin] += x[:, None]
    print(f'{k} : {debut:5.2f} → {fin / SR:5.2f} s')

sr, s = wavfile.read(P('audio', 'sfx', 'sfx.wav'))
s = s.astype(np.float64) / 32768.0
mix[:len(s)] += s[:N] * 10 ** (GAIN_SFX_DB / 20)

brut = P('audio', '.mix-brut.wav')
wavfile.write(brut, SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
cible = 'I=-14:TP=-1.0:LRA=11'
mesure = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', brut, '-af', f'loudnorm={cible}:print_format=json', '-f', 'null', '-'],
                        capture_output=True, text=True).stderr
m = json.loads(mesure[mesure.rindex('{'):mesure.rindex('}') + 1])
filtre = (f"loudnorm={cible}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
          f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', brut, '-af', filtre, '-ar', str(SR), '-ac', '2',
                '-t', str(DUREE), P('audio', 'bande-son.wav')], check=True)
os.remove(brut)
print('écrit audio/bande-son.wav')
