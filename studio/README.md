# Studio vidéo Vision06

Créer des vidéos verticales futuristes (1080 × 1920, 60 i/s) en discutant avec Claude Code sur iPhone.

## Ce qui est installé (testé réellement)

| Outil | Version | Rôle |
|---|---|---|
| Remotion | 4.0.548 | Vidéo en React, rendu MP4 |
| Three.js | r187 (+ @react-three/fiber 8) | Scènes 3D |
| GSAP | 3.15.1 | Animations de texte et timelines |
| HyperFrames | 0.10.15 | Vidéo en HTML + GSAP |
| OpenMontage | dernière version | Agent de production vidéo (pipelines, 164 outils) |
| FFmpeg | 6.1.1 (libx264) | Encodage, vérifications |
| Chromium (Playwright) | 158 | Rendu WebGL sans GPU (SwiftShader) |
| Piper | 1.9 | Voix off française gratuite : `fr_FR-siwis-medium` (femme), `fr_FR-tom-medium` (homme) |
| ElevenLabs | API v1 | Voix premium (consomme votre quota, accord exigé) |

## Utilisation depuis l'iPhone

Écrivez simplement à Claude, par exemple :

> Fais une vidéo futuriste sur mon entreprise avec ces 3 photos. Voix off : « … ». Couleurs or et violet.

Claude copie les photos dans `photos/`, remplit `projet.json`, génère la voix, vous envoie un **aperçu** (MP4 540×960 + planche de vignettes), puis le **MP4 final** 1080×1920 à 60 i/s, que vous ouvrez dans l'app Claude et enregistrez dans Photos (bouton Partager → Enregistrer la vidéo).

## Commandes

```bash
bash studio/setup.sh               # installer / réparer (idempotent)
bash studio/scripts/verifier.sh    # tester chaque outil
node studio/scripts/voix.mjs       # voix off (Piper, gratuit)
node studio/scripts/voix.mjs --elevenlabs --confirmer-depense   # ElevenLabs
node studio/scripts/rendu.mjs apercu
node studio/scripts/rendu.mjs final
```

## Format de sortie
H.264 High 4.2, yuv420p, BT.709, AAC 48 kHz, `moov` en tête (lecture immédiate), voix normalisée à −16 LUFS.
Temps de rendu mesuré : environ 9 s de calcul par seconde de vidéo finale (4 cœurs, sans GPU).

## Limites connues
- Pas de prévisualisation interactive en direct (Remotion Studio / HyperFrames Studio tournent dans le conteneur et ne sont pas accessibles depuis l'iPhone) : on passe par les aperçus MP4 et PNG.
- Les exports ne sont pas versionnés dans Git (`exports/` est ignoré) : récupérez-les via l'app Claude.
- Le conteneur est éphémère : ce qui compte est versionné ici ou réinstallé par `setup.sh`.
