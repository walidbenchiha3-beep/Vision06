"""Voix off ElevenLabs en une prise (Liam, eleven_v4) -> audio/voix/voix.wav ; clé injectée par le proxy."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'BanavFood-Cannes-Premium-3D' / 'scripts'))
from voix_elevenlabs import generer, VOIX_RETENUE
TEXTE = ("Cannes, préparez-vous… Banav’ Food passe au niveau supérieur. Retrouvez toutes vos spécialités préférées, "
         "composez vos menus selon vos envies et commandez directement depuis votre téléphone. Plus simple, plus rapide, "
         "toujours aussi gourmand. Une toute nouvelle expérience arrive. Banav’ Food, restez connectés… Ce n’est que le début.")
print(round(generer(TEXTE, VOIX_RETENUE, Path(__file__).resolve().parent.parent / 'audio' / 'voix' / 'voix.wav'), 2), 's')
