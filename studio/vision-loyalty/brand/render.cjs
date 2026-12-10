// Génère toutes les déclinaisons PNG de la marque à partir de icon.svg (sharp)
const sharp = require("../web/node_modules/sharp");
const fs = require("fs");
const svg = fs.readFileSync(__dirname + "/icon.svg");
const fg = Buffer.from(fs.readFileSync(__dirname + "/icon.svg", "utf8").replace(/<rect width="1024" height="1024" fill="url\(#bg\)"\/>/, "").replace(/<g transform[\s\S]*?<\/g>/, ""));
const out = (p) => { fs.mkdirSync(require("path").dirname(p), { recursive: true }); return p; };
(async () => {
  const M = __dirname + "/../mobile/assets/", W = __dirname + "/../web/";
  await sharp(svg).resize(1024).png().toFile(out(__dirname + "/icon-1024.png"));
  await sharp(svg).resize(1024).flatten({ background: "#07060B" }).png().toFile(M + "icon.png");
  await sharp(fg, { density: 300 }).resize(640).extend({ top: 192, bottom: 192, left: 192, right: 192, background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile(M + "android-icon-foreground.png");
  await sharp(fg, { density: 300 }).resize(1024).png().toFile(M + "splash-icon.png");
  await sharp(fg, { density: 300 }).resize(640).extend({ top: 192, bottom: 192, left: 192, right: 192, background: { r: 0, g: 0, b: 0, alpha: 0 } }).ensureAlpha().modulate({ brightness: 3 }).greyscale().png().toFile(M + "android-icon-monochrome.png");
  await sharp(svg).resize(48).png().toFile(M + "favicon.png");
  for (const [n, s] of [["icon.png", 29], ["icon@2x.png", 58], ["icon@3x.png", 87], ["logo.png", 50], ["logo@2x.png", 100], ["logo@3x.png", 150]])
    await sharp(svg).resize(s).png().toFile(out(W + "assets/pass/" + n));
  await sharp(svg).resize(512).png().toFile(out(W + "app/icon.png"));
  await sharp(svg).resize(180).png().toFile(W + "app/apple-icon.png");
  console.log("ok");
})();
