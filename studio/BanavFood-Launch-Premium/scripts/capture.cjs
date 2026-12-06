// capture des écrans (x3) + positions des zones tapées -> assets/ecrans/*.jpg|png, assets/ecrans/zones.json
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const SRC = path.resolve(__dirname, '../../maquettes-site/ecrans'), OUT = path.resolve(__dirname, '../assets/ecrans');
(async () => {
  const b = await chromium.launch(); const zones = {};
  for (const f of fs.readdirSync(SRC).filter(f => f.endsWith('.html'))) {
    const n = f.replace('.html', ''); const h = n === 'carte-long' ? 1500 : 848; const tr = n === 'carte-chrome';
    const p = await b.newPage({ viewport: { width: 394, height: h }, deviceScaleFactor: 3 });
    await p.goto('file://' + path.join(SRC, f)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(OUT, n + (tr ? '.png' : '.jpg')), omitBackground: tr, ...(tr ? {} : { type: 'jpeg', quality: 93 }) });
    if (n === 'perso-6' || n === 'panier' || n === 'validation') {
      for (const t of ['Escalope de poulet', 'Cordon bleu', 'Algérienne', 'Biggy', 'Gratinage', 'Boursin', 'Ajouter · 17,00 €', 'Valider la commande', 'Commander par WhatsApp']) {
        const l = p.getByText(t, { exact: false }).first();
        if (await l.count()) { const bb = await l.boundingBox(); if (bb) zones[n + ':' + t] = [Math.round(bb.x + bb.width / 2), Math.round(bb.y + bb.height / 2)]; }
      }
    }
    await p.close();
  }
  fs.writeFileSync(path.join(OUT, 'zones.json'), JSON.stringify(zones, null, 1)); await b.close(); console.log(Object.keys(zones).length, 'zones');
})();
