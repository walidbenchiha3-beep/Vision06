"""Génère la voix off ElevenLabs scène par scène et mesure la durée réelle de chaque fichier.

  python3 scripts/voix_elevenlabs.py                  # toutes les scènes (voix retenue)
  python3 scripts/voix_elevenlabs.py --test           # test de casting : scène 1 avec chaque voix candidate
  python3 scripts/voix_elevenlabs.py --scene s4       # régénère une seule scène

La clé est injectée par le proxy de l'environnement : aucune clé dans ce fichier.
Chaque appel consomme le quota de caractères du compte ElevenLabs.
"""
import json, subprocess, sys, urllib.request
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
VOIX = RACINE / "audio" / "voix"
MODELE = "eleven_v4"
VOIX_RETENUE = "TX3LPaxmHKxFdv7VOQHJ"  # Liam (premade, autorisé en offre gratuite) — casting : meilleur score Whisper
CANDIDATES = {"liam": "TX3LPaxmHKxFdv7VOQHJ", "charlie": "IKne3meq5aSn9XLyUdCD", "will": "bIHbv24MWmeRgasZH58o"}

SCENES = {  # texte publicitaire v2 (refonte) — produits et ingrédients conformes à la carte et à la photo
    "s1": "Cannes, préparez-vous ! Banav’ Food vous a réservé une vague de gourmandise.",
    "s2": "Ici, on cultive les saveurs lyonnaises : le tacos, généreux et croustillant… et sa version gratinée, irrésistible.",
    "s3": "Côté burgers, laissez-vous tenter par nos smash burgers : pain brioché, steak boucher, cheddar fondant et sauce maison.",
    "s4": "Mais la vraie star, c’est elle : la pizza boisée. Du poulet, des poivrons, un fromage fondant… et une pâte dorée à souhait. Notre incontournable !",
    "s5": "Tenders, nuggets, cordon bleu, burgers, tacos… et de nombreuses nouveautés : il y en a pour toutes les envies.",
    "s6": "Pour commander, retrouvez-nous sur Snapchat : Banav Food zéro six.",
    "s7": "Banav Food. Les saveurs lyonnaises, à Cannes.",
}
REGLAGES = {"stability": 0.35, "similarity_boost": 0.8, "style": 0.5, "use_speaker_boost": True, "speed": 1.0}


def generer(texte: str, voice_id: str, sortie: Path, precedent: str | None = None, suivant: str | None = None) -> float:
    corps = {"text": texte, "model_id": MODELE, "language_code": "fr", "voice_settings": REGLAGES}
    # Contexte des phrases voisines : intonation continue d'une scène à l'autre.
    if precedent:
        corps["previous_text"] = precedent
    if suivant:
        corps["next_text"] = suivant
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128",
        data=json.dumps(corps).encode(),
        headers={"xi-api-key": "proxy-injected", "Content-Type": "application/json", "Accept": "audio/mpeg"},
    )
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            mp3 = r.read()
    except urllib.error.HTTPError as e:
        if "previous_text" in corps and e.code == 400:  # modèle sans contexte : on réessaie sans
            return generer(texte, voice_id, sortie)
        sys.exit(f"ElevenLabs {e.code} : {e.read()[:300]!r}")
    brut = sortie.with_suffix(".mp3")
    brut.write_bytes(mp3)
    # WAV 48 kHz ; on retire seulement le silence de début/fin (aucune accélération, aucune coupe de phrase).
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(brut), "-af",
                    "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.02,areverse,"
                    "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse",
                    "-ar", "48000", "-ac", "1", str(sortie)], check=True)
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(sortie)]))
    return d


if __name__ == "__main__":
    VOIX.mkdir(parents=True, exist_ok=True)
    if "--test" in sys.argv:
        for nom, vid in CANDIDATES.items():
            print(nom, f"{generer(SCENES['s1'], vid, VOIX / f'test-{nom}.wav'):.2f} s")
        sys.exit()
    cles = list(SCENES)
    cibles = [sys.argv[sys.argv.index("--scene") + 1]] if "--scene" in sys.argv else cles
    durees = json.loads((VOIX / "durees.json").read_text()) if (VOIX / "durees.json").exists() else {}
    for k in cibles:
        i = cles.index(k)
        d = generer(SCENES[k], VOIX_RETENUE, VOIX / f"{k}.wav",
                    SCENES[cles[i - 1]] if i else None, SCENES[cles[i + 1]] if i + 1 < len(cles) else None)
        durees[k] = round(d, 3)
        print(f"{k} : {d:.2f} s — {SCENES[k]}")
    (VOIX / "durees.json").write_text(json.dumps(durees, indent=2, ensure_ascii=False))
    print("total voix :", round(sum(durees.values()), 2), "s")
