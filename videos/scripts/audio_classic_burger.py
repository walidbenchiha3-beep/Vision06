#!/usr/bin/env python3
"""Musique originale + bruitages pour la pub Classic Burger 06.

Tout est synthétisé par code (numpy/scipy) : aucun sample externe, libre de droits.
Usage : .venv/bin/python scripts/audio_classic_burger.py
Sortie : public/audio/classic-burger/musique.wav et public/audio/classic-burger/sfx/*.wav
"""
from pathlib import Path
import wave
import numpy as np
from scipy import signal

SR = 48000
BPM = 120
BEAT = 60 / BPM
DUREE = 30.0
RACINE = Path(__file__).resolve().parent.parent
OUT = RACINE / "public" / "audio" / "classic-burger"
rng = np.random.default_rng(6)


# ---------------------------------------------------------------- outils
def t_axis(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=0.005, d=0.1, s=0.0, r=0.05, hold=None):
    """ADSR simple, n échantillons."""
    a_n, d_n, r_n = int(a * SR), int(d * SR), int(r * SR)
    hold_n = max(0, n - a_n - d_n - r_n) if hold is None else int(hold * SR)
    e = np.concatenate([
        np.linspace(0, 1, max(a_n, 1)),
        np.linspace(1, s, max(d_n, 1)),
        np.full(hold_n, s),
        np.linspace(s, 0, max(r_n, 1)),
    ])
    if len(e) < n:
        e = np.concatenate([e, np.zeros(n - len(e))])
    return e[:n]


def saw(f, t, voices=3, detune=0.12):
    """Saw « supersaw » à bande limitée (additif)."""
    out = np.zeros_like(t)
    for v in range(voices):
        fv = f * (1 + detune / 100 * (v - (voices - 1) / 2) * 2)
        harm = int(min(40, (SR / 2) / max(fv, 1)))
        ph = rng.uniform(0, 2 * np.pi)
        for k in range(1, harm + 1):
            out += np.sin(2 * np.pi * fv * k * t + ph * k) / k
    return out / voices * 0.6


def lp(x, fc, order=2):
    b, a = signal.butter(order, min(fc, SR / 2 - 100) / (SR / 2), "low")
    return signal.lfilter(b, a, x)


def hp(x, fc, order=2):
    b, a = signal.butter(order, fc / (SR / 2), "high")
    return signal.lfilter(b, a, x)


def bp(x, f1, f2, order=2):
    b, a = signal.butter(order, [f1 / (SR / 2), f2 / (SR / 2)], "band")
    return signal.lfilter(b, a, x)


def sweep_lp(x, f_start, f_end):
    """Filtre passe-bas qui s'ouvre progressivement (par blocs)."""
    out = np.zeros_like(x)
    blocs = 64
    taille = int(np.ceil(len(x) / blocs))
    zi = None
    for i in range(blocs):
        fc = f_start * (f_end / f_start) ** (i / (blocs - 1))
        b, a = signal.butter(2, min(fc, SR / 2 - 100) / (SR / 2), "low")
        seg = x[i * taille:(i + 1) * taille]
        if zi is None:
            zi = signal.lfilter_zi(b, a) * 0
        y, zi = signal.lfilter(b, a, seg, zi=zi)
        out[i * taille:i * taille + len(seg)] = y
    return out


def reverb(x, decay=1.8, mix=0.25, pre=0.02):
    n = int(decay * SR)
    ir = rng.standard_normal(n) * np.exp(-np.linspace(0, 7, n))
    ir = lp(ir, 6000)
    ir = np.concatenate([np.zeros(int(pre * SR)), ir])
    ir /= np.sqrt(np.sum(ir ** 2))
    wet = signal.fftconvolve(x, ir)[: len(x)]
    return x * (1 - mix) + wet * mix * 0.6


def stereo(l, r=None):
    return np.stack([l, l if r is None else r], axis=1)


def place(buf, x, t0, gain=1.0):
    i = int(t0 * SR)
    if i >= len(buf):
        return
    n = min(len(x), len(buf) - i)
    buf[i:i + n] += x[:n] * gain


def normaliser(x, peak=0.89):
    m = np.max(np.abs(x)) + 1e-9
    return x / m * peak


def ecrire(path, x):
    path.parent.mkdir(parents=True, exist_ok=True)
    if x.ndim == 1:
        x = stereo(x)
    x = np.clip(x, -1, 1)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())
    print(f"✔ {path.relative_to(RACINE)}  {len(x)/SR:.2f}s")


def note(n):
    """Numéro MIDI -> Hz."""
    return 440 * 2 ** ((n - 69) / 12)


