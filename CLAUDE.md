# Vision06 — studio vidéo

L'utilisateur pilote ce dépôt depuis Claude Code sur iPhone, sans ordinateur. Répondre en français.

## Règles permanentes
- Ne jamais modifier les anciens projets à la racine (`index.html`, `index (1).html`) ni rien hors de `studio/` sans accord explicite.
- Aucune dépense sans autorisation explicite : pas de synthèse ElevenLabs (`--confirmer-depense`), pas de fournisseur payant d'OpenMontage, pas d'achat de crédits. Piper (gratuit, hors ligne) est le moteur de voix par défaut.
- Ne jamais simuler un résultat : rendre, puis vérifier avec ffprobe et regarder des images extraites.

## Démarrage d'une session
Le script d'environnement lance `studio/setup.sh --complet`. Pour vérifier : `bash studio/scripts/verifier.sh`
(si quelque chose manque : `bash studio/setup.sh`).

## Fabriquer une vidéo (modèle Remotion « Futuriste »)
1. Photos envoyées dans le chat → copier dans `studio/photos/` (JPEG/PNG/WebP/HEIC).
2. Éditer `studio/projet.json` : titre, sous-titre, scènes (`"photo": "auto"` ou nom de fichier), texte de voix off, couleurs.
3. `node studio/scripts/voix.mjs` (Piper) — ElevenLabs seulement avec accord : `--elevenlabs --confirmer-depense`.
4. `node studio/scripts/rendu.mjs apercu` → envoyer `exports/*-apercu.mp4` et la planche PNG avec SendUserFile.
5. Après validation : `node studio/scripts/rendu.mjs final` → `exports/<nom>-1080x1920-60fps.mp4`, envoyé avec SendUserFile.

Code : `studio/remotion/src/Futuriste.tsx` (Three.js via @remotion/three, GSAP en timeline pausée positionnée à chaque image).
Variante HTML : `studio/hyperframes/futuriste/` (`npx hyperframes@0.10.15 check` puis `render --fps 60`).
Productions plus ambitieuses (pipelines agentiques, 164 outils) : OpenMontage dans `../openmontage` (lire son `AGENT_GUIDE.md`).

## Skills
`.claude/skills/` : hyperframes*, media-use, gsap-*, threejs-*, remotion-best-practices, motion-graphics, elevenlabs.
Mise à jour : `bash studio/setup.sh --skills`.
