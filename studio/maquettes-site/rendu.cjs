const { chromium } = require('playwright');
(async () => {
const path = require('path');
const pages = ['01-accueil','02-carte','03-personnalisation','04-panier','05-validation'];
const dsf = Number(process.argv[2] || 1);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 1500 }, deviceScaleFactor: dsf });
for (const n of pages) {
  await p.goto('file://' + path.resolve(n + '.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  await p.screenshot({ path: `rendus/${n}.png` });
}
await b.close();
console.log('ok');
})();