# ---------------------------------------------------------------- instruments
def kick(d=0.45, punch=1.0):
    t = t_axis(d)
    f = 45 + 120 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t * 7)
    click = hp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 300) * 0.3
    return np.tanh((body + click) * 1.6 * punch) * 0.9


def snare(d=0.3):
    t = t_axis(d)
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25) * 0.5
    nz = bp(rng.standard_normal(len(t)), 1500, 9000) * np.exp(-t * 14)
    return reverb((tone + nz) * 0.8, 0.9, 0.3)


def clap(d=0.35):
    t = t_axis(d)
    nz = bp(rng.standard_normal(len(t)), 900, 5000)
    e = np.zeros_like(t)
    for k, off in enumerate([0, 0.011, 0.022]):
        i = int(off * SR)
        e[i:] += np.exp(-(t[: len(t) - i]) * (60 if k < 2 else 12))
    return reverb(nz * e * 0.7, 1.2, 0.35)


def hat(d=0.06, open_=False):
    t = t_axis(0.35 if open_ else d)
    nz = hp(rng.standard_normal(len(t)), 7000)
    return nz * np.exp(-t * (9 if open_ else 70)) * 0.35


def bass_note(f, d):
    t = t_axis(d)
    x = saw(f, t, voices=2, detune=0.05) + np.sin(2 * np.pi * f / 2 * t) * 0.8
    x = sweep_lp(x, 1400, 380)
    return np.tanh(x * 1.4) * env(len(t), 0.004, 0.15, 0.7, 0.06) * 0.6


def pad_chord(fs, d):
    t = t_axis(d)
    x = sum(saw(f, t, voices=3, detune=0.18) for f in fs) / len(fs)
    x = lp(x, 1600)
    return x * env(len(t), 0.4, 0.3, 0.8, 0.6)


def arp_note(f, d=0.12):
    t = t_axis(d + 0.2)
    x = saw(f, t, 2, 0.08) * 0.6 + np.sin(2 * np.pi * f * 2 * t) * 0.2
    x = lp(x, 3200)
    return x * env(len(t), 0.002, d, 0.0, 0.18)


# ---------------------------------------------------------------- musique
def musique():
    n = int(DUREE * SR)
    L = np.zeros(n)
    R = np.zeros(n)
    drums = np.zeros(n)
    bass = np.zeros(n)
    pads = np.zeros(n)
    arps = np.zeros(n)

    # Progression (La mineur) : Am – F – C – G   (1 accord = 1 mesure = 2 s)
    prog = [(57, [57, 60, 64, 69]), (53, [53, 57, 60, 65]), (48, [55, 60, 64, 67]), (55, [55, 59, 62, 67])]
    mesures = int(DUREE / (4 * BEAT))
    DROP = 24.0  # le final (frame 720)

    for m in range(mesures):
        t0 = m * 4 * BEAT
        racine, accord = prog[m % 4]
        # nappes tout le long
        place(pads, pad_chord([note(x) for x in accord], 4 * BEAT + 0.6), t0, 0.22 if t0 < DROP else 0.35)
        if t0 < 2.0:
            continue  # intro : nappe + riser seulement
        # basse en croches syncopées
        motif = [0, 0.75, 1.5, 2, 2.75, 3.5] if t0 < DROP else [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]
        for b in motif:
            place(bass, bass_note(note(racine - 12), 0.42 * BEAT * 2), t0 + b * BEAT, 1.0)
        # batterie
        for b in range(4):
            tb = t0 + b * BEAT
            if 21.5 <= tb < DROP:
                continue  # break avant le drop
            place(drums, kick(punch=1.2 if t0 >= DROP else 1.0), tb, 1.0 if b in (0, 2) or t0 >= DROP else 0.0)
            if b in (1, 3):
                place(drums, snare(), tb, 0.55)
                place(drums, clap(), tb, 0.35)
            for h in range(4):
                place(drums, hat(open_=(h == 2 and b % 2 == 1)), tb + h * BEAT / 4, 0.5 if h % 2 else 0.8)
        # arpèges à partir de 8 s
        if t0 >= 8.0:
            ordre = [0, 1, 2, 3, 2, 1, 3, 2] * 2
            for i, k in enumerate(ordre):
                place(arps, arp_note(note(accord[k] + 12), 0.1), t0 + i * BEAT / 4, 0.35)

    # Roulement de caisse claire + riser avant le drop
    for i in range(16):
        tt = 22.0 + i * (2.0 / 16)
        place(drums, snare(0.15), tt, 0.15 + 0.5 * i / 16)
    riser_t = t_axis(2.0)
    riser = sweep_lp(rng.standard_normal(len(riser_t)), 300, 12000) * np.linspace(0, 1, len(riser_t)) ** 2 * 0.5
    riser += np.sin(2 * np.pi * np.cumsum(200 + 800 * (riser_t / 2) ** 2) / SR) * np.linspace(0, 0.25, len(riser_t))
    place(pads, riser, 22.0)

    # Intro : riser doux sur 2 s
    intro = sweep_lp(rng.standard_normal(int(2 * SR)), 200, 4000) * np.linspace(0, 0.35, int(2 * SR))
    place(pads, intro, 0.0)

    # Impact au drop + sub boom
    t = t_axis(2.5)
    boom = np.sin(2 * np.pi * np.cumsum(30 + 60 * np.exp(-t * 3)) / SR) * np.exp(-t * 1.6)
    place(drums, boom * 1.2, DROP)
    place(drums, reverb(hp(rng.standard_normal(len(t)), 200) * np.exp(-t * 4) * 0.6, 2.5, 0.5), DROP)

    # Mixage + sidechain (la nappe et la basse « respirent » sur le kick)
    duck = np.ones(n)
    for k in np.arange(2.0, DUREE, BEAT):
        if 21.5 <= k < DROP:
            continue
        i = int(k * SR)
        m = min(int(0.25 * SR), n - i)
        duck[i:i + m] = np.minimum(duck[i:i + m], 0.45 + 0.55 * np.linspace(0, 1, m) ** 0.6)
    pads_s = reverb(pads, 2.5, 0.4) * duck
    arps_s = reverb(arps, 1.5, 0.35)
    arp_L = np.concatenate([arps_s, np.zeros(int(0.012 * SR))])[:n]
    arp_R = np.concatenate([np.zeros(int(0.012 * SR)), arps_s])[:n]
    L = drums * 0.9 + bass * duck * 0.85 + pads_s * 0.8 + arp_L * 0.7
    R = drums * 0.9 + bass * duck * 0.85 + pads_s * 0.8 + arp_R * 0.7
    # fin : on laisse résonner puis fondu
    fade = np.ones(n)
    fade[int(28.6 * SR):] = np.linspace(1, 0, n - int(28.6 * SR)) ** 1.5
    mix = np.stack([L * fade, R * fade], axis=1)
    mix = np.tanh(normaliser(mix, 0.95) * 1.2) * 0.85  # légère saturation « master »
    ecrire(OUT / "musique.wav", mix)


