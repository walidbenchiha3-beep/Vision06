#!/usr/bin/env node
// Rend la vidéo décrite par studio/projet.json.
//
//   node scripts/rendu.mjs apercu   # 540x960, rapide, + planche de vignettes PNG
//   node scripts/rendu.mjs final    # 1080x1920, 60 i/s, H.264 + AAC, compatible iPhone
import {execFileSync, spawnSync} from 'node:child_process';
import {copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, extname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const STUDIO = join(dirname(fileURLToPath(import.meta.url)), '..');
const REMOTION = join(STUDIO, 'remotion');
const PUBLIC = join(REMOTION, 'public');
const mode = process.argv[2] === 'final' ? 'final' : 'apercu';
const projet = JSON.parse(readFileSync(join(STUDIO, 'projet.json'), 'utf8'));

const ffprobe = (f, entries) =>
  execFileSync('ffprobe', ['-v', 'error', '-show_entries', entries, '-of', 'json', f]).toString();
const duree = (f) => Number(JSON.parse(ffprobe(f, 'format=duration')).format.duration);

// 1. Photos : studio/photos -> remotion/public/photos (HEIC converties en JPEG)
const IMAGES = ['.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif'];
rmSync(join(PUBLIC, 'photos'), {recursive: true, force: true});
mkdirSync(join(PUBLIC, 'photos'), {recursive: true});
const photos = [];
for (const f of readdirSync(join(STUDIO, 'photos')).sort()) {
  const ext = extname(f).toLowerCase();
  if (!IMAGES.includes(ext)) continue;
  const base = f.slice(0, -ext.length).replace(/[^\w.-]+/g, '_');
  const src = join(STUDIO, 'photos', f);
  if (ext === '.heic' || ext === '.heif') {
    const dst = `${base}.jpg`;
    const r = spawnSync(join(STUDIO, '.venv', 'bin', 'python'), ['-I', join(STUDIO, 'scripts', 'heic_vers_jpeg.py'), src, join(PUBLIC, 'photos', dst)]);
    if (r.status !== 0) {
      console.warn(`⚠ ${f} : conversion HEIC impossible (relancez bash studio/setup.sh ou envoyez la photo en JPEG)`);
      continue;
    }
    photos.push({nom: f, chemin: `photos/${dst}`});
  } else {
    copyFileSync(src, join(PUBLIC, 'photos', base + ext));
    photos.push({nom: f, chemin: `photos/${base + ext}`});
  }
}
let indexPhoto = 0;
const scenes = projet.scenes.map((s) => {
  if (!s.photo) return {texte: s.texte};
  if (s.photo === 'auto') {
    const p = photos[indexPhoto++];
    return p ? {texte: s.texte, photo: p.chemin} : {texte: s.texte};
  }
  const p = photos.find((x) => x.nom === s.photo);
  if (!p) console.warn(`⚠ Photo introuvable dans studio/photos : ${s.photo}`);
  return p ? {texte: s.texte, photo: p.chemin} : {texte: s.texte};
});

// 2. Voix off et musique
const copierAudio = (dossier, nomFichier) => {
  rmSync(join(PUBLIC, dossier), {recursive: true, force: true});
  if (!nomFichier) return null;
  const src = join(STUDIO, dossier, nomFichier);
  if (!existsSync(src)) return null;
  mkdirSync(join(PUBLIC, dossier), {recursive: true});
  copyFileSync(src, join(PUBLIC, dossier, nomFichier));
  return {chemin: `${dossier}/${nomFichier}`, duree: duree(src)};
};
const voix = copierAudio('voix', 'voix-off.wav');
const musique = copierAudio('musique', projet.musique);
const dureeSecondes = Math.max(projet.dureeMinSecondes || 10, voix ? voix.duree + 1.5 : 0);

const props = {
  titre: projet.titre,
  sousTitre: projet.sousTitre,
  scenes,
  outro: projet.outro,
  voixOff: voix?.chemin ?? null,
  musique: musique?.chemin ?? null,
  volumeMusique: projet.volumeMusique ?? 0.25,
  dureeSecondes,
  couleurPrimaire: projet.couleurPrimaire,
  couleurSecondaire: projet.couleurSecondaire,
};
const fichierProps = join(REMOTION, '.props.json');
writeFileSync(fichierProps, JSON.stringify(props, null, 2));
console.log(`Photos : ${photos.length} · voix off : ${voix ? voix.duree.toFixed(1) + ' s' : 'aucune'} · durée : ${dureeSecondes.toFixed(1)} s`);

// 3. Rendu Remotion
mkdirSync(join(STUDIO, 'exports'), {recursive: true});
const sortie = join(STUDIO, 'exports', mode === 'final' ? `${projet.nom}-1080x1920-60fps.mp4` : `${projet.nom}-apercu.mp4`);
const opts = mode === 'final'
  ? ['--crf=18', '--audio-codec=aac', '--audio-bitrate=192k']
  : ['--scale=0.5', '--crf=28', '--audio-codec=aac', '--audio-bitrate=128k'];
const debut = Date.now();
const r = spawnSync('npx', ['remotion', 'render', 'src/index.ts', 'Futuriste', sortie, `--props=${fichierProps}`, ...opts], {
  cwd: REMOTION,
  stdio: 'inherit',
});
if (r.status !== 0) process.exit(r.status ?? 1);

// 4. Vérification réelle du fichier produit
const info = JSON.parse(ffprobe(sortie, 'stream=codec_type,codec_name,width,height,r_frame_rate,pix_fmt:format=duration,size'));
const v = info.streams.find((s) => s.codec_type === 'video');
const a = info.streams.find((s) => s.codec_type === 'audio');
console.log(`\n✔ ${sortie}`);
console.log(`  vidéo ${v.codec_name} ${v.width}x${v.height} @ ${v.r_frame_rate} i/s ${v.pix_fmt} · audio ${a ? a.codec_name : 'aucun'}`);
console.log(`  ${Number(info.format.duration).toFixed(2)} s · ${(info.format.size / 1e6).toFixed(1)} Mo · rendu en ${((Date.now() - debut) / 1000).toFixed(0)} s`);

if (mode === 'apercu') {
  const planche = sortie.replace(/\.mp4$/, '-planche.png');
  const d = Number(info.format.duration);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', sortie, '-vf', `fps=6/${d.toFixed(3)},scale=270:-1,tile=6x1:padding=6:color=black`, '-frames:v', '1', planche]);
  console.log(`  planche de vignettes : ${planche}`);
}
