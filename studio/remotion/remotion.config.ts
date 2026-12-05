import {Config} from '@remotion/cli/config';

// Rendu sans GPU dans le conteneur cloud : WebGL logiciel (SwiftShader/ANGLE).
Config.setChromiumOpenGlRenderer('swangle');
Config.setVideoImageFormat('jpeg');
Config.setCodec('h264');
Config.setPixelFormat('yuv420p'); // compatibilité Photos iPhone / QuickTime
Config.setColorSpace('bt709');
Config.setCrf(18);
Config.setConcurrency(4);
Config.setOverwriteOutput(true);
Config.setBrowserExecutable('/opt/pw-browsers/chromium_headless_shell');