# ---------------------------------------------------------------- bruitages
def sfx():
    d = OUT / "sfx"

    # Ambiance ville futuriste (bourdonnement, vent, trafic lointain) 30 s
    t = t_axis(DUREE)
    hum = (np.sin(2 * np.pi * 55 * t) * 0.05 + np.sin(2 * np.pi * 110.5 * t) * 0.03) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.2 * t))
    vent = lp(rng.standard_normal(len(t)), 500) * 0.25 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * t + 1))
    trafic = bp(rng.standard_normal(len(t)), 150, 1200) * 0.12
    amb_L = hum + vent + trafic
    amb_R = hum + np.roll(vent, 9000) + np.roll(trafic, 5000)
    ecrire(d / "ambiance-ville.wav", np.stack([normaliser(amb_L, 0.5), normaliser(amb_R, 0.5)], axis=1))

    # Voiture volante qui passe (Doppler + panoramique)
    t = t_axis(1.6)
    p = (t - 0.8) / 0.8
    f = 180 * (1 - 0.25 * np.tanh(p * 3))
    moteur = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * np.sin(2 * np.pi * np.cumsum(f * 2.01) / SR)
    souffle = bp(rng.standard_normal(len(t)), 400, 5000)
    proche = np.exp(-(p ** 2) * 4)
    x = (lp(moteur, 1500) * 0.4 + souffle * 0.5) * proche
    pan = (np.tanh(p * 2) + 1) / 2
    ecrire(d / "voiture-volante.wav", np.stack([x * (1 - pan) * 1.4, x * pan * 1.4], axis=1))

    # Whoosh (coupes / mouvements de caméra)
    t = t_axis(0.6)
    nz = rng.standard_normal(len(t))
    w = sweep_lp(nz, 400, 7000) * np.sin(np.pi * t / 0.6) ** 2
    ecrire(d / "whoosh.wav", normaliser(reverb(w, 0.8, 0.25), 0.8))

    # Kangoo : arrivée moteur électrique + freinage + crissement
    t = t_axis(2.2)
    f = np.where(t < 1.3, 90 + 140 * (t / 1.3), 230 * np.exp(-(t - 1.3) * 3))
    mot = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4 + np.sin(2 * np.pi * np.cumsum(f * 3) / SR) * 0.15
    mot = lp(mot, 2500) * np.clip(t / 0.4, 0, 1) * np.where(t < 1.6, 1, np.exp(-(t - 1.6) * 6))
    pneu = bp(rng.standard_normal(len(t)), 1800, 4500) * 0.35
    pneu *= np.where((t > 1.05) & (t < 1.65), np.sin(np.pi * (t - 1.05) / 0.6), 0)
    souffle = bp(rng.standard_normal(len(t)), 200, 3000) * 0.3 * np.exp(-((t - 1.0) / 0.5) ** 2)
    ecrire(d / "kangoo.wav", normaliser(reverb(mot + pneu + souffle, 1.0, 0.2), 0.85))

    # Brillance « ting » (logo doré)
    t = t_axis(1.2)
    ting = sum(np.sin(2 * np.pi * f0 * t) * np.exp(-t * k) for f0, k in [(2093, 4), (3136, 5), (4186, 7), (5274, 9)])
    ecrire(d / "ting.wav", normaliser(reverb(ting, 1.5, 0.4), 0.6))

    # Carte sortie de la poche (swish papier)
    t = t_axis(0.35)
    sw = bp(rng.standard_normal(len(t)), 2000, 9000) * np.sin(np.pi * t / 0.35) ** 3
    ecrire(d / "carte.wav", normaliser(sw, 0.6))

    # Activation hologramme : glissando + scintillement + glitchs
    t = t_axis(1.8)
    gl = np.sin(2 * np.pi * np.cumsum(300 + 1400 * (t / 1.8) ** 1.5) / SR) * 0.3
    sc = np.zeros_like(t)
    for i in range(24):
        t0 = 0.1 + i * 0.065
        f0 = note(81 + [0, 3, 7, 12, 15, 19][i % 6])
        k = int(t0 * SR)
        tt = t[: len(t) - k]
        sc[k:] += np.sin(2 * np.pi * f0 * tt) * np.exp(-tt * 12) * 0.25
    glitch = (rng.random(len(t)) < 0.002).astype(float)
    glitch = lp(np.convolve(glitch, np.ones(400), "same") * rng.choice([-1, 1], len(t)), 4000) * 0.3
    x = (gl + sc + glitch) * env(len(t), 0.05, 0.3, 0.7, 0.6)
    ecrire(d / "hologramme.wav", normaliser(reverb(x, 2.0, 0.45), 0.8))

    # Bourdonnement holographique (boucle 5 s)
    t = t_axis(5.0)
    hb = (np.sin(2 * np.pi * 220 * t) + 0.5 * np.sin(2 * np.pi * 330.7 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 6 * t))
    hb = lp(hb, 1200) * 0.2 + bp(rng.standard_normal(len(t)), 3000, 8000) * 0.03
    ecrire(d / "holo-boucle.wav", normaliser(hb, 0.4))

    # Traversée de l'hologramme (whoosh long + reverse)
    t = t_axis(1.0)
    nz = rng.standard_normal(len(t))
    tr = sweep_lp(nz, 200, 12000) * (t / 1.0) ** 2
    tr += np.sin(2 * np.pi * np.cumsum(100 + 2000 * t ** 3) / SR) * 0.3 * t
    ecrire(d / "traversee.wav", normaliser(reverb(tr, 1.2, 0.3), 0.85))

    # Pas (talons/baskets légers sur sol mouillé)
    t = t_axis(0.18)
    pas = lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 40) + bp(rng.standard_normal(len(t)), 3000, 8000) * np.exp(-t * 60) * 0.3
    ecrire(d / "pas.wav", normaliser(pas, 0.5))

    # Apparition des coordonnées (tic doré)
    t = t_axis(0.4)
    tic = (np.sin(2 * np.pi * 1760 * t) * np.exp(-t * 18) + np.sin(2 * np.pi * 2640 * t) * np.exp(-t * 25) * 0.5)
    ecrire(d / "tic.wav", normaliser(reverb(tic, 0.8, 0.3), 0.5))

    # Coup final (logo)
    t = t_axis(2.0)
    hit = np.sin(2 * np.pi * np.cumsum(40 + 80 * np.exp(-t * 6)) / SR) * np.exp(-t * 2.5)
    hit += reverb(bp(rng.standard_normal(len(t)), 300, 6000) * np.exp(-t * 10), 2.0, 0.6) * 0.5
    ecrire(d / "impact.wav", normaliser(hit, 0.9))


if __name__ == "__main__":
    musique()
    sfx()
