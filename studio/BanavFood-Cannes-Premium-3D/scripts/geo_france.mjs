// Géographie réelle (Natural Earth 1:50m via world-atlas) : contour de la France métropolitaine,
// projeté en conique conforme, + positions de Lyon et Cannes. Sortie : assets/geo/france.json
import {createRequire} from 'node:module';
import {readFileSync, writeFileSync} from 'node:fs';
const OM = process.argv[2];
const require = createRequire(OM + '/package.json');
const topojson = require('topojson-client');
const d3 = await import(OM + '/node_modules/d3-geo/src/index.js');
const world = JSON.parse(readFileSync(OM + '/node_modules/world-atlas/countries-50m.json', 'utf8'));
const pays = topojson.feature(world, world.objects.countries).features;
const fr = pays.find((f) => f.properties.name === 'France');
// garder uniquement la métropole + Corse (longitude -6..10, latitude 41..52)
const polys = fr.geometry.coordinates.filter((p) => p[0].every(([x, y]) => x > -6 && x < 10 && y > 41 && y < 52));
const metro = {type: 'Feature', geometry: {type: 'MultiPolygon', coordinates: polys}};
const voisins = pays.filter((f) => ['Spain', 'Italy', 'Switzerland', 'Germany', 'Belgium', 'Luxembourg', 'Monaco', 'Andorra'].includes(f.properties.name));
const proj = d3.geoConicConformal().parallels([44, 49]).rotate([-3, 0]).fitExtent([[-1, -1], [1, 1]], metro);
const ring = (r) => r.map((c) => proj(c).map((v) => +v.toFixed(4)));
const sortie = {
  source: 'Natural Earth 1:50m (world-atlas), projection conique conforme',
  france: polys.map((p) => p.map(ring)),
  voisins: voisins.flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map((p) => p.map(ring))),
  villes: {Lyon: proj([4.8357, 45.764]), Cannes: proj([7.0174, 43.5528]), Paris: proj([2.3522, 48.8566])},
};
writeFileSync('assets/geo/france.json', JSON.stringify(sortie));
writeFileSync('assets/geo/france.js', 'window.BF_GEO = ' + JSON.stringify(sortie) + ';');
console.log('anneaux France:', sortie.france.length, '· Lyon', sortie.villes.Lyon, '· Cannes', sortie.villes.Cannes);
