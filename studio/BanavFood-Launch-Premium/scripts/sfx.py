#!/usr/bin/env python3
"""Effets sonores BANAV FOOD — synthèse locale, gratuite et déterministe (numpy + scipy).

Produit audio/sfx/sfx.wav : une piste stéréo 48 kHz de 46,6 s, calée sur le montage
(BF.MONTAGE / BF.TRANSITIONS de lib/bf-core.js) et sur les mots de la voix (audio/voix/mots.json).
Pas de musique : uniquement des sons discrets (souffles, impacts doux, scintillements, clics).

Usage : studio/.venv/bin/python scripts/sfx.py
"""
import os
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
DUREE = 46.6  # remplacé plus bas par montage.json
ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, '..', 'audio', 'sfx', 'sfx.wav')
rng = np.random.default_rng(606)  # graine fixe → fichier identique à chaque génération

N = int(SR * DUREE)
bus = np.zeros((N, 2))


def t_(d):
    return np.arange(int(SR * d)) / SR


def bruit(d):
    return rng.standard_normal(int(SR * d))


def env(d, att, rel, courbe=3.0):
    t = t_(d)
    e = np.minimum(1.0, t / max(att, 1e-4))
    fin = np.clip((d - t) / max(rel, 1e-4), 0, 1) ** courbe
    return e * np.minimum(1.0, fin)


def passe_bande(x, f1, f2, ordre=2):
    sos = signal.butter(ordre, [f1, f2], btype='band', fs=SR, output='sos')
    return signal.sosfilt(sos, x)


def passe_bas(x, f, ordre=2):
    return signal.sosfilt(signal.butter(ordre, f, btype='low', fs=SR, output='sos'), x)


def passe_haut(x, f, ordre=2):
    return signal.sosfilt(signal.butter(ordre, f, btype='high', fs=SR, output='sos'), x)


def balayage(x, f0, f1, q=1.6):
    """Filtre passe-bande dont la fréquence centrale glisse de f0 à f1 (par blocs)."""
    y = np.zeros_like(x)
    bloc = 1024
    n = len(x)
    zi = None
    for i in range(0, n, bloc):
        p = i / max(1, n - 1)
        fc = f0 * (f1 / f0) ** p
        lo, hi = fc / q, min(fc * q, SR / 2 - 100)
        sos = signal.butter(2, [lo, hi], btype='band', fs=SR, output='sos')
        if zi is None:
            zi = signal.sosfilt_zi(sos) * 0
        y[i:i + bloc], zi = signal.sosfilt(sos, x[i:i + bloc], zi=zi)
    return y


def poser(x, debut, gain_db=0.0, pan=0.0):
    """Ajoute un son mono (ou stéréo) au bus à l'instant `debut` (s)."""
    g = 10 ** (gain_db / 20)
    i = int(round(debut * SR))
    if x.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        x = np.stack([x * l, x * r], axis=1) * np.sqrt(2)
    x = x * g
    j = min(N, i + len(x))
    if i < N and j > max(i, 0):
        a = max(0, -i)
        bus[max(i, 0):j] += x[a:a + j - max(i, 0)]


def norm(x):
    m = np.max(np.abs(x))
    return x / m if m > 0 else x


# ---------- sons élémentaires ----------
def souffle(d=0.9, f0=300, f1=3200, pic=0.55):
    """Whoosh : bruit filtré en balayage, enveloppe en cloche."""
    x = balayage(bruit(d), f0, f1)
    t = t_(d)
    e = np.where(t < d * pic, (t / (d * pic)) ** 2, ((d - t) / (d * (1 - pic))) ** 1.6)
    return norm(x * e)


def montee(d=1.2):
    """Riser doux : bruit qui s'ouvre + sinus qui monte."""
    t = t_(d)
    x = balayage(bruit(d), 400, 5000, q=2.2) * 0.6
    f = 180 * (4 ** (t / d))
    x += np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25
    return norm(x * (t / d) ** 2.2 * env(d, 0.01, 0.06))


def impact(d=1.4, f0=90, f1=38):
    """Impact feutré : sinus grave qui chute + transitoire étouffé."""
    t = t_(d)
    f = f1 + (f0 - f1) * np.exp(-t * 9)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2)
    x += passe_bas(bruit(d), 900) * np.exp(-t * 28) * 0.6
    return norm(x * env(d, 0.002, 0.2))


def scintillement(d=1.6, base=2600, n=9):
    """Shimmer : partiels aigus qui s'éteignent à des vitesses différentes, stéréo."""
    t = t_(d)
    sl, sr = np.zeros(len(t)), np.zeros(len(t))
    for k in range(n):
        f = base * (1 + 0.37 * k + rng.uniform(-0.05, 0.05))
        dec = rng.uniform(2.5, 6)
        ph = rng.uniform(0, 2 * np.pi)
        a = np.sin(2 * np.pi * f * t + ph) * np.exp(-t * dec) * (1 / (1 + k * 0.3))
        p = rng.uniform(-0.8, 0.8)
        sl += a * (1 - p) / 2
        sr += a * (1 + p) / 2
    e = env(d, 0.015, 0.4)
    x = np.stack([sl * e, sr * e], axis=1)
    return x / np.max(np.abs(x))


