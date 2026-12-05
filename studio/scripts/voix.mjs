#!/usr/bin/env node
// Génère la voix off française de studio/projet.json -> studio/voix/voix-off.wav
//
//   node scripts/voix.mjs                 # moteur défini dans projet.json (piper par défaut, gratuit, hors ligne)
//   node scripts/voix.mjs --piper         # force Piper (gratuit)
//   node scripts/voix.mjs --elevenlabs --confirmer-depense
//                                         # ElevenLabs : consomme des crédits de votre compte,
//                                         # refusé sans --confirmer-depense
import {execFileSync, spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {homedir} from 'node:os';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const STUDIO = join(dirname(fileURLToPath(import.meta.url)), '..');
const projet = JSON.parse(readFileSync(join(STUDIO, 'projet.json'), 'utf8'));
const args = new Set(process.argv.slice(2));
const moteur = args.has('--elevenlabs') ? 'elevenlabs' : args.has('--piper') ? 'piper' : projet.moteurVoix || 'piper';
const texte = (projet.voixOffTexte || '').trim();
if (!texte) {
  console.error('projet.json : "voixOffTexte" est vide.');
  process.exit(1);
}
mkdirSync(join(STUDIO, 'voix'), {recursive: true});
const sortie = join(STUDIO, 'voix', 'voix-off.wav');
const brut = join(STUDIO, 'voix', 'voix-off-brut.wav');

const duree = (f) =>
  Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim());

if (moteur === 'piper') {
  const voix = projet.voixPiper || 'fr_FR-siwis-medium';
  const dossier = join(homedir(), '.piper', 'models');
  const py = join(STUDIO, '.venv', 'bin', 'python');
  if (!existsSync(py)) {
    console.error('Piper absent : lancez d\'abord  bash studio/setup.sh');
    process.exit(1);
  }
  if (!existsSync(join(dossier, `${voix}.onnx`))) {
    console.log(`Téléchargement de la voix ${voix}…`);
    mkdirSync(dossier, {recursive: true});
    execFileSync(py, ['-m', 'piper.download_voices', '--download-dir', dossier, voix], {stdio: 'inherit'});
  }
  const r = spawnSync(join(STUDIO, '.venv', 'bin', 'piper'), ['--model', join(dossier, `${voix}.onnx`), '--output_file', brut, '--sentence_silence', '0.35'], {input: texte, stdio: ['pipe', 'inherit', 'inherit']});
  if (r.status !== 0) process.exit(r.status ?? 1);
} else if (moteur === 'elevenlabs') {
  if (!args.has('--confirmer-depense')) {
    console.error(`ElevenLabs facture au caractère (${texte.length} caractères ici).`);
    console.error('Relancez avec --confirmer-depense uniquement après accord explicite.');
    process.exit(2);
  }
  // Clé : variable ELEVENLABS_API_KEY, ou injectée par le proxy de l'environnement cloud
  // (dans ce cas une valeur factice suffit, le proxy la remplace).
  const cle = process.env.ELEVENLABS_API_KEY || 'injectee-par-le-proxy';
  const voiceId = projet.voixElevenLabs || 'Xb7hH8MSUJpSbSDYk0k2'; // « Alice », multilingue (lit le français avec eleven_multilingual_v2)
  const rep = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: {'xi-api-key': cle, 'Content-Type': 'application/json', Accept: 'audio/mpeg'},
    body: JSON.stringify({
      text: texte,
      model_id: 'eleven_multilingual_v2',
      language_code: 'fr',
      voice_settings: {stability: 0.45, similarity_boost: 0.8, style: 0.3, use_speaker_boost: true},
    }),
  });
  if (!rep.ok) {
    console.error(`ElevenLabs a répondu ${rep.status} : ${(await rep.text()).slice(0, 400)}`);
    process.exit(1);
  }
  const mp3 = join(STUDIO, 'voix', 'voix-off.mp3');
  writeFileSync(mp3, Buffer.from(await rep.arrayBuffer()));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', mp3, brut]);
} else {
  console.error(`Moteur inconnu : ${moteur}`);
  process.exit(1);
}
// Normalisation du volume (-16 LUFS, crête -1.5 dB) : niveau standard des réseaux sociaux, sans saturation
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', brut, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000', '-ac', '1', sortie]);
console.log(`Voix off (${moteur}) : ${sortie} — ${duree(sortie).toFixed(2)} s`);
