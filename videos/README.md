# 🎬 Studio vidéo Vision06

Environnement de création vidéo **100 % gratuit**, isolé du site (rien en dehors de `videos/` n'est modifié).

| Outil | Rôle |
|---|---|
| **Remotion 4** | Vidéo en React (timeline, animations, rendu MP4) |
| **Three.js + React Three Fiber + drei** (`@remotion/three`) | Scènes 3D |
| `@remotion/transitions` | Transitions : fade, slide, wipe, flip, clock-wipe |
| `@remotion/motion-blur` | Traînées / flou de mouvement |
| `@remotion/noise`, `@remotion/shapes`, `@remotion/paths` | Motion design 2D (bruit de Perlin, formes, tracés animés) |
| `@remotion/lottie`, `@remotion/google-fonts`, `@remotion/fonts`, `@remotion/layout-utils`, `@remotion/media` | Lottie, polices, mesure de texte, audio/vidéo |
| `@remotion/effects` | Effets GPU (flou, glow, chromatic aberration… — voir la note plus bas) |
| **FFmpeg** | Export optimisé iPhone, musique d'ambiance, traitement audio |
| **Piper TTS** (hors ligne) | Voix off françaises : `fr-siwis-medium` (femme), `fr-gilles-low` (homme) |
| **Skills officiels Remotion** (`.claude/skills/`) | 14 skills pour Claude Code (bonnes pratiques, 3D, transitions, rendu, sous-titres…) |

## Installation (nouvelle machine / nouvelle session)

```bash
cd videos
bash scripts/installer.sh
```

## Utilisation

```bash
npm run studio                    # aperçu interactif dans le navigateur (http://localhost:3000)
npm run voix                      # (re)génère les voix off de voix/demo.json
npm run render:demo               # exporte out/demo.mp4 (prêt pour iPhone)
bash scripts/render.sh Test3D     # exporte n'importe quelle composition
bash scripts/ambiance.sh 60       # nappe musicale libre de droits de 60 s
```

### Changer le texte de la voix off
Modifier `voix/demo.json` (texte de chaque scène, voix, vitesse), puis `npm run voix`.
La durée de chaque scène s'adapte automatiquement à la longueur de la voix
(`calculateMetadata` lit `public/audio/demo/manifest.json`).

## Arborescence

```
videos/
├── src/
│   ├── Root.tsx                 # liste des compositions
│   ├── theme.ts                 # couleurs + polices locales
│   ├── demo/                    # vidéo démo (intro 2D, 3D, motion design, outro)
│   └── components/
│       ├── cinema/              # Grain, Vignette, Letterbox, LightLeak, SousTitre
│       └── three/Logo3D.tsx     # scène 3D R3F pilotée par la frame
├── voix/demo.json               # script de la voix off
├── scripts/                     # installer, voix (Piper), ambiance (FFmpeg), render
├── public/                      # audio, polices (servies via staticFile)
├── exports/                     # MP4 finaux versionnés (téléchargeables depuis GitHub)
└── .claude/skills/              # skills officiels Remotion
```

## Pub « Classic Burger 06 » (composition `ClassicBurger06`)

Publicité verticale 30 s, 1080×1920, 30 i/s, avec deux personnages originaux (Momo et Lina),
une ville futuriste 3D, un ludospace noir et or, une carte de visite holographique et un final noir et or.

```bash
.venv/bin/python scripts/dialogues.py voix/classic-burger.json   # voix + données de synchro labiale
.venv/bin/python scripts/audio_classic_burger.py                 # musique originale + bruitages
bash scripts/render.sh ClassicBurger06 classic-burger-06         # export MP4
```

- Dialogues : `voix/classic-burger.json` (voix Piper Tom pour Momo, Siwis pour Lina).
- Synchro labiale : ouverture, largeur et sifflantes de la bouche calculées image par image depuis l'audio.
- Découpage des plans : `src/classic-burger/types.ts` (`PLANS`, `REPLIQUES`).
- Musique et bruitages synthétisés par code (numpy/scipy) : aucun sample externe, libres de droits.

## Format d'export iPhone

H.264 High (avc1) · yuv420p · BT.709 · AAC-LC 48 kHz stéréo · `+faststart`.
Lisible directement dans Photos, Fichiers et Safari ; partageable sur Instagram, TikTok, WhatsApp.
Pour télécharger sur iPhone depuis GitHub : ouvrir `videos/exports/demo.mp4` → **View raw / Download**,
puis Partager → **Enregistrer la vidéo**.

## Notes

- Les animations 3D doivent être pilotées par `useCurrentFrame()` (jamais `useFrame()` de R3F), sinon scintillement au rendu.
- Les polices sont locales (`public/fonts`, licence OFL) : aucun appel réseau au rendu.
- Les effets `@remotion/effects` basés sur WebGPU (comme `lightLeak()`) ne s'affichent pas correctement
  dans le Chrome headless de l'environnement cloud ; la light leak du projet est donc faite en CSS (`components/cinema/LightLeak.tsx`).
- Licence Remotion : gratuite pour les particuliers et les entreprises de 3 personnes maximum
  (voir le skill `remotion-license`).
