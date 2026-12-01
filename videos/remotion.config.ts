import {Config} from '@remotion/cli/config';
import {existsSync} from 'node:fs';

// Sortie compatible iPhone : H.264 + AAC, yuv420p (lisible par Photos / Fichiers / Safari).
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setAudioCodec('aac');
Config.setColorSpace('bt709');
Config.setCrf(18);
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setOverwriteOutput(true);

// WebGL (Three.js / React Three Fiber / @remotion/effects) en rendu headless.
Config.setChromiumOpenGlRenderer('angle');

// Utilise le Chromium déjà installé dans l'environnement cloud s'il existe
// (évite un téléchargement). Sur une autre machine, Remotion télécharge le sien.
const localHeadless =
  '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
if (!process.env.REMOTION_BROWSER && existsSync(localHeadless)) {
  Config.setBrowserExecutable(localHeadless);
}
if (process.env.REMOTION_BROWSER) {
  Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
}
