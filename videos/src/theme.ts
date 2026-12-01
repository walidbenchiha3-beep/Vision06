import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

// Polices locales (licence SIL OFL) : aucun appel réseau pendant le rendu.
const policesLocales = [
  {family: 'Montserrat', weight: '400', file: 'montserrat-latin-400-normal.woff2'},
  {family: 'Montserrat', weight: '800', file: 'montserrat-latin-800-normal.woff2'},
  {family: 'Montserrat', weight: '900', file: 'montserrat-latin-900-normal.woff2'},
  {family: 'Inter', weight: '400', file: 'inter-latin-400-normal.woff2'},
  {family: 'Inter', weight: '600', file: 'inter-latin-600-normal.woff2'},
];
for (const p of policesLocales) {
  loadFont({family: p.family, weight: p.weight, url: staticFile(`fonts/${p.file}`), format: 'woff2'});
}

export const polices = {
  titre: 'Montserrat, sans-serif',
  texte: 'Inter, sans-serif',
};

export const couleurs = {
  nuit: '#05060f',
  encre: '#0d1030',
  bleu: '#3d7bff',
  cyan: '#38e1ff',
  violet: '#8b5cf6',
  or: '#ffc857',
  blanc: '#f5f7ff',
};