def ping(f=1320, d=1.1):
    t = t_(d)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 5) + 0.35 * np.sin(2 * np.pi * f * 2.01 * t) * np.exp(-t * 8)
    return norm(x * env(d, 0.003, 0.2))


def clic(d=0.035, f=3500):
    t = t_(d)
    x = passe_bande(bruit(d), f * 0.6, min(f * 1.6, 20000)) * np.exp(-t * 180)
    x += np.sin(2 * np.pi * f * 0.4 * t) * np.exp(-t * 260) * 0.4
    return norm(x)


def pop(d=0.18, f0=500, f1=1100):
    t = t_(d)
    f = f0 + (f1 - f0) * (1 - np.exp(-t * 40))
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 26) * env(d, 0.002, 0.03))


def carillon():
    d = 1.2
    a, b = ping(1318.5, d), ping(1975.5, d)
    x = np.zeros(int(SR * (d + 0.09)))
    x[:len(a)] += a
    x[int(SR * 0.09):int(SR * 0.09) + len(b)] += b * 0.8
    return norm(x)


def clunk():
    """Allumage d'un projecteur de studio : choc métallique grave + résonance courte."""
    d = 0.9
    t = t_(d)
    x = passe_bande(bruit(d), 150, 1800) * np.exp(-t * 40)
    x += np.sin(2 * np.pi * 70 * t) * np.exp(-t * 7) * 0.8
    x += np.sin(2 * np.pi * 612 * t) * np.exp(-t * 18) * 0.15
    return norm(x * env(d, 0.001, 0.2))


def gresillement(d):
    """Lit très discret de crépitement (fromage chaud), crépitements déterministes."""
    x = passe_haut(bruit(d), 2500) * 0.08
    n = int(d * 55)
    for _ in range(n):
        i = rng.integers(0, int(SR * d) - 400)
        g = rng.uniform(0.2, 1.0)
        c = clic(0.008, rng.uniform(3000, 7000)) * g
        x[i:i + len(c)] += c[: len(x) - i]
    return norm(passe_haut(x, 1800)) * env(d, 0.6, 1.2, 1.5)


def scooter(d=2.6):
    """Petit moteur qui passe (effet Doppler + panoramique), filtré et lointain."""
    t = t_(d)
    p = t / d
    v = 0.11  # vitesse relative au son
    rapport = np.where(p < 0.5, 1 / (1 - v * (1 - 2 * p)), 1 / (1 + v * (2 * p - 1)))
    f = 82 * rapport * (1 + 0.04 * np.sin(2 * np.pi * 7 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = signal.sawtooth(ph) * 0.6 + np.sin(ph * 2) * 0.3 + passe_bande(bruit(d), 300, 1500) * 0.12
    x = passe_bas(x, 1400)
    proche = np.exp(-((p - 0.5) / 0.28) ** 2)
    x = x * (0.25 + 0.75 * proche) * env(d, 0.3, 0.5, 1.5)
    pan = np.clip((p - 0.5) * 1.6, -0.8, 0.8)
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    s = np.stack([x * l, x * r], axis=1)
    return s / np.max(np.abs(s))


# ---------- placement : repères écrits par scripts/construire_v2.py ----------
import json  # noqa: E402
MONT = json.load(open(os.path.join(ICI, '..', 'audio', 'montage.json')))
DUREE = MONT['total']
N = int(SR * DUREE)
bus = np.zeros((N, 2))
SONS = {'souffle': lambda: souffle(0.9, 250, 3600, 0.62), 'souffle_court': lambda: souffle(0.5, 600, 3400, 0.45),
        'souffle_doux': lambda: souffle(0.7, 300, 1800, 0.5), 'montee': lambda: montee(1.2), 'impact': lambda: impact(1.5),
        'scintille': lambda: scintillement(1.5), 'ping': lambda: ping(1046.5), 'pop': lambda: pop(), 'clic': lambda: clic(0.03, 3600),
        'tic': lambda: clic(0.04, 2200), 'clunk': lambda: clunk(), 'gresille': lambda: gresillement(9.0)}
for c in json.load(open(os.path.join(ICI, '..', 'audio', 'cues.json'))):
    poser(SONS[c['type']](), max(0.0, c['t']), c['gain'], c['pan'])

# ---------- finition ----------
bus = passe_haut(bus.T, 30).T            # pas de sub inutile
crete = np.max(np.abs(bus))
bus = bus / crete * 10 ** (-3 / 20)       # crête à -3 dBFS ; le volume final est réglé dans index.html
fond = int(SR * 0.3)
bus[-fond:] *= np.linspace(1, 0, fond)[:, None]
os.makedirs(os.path.dirname(SORTIE), exist_ok=True)
wavfile.write(SORTIE, SR, (bus * 32767).astype(np.int16))
print('écrit', os.path.relpath(SORTIE), f'{len(bus) / SR:.2f} s')
