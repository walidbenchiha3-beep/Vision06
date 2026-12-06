/* Scène 6 — Comment commander. Durée 8,4 s.
 * Smartphone 3D : recherche « banavfood06 », ajout du compte, ouverture de la conversation.
 * Puis le téléphone s'efface et un scooter de livraison traverse une carte stylisée de Cannes.
 * Interface : création originale aux codes de messagerie (accent jaune), sans logo ni écran officiels.
 * Voix (local) : « Snapchat »@3,78 · « Banav Food zéro six »@4,22–5,4 · « commande »@6,54 */
(function () {
  const T = window.THREE, BF = window.BF, E = BF.ease;
  const S = {scene: new T.Scene(), camera: BF.camera(36)};
  BF.scenes.s6 = S;
  const JAUNE = '#FFFC00';
  const PSEUDO = () => (window.BF_MARQUE && window.BF_MARQUE.snapchat) || 'banavfood06';
  const NOM = () => (window.BF_MARQUE && window.BF_MARQUE.nom) || 'BANAV FOOD';

  // ---------- écran du téléphone (canvas redessiné selon t) ----------
  const EW = 720, EH = 1560;
  function arrondi(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function avatar(g, cx, cy, r) {
    g.save(); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip();
    const logo = window.BF_MARQUE && window.BF_MARQUE.logo && BF.textures[window.BF_MARQUE.logo];
    if (logo && logo.image) { g.fillStyle = '#0b0806'; g.fillRect(cx - r, cy - r, r * 2, r * 2); g.drawImage(logo.image, cx - r * 0.8, cy - r * 0.8, r * 1.6, r * 1.6); }
    else { g.fillStyle = '#1b1410'; g.fillRect(cx - r, cy - r, r * 2, r * 2); g.fillStyle = '#f5b841'; g.font = `${r * 0.9}px Anton`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('B', cx, cy + r * 0.05); }
    g.restore(); g.strokeStyle = JAUNE; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
  }
  function dessinerEcran(g, t) {
    g.fillStyle = '#0f0f12'; g.fillRect(0, 0, EW, EH);
    g.textBaseline = 'middle';
    // barre d'état
    g.fillStyle = '#fff'; g.font = '600 30px Inter'; g.textAlign = 'left'; g.fillText('21:30', 60, 62);
    g.textAlign = 'right'; g.fillText('5G  ▮▮▮', EW - 60, 62);
    const chat = E.inOut(BF.prog(t, 5.25, 5.65)); // glissement vers la conversation
    g.save(); g.translate(-EW * chat, 0);
    // ===== écran « Ajouter des amis » =====
    g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '800 44px Inter'; g.fillText('Ajouter des amis', EW / 2, 170);
    arrondi(g, 40, 230, EW - 80, 96, 48); g.fillStyle = '#1f1f25'; g.fill();
    const n = Math.floor(BF.clamp((t - 1.2) / 2.6) * PSEUDO().length);
    const saisie = PSEUDO().slice(0, n);
    g.textAlign = 'left'; g.font = '600 40px Inter';
    g.fillStyle = saisie ? '#fff' : '#8a8a94'; g.fillText(saisie || 'Rechercher', 120, 280);
    g.strokeStyle = '#8a8a94'; g.lineWidth = 5; g.beginPath(); g.arc(84, 276, 15, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(95, 287); g.lineTo(106, 298); g.stroke();
    if (t > 1.0 && t < 4.1 && Math.floor(t * 2.4) % 2 === 0) { const wT = g.measureText(saisie).width; g.fillStyle = JAUNE; g.fillRect(124 + wT, 254, 4, 52); }
    // résultat
    const res = E.outBack(BF.prog(t, 4.05, 4.45));
    if (res > 0) {
      g.save(); g.globalAlpha = BF.clamp(res); g.translate(0, (1 - res) * 40);
      g.fillStyle = '#9a9aa4'; g.font = '700 28px Inter'; g.fillText('RÉSULTAT', 60, 400);
      arrondi(g, 40, 440, EW - 80, 190, 36); g.fillStyle = '#1a1a20'; g.fill();
      avatar(g, 132, 535, 62);
      g.fillStyle = '#fff'; g.font = '800 40px Inter'; g.fillText(NOM().replace(/\b(\w)(\w*)/g, (m, a, b) => a + b.toLowerCase()), 220, 510);
      g.fillStyle = '#b8b8c2'; g.font = '600 32px Inter'; g.fillText(PSEUDO(), 220, 560);
      const ajoute = t > 4.85;
      const tap = BF.prog(t, 4.7, 5.0), echelle = 1 - Math.sin(tap * Math.PI) * 0.08;
      g.save(); g.translate(560, 535); g.scale(echelle, echelle);
      arrondi(g, -80, -40, 160, 80, 40); g.fillStyle = ajoute ? '#2b2b33' : JAUNE; g.fill();
      g.fillStyle = ajoute ? '#fff' : '#111'; g.font = '800 30px Inter'; g.textAlign = 'center'; g.fillText(ajoute ? 'Ajouté ✓' : '+ Ajouter', 0, 2);
      g.restore();
      if (tap > 0 && tap < 1) { g.strokeStyle = `rgba(255,252,0,${1 - tap})`; g.lineWidth = 6; g.beginPath(); g.arc(560, 535, 40 + tap * 90, 0, Math.PI * 2); g.stroke(); }
      g.restore();
    }
    // ===== écran conversation =====
    g.translate(EW, 0);
    g.fillStyle = '#0f0f12'; g.fillRect(0, 0, EW, EH);
    g.fillStyle = '#fff'; g.font = '600 30px Inter'; g.textAlign = 'left'; g.fillText('21:30', 60, 62);
    avatar(g, 110, 175, 46);
    g.fillStyle = '#fff'; g.font = '800 38px Inter'; g.fillText(NOM().replace(/\b(\w)(\w*)/g, (m, a, b) => a + b.toLowerCase()), 180, 160);
    g.fillStyle = '#9a9aa4'; g.font = '600 26px Inter'; g.fillText(PSEUDO(), 180, 200);
    g.fillStyle = '#26262d'; g.fillRect(0, 250, EW, 2);
    g.fillStyle = '#7a7a84'; g.font = '600 26px Inter'; g.textAlign = 'center'; g.fillText('Nouvel ami ajouté', EW / 2, 310);
    // message envoyé par le client (illustratif, sans information commerciale)
    const msg = E.outBack(BF.prog(t, 6.05, 6.4));
    if (msg > 0) {
      g.save(); g.globalAlpha = BF.clamp(msg); g.translate(0, (1 - msg) * 30);
      g.fillStyle = '#ff5a5f'; g.font = '800 26px Inter'; g.textAlign = 'left'; g.fillText('MOI', 60, 400);
      g.fillStyle = '#ff5a5f'; g.fillRect(52, 425, 5, 70);
      g.fillStyle = '#fff'; g.font = '600 38px Inter'; g.fillText('Bonjour, je voudrais commander !', 76, 462);
      g.restore();
    }
    // champ de saisie
    arrondi(g, 40, EH - 170, EW - 80, 96, 48); g.fillStyle = '#1f1f25'; g.fill();
    g.fillStyle = '#8a8a94'; g.font = '600 34px Inter'; g.textAlign = 'left'; g.fillText('Envoyer un chat', 90, EH - 122);
    g.restore();
    // indicateur d'accueil
    arrondi(g, EW / 2 - 110, EH - 40, 220, 10, 5); g.fillStyle = '#ffffff99'; g.fill();
  }

  // ---------- scooter de livraison (silhouette originale) ----------
  function scooter() {
    const g = new T.Group();
    const peinture = new T.MeshStandardMaterial({color: 0xf2efe9, roughness: 0.3, metalness: 0.2});
    const accent = new T.MeshStandardMaterial({color: 0x161214, roughness: 0.35, metalness: 0.2});
    const noir = new T.MeshStandardMaterial({color: 0x111113, roughness: 0.5, metalness: 0.4});
    const roue = (z) => { const r = new T.Group(); const pneu = new T.Mesh(new T.TorusGeometry(0.32, 0.11, 12, 32), noir); pneu.rotation.y = Math.PI / 2; r.add(pneu);
      const jante = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.12, 16), new T.MeshStandardMaterial({color: 0x888890, metalness: 0.9, roughness: 0.25})); jante.rotation.z = Math.PI / 2; r.add(jante); r.position.set(0, 0.42, z); g.add(r); return r; };
    g.userData.roues = [roue(0.85), roue(-0.75)];
    const plancher = new T.Mesh(new T.BoxGeometry(0.42, 0.14, 1.1), noir); plancher.position.set(0, 0.48, 0); g.add(plancher);
    const capot = new T.Mesh(new T.CapsuleGeometry(0.3, 0.7, 6, 16), peinture); capot.rotation.x = Math.PI / 2; capot.position.set(0, 0.78, -0.55); g.add(capot);
    const tablier = new T.Mesh(new T.BoxGeometry(0.5, 0.95, 0.18), peinture); tablier.position.set(0, 0.95, 0.72); tablier.rotation.x = -0.25; g.add(tablier);
    const bande = new T.Mesh(new T.BoxGeometry(0.52, 0.12, 0.2), accent); bande.position.set(0, 0.85, 0.74); bande.rotation.x = -0.25; g.add(bande);
    const selle = new T.Mesh(new T.CapsuleGeometry(0.17, 0.55, 6, 12), noir); selle.rotation.x = Math.PI / 2; selle.position.set(0, 1.08, -0.45); g.add(selle);
    const guidon = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.75, 8), noir); guidon.rotation.z = Math.PI / 2; guidon.position.set(0, 1.5, 0.66); g.add(guidon);
    const phare = new T.Mesh(new T.SphereGeometry(0.09, 16, 12), new T.MeshBasicMaterial({color: 0xfff2d0})); phare.position.set(0, 1.35, 0.82); g.add(phare);
    const halo = BF.halo(0xffe6b0, 1.3, 0.9); halo.position.set(0, 1.35, 0.95); g.add(halo);
    const feu = BF.halo(0xff3020, 0.6, 0.9); feu.position.set(0, 1.0, -1.05); g.add(feu);
    // top-case de livraison aux couleurs de la marque
    // top-case noir avec le logo officiel (comme sur la carte du restaurant)
    const logoT = window.BF_MARQUE && BF.textures[window.BF_MARQUE.logo];
    const tex = BF.canvasTex(512, 512, (c, w) => {
      c.fillStyle = '#141012'; c.fillRect(0, 0, w, w);
      if (logoT && logoT.image) c.drawImage(logoT.image, w * 0.06, w * 0.06, w * 0.88, w * 0.88);
      else { c.fillStyle = '#f5b841'; c.font = '150px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BANAV', w / 2, w * 0.38); c.fillText('FOOD', w / 2, w * 0.68); }
    });
    const mLogo = new T.MeshStandardMaterial({map: tex, roughness: 0.4});
    const box = new T.Mesh(new T.BoxGeometry(0.48, 0.46, 0.48), [mLogo, mLogo, mLogo, accent, mLogo, mLogo]); // logo visible de dos, de dessus et de côté
    box.position.set(0, 1.5, -0.78); box.rotation.y = Math.PI / 2; g.add(box);
    // pilote stylisé (casque et veste, sans visage)
    const veste = new T.MeshStandardMaterial({color: 0x1a1a1f, roughness: 0.7});
    const torse = new T.Mesh(new T.CapsuleGeometry(0.22, 0.45, 6, 12), veste); torse.position.set(0, 1.55, -0.25); torse.rotation.x = 0.35; g.add(torse);
    const casque = new T.Mesh(new T.SphereGeometry(0.2, 20, 16), new T.MeshStandardMaterial({color: 0xff6a2b, roughness: 0.25, metalness: 0.3})); casque.position.set(0, 2.07, -0.08); g.add(casque);
    const visiere = new T.Mesh(new T.SphereGeometry(0.205, 20, 16, -0.9, 1.8, 1.0, 0.9), new T.MeshStandardMaterial({color: 0x050507, roughness: 0.05, metalness: 0.9})); visiere.position.copy(casque.position); g.add(visiere);
    [-1, 1].forEach((s) => { const bras = new T.Mesh(new T.CapsuleGeometry(0.06, 0.55, 4, 8), veste); bras.position.set(0.2 * s, 1.6, 0.25); bras.rotation.x = 1.05; g.add(bras);
      const jambe = new T.Mesh(new T.CapsuleGeometry(0.08, 0.5, 4, 8), veste); jambe.position.set(0.16 * s, 1.0, 0.05); jambe.rotation.x = 1.25; g.add(jambe); });
    return g;
  }

  S.construire = () => {
    const sc = S.scene;
    sc.background = new T.Color(0x06070b);
    sc.fog = new T.FogExp2(0x06070b, 0.028);
    sc.add(new T.AmbientLight(0xffffff, 0.3));
    const cle = new T.DirectionalLight(0xffe0c0, 1.5); cle.position.set(4, 10, 6); sc.add(cle);
    const bord = new T.DirectionalLight(0x6f8cff, 0.9); bord.position.set(-6, 3, -4); sc.add(bord);

    // ----- carte stylisée de Cannes (au sol, y = 0) -----
    const carte = BF.canvasTex(2048, 2048, (g, w) => {
      g.fillStyle = '#0a1426'; g.fillRect(0, 0, w, w); // mer
      // trait de côte stylisé : baie de Cannes, de la pointe Croisette à l'est au Suquet à l'ouest
      g.fillStyle = '#141019'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, w * 0.52);
      g.bezierCurveTo(w * 0.9, w * 0.62, w * 0.82, w * 0.56, w * 0.7, w * 0.6);
      g.bezierCurveTo(w * 0.56, w * 0.64, w * 0.45, w * 0.63, w * 0.36, w * 0.66);
      g.bezierCurveTo(w * 0.3, w * 0.68, w * 0.24, w * 0.64, w * 0.18, w * 0.62);
      g.bezierCurveTo(w * 0.1, w * 0.6, w * 0.05, w * 0.64, 0, w * 0.62); g.closePath(); g.fill();
      // rues : trame procédurale
      g.strokeStyle = 'rgba(255,240,220,0.10)'; g.lineWidth = 3;
      for (let i = 0; i < 26; i++) { g.beginPath(); g.moveTo(0, i * 80 - 40 + BF.hash(i) * 30); g.lineTo(w, i * 80 + 60 * BF.hash(i + 9)); g.stroke(); }
      for (let i = 0; i < 26; i++) { g.beginPath(); g.moveTo(i * 82 + BF.hash(i + 3) * 40, 0); g.lineTo(i * 82 - 120 + BF.hash(i + 5) * 60, w * 0.66); g.stroke(); }
      // îlots bâtis
      for (let i = 0; i < 520; i++) { const x = BF.hash(i * 2) * w, y = BF.hash(i * 2 + 1) * w * 0.6; g.fillStyle = `rgba(255,236,210,${0.03 + BF.hash(i + 7) * 0.05})`; g.fillRect(x, y, 30 + BF.hash(i) * 40, 20 + BF.hash(i + 1) * 30); }
      // la Croisette : boulevard de bord de mer lumineux
      g.strokeStyle = 'rgba(245,184,65,0.55)'; g.lineWidth = 8; g.beginPath(); g.moveTo(w * 0.36, w * 0.635);
      g.bezierCurveTo(w * 0.45, w * 0.605, w * 0.56, w * 0.61, w * 0.7, w * 0.575); g.bezierCurveTo(w * 0.8, w * 0.545, w * 0.88, w * 0.585, w * 0.96, w * 0.515); g.stroke();
      g.fillStyle = 'rgba(245,184,65,0.75)'; g.font = '700 46px Inter'; g.textAlign = 'center'; g.save(); g.translate(w * 0.6, w * 0.57); g.rotate(-0.12); g.fillText('LA CROISETTE', 0, 0); g.restore();
      g.fillStyle = 'rgba(255,244,230,0.85)'; g.font = '150px Anton'; g.fillText('CANNES', w * 0.5, w * 0.3);
      // houle fine sur la mer
      g.strokeStyle = 'rgba(120,160,255,0.08)'; g.lineWidth = 2;
      for (let y = w * 0.66; y < w; y += 22) { g.beginPath(); for (let x = 0; x <= w; x += 20) g.lineTo(x, y + Math.sin(x / 60 + y) * 4); g.stroke(); }
    });
    S.taille = 40;
    const sol = new T.Mesh(new T.PlaneGeometry(S.taille, S.taille), new T.MeshStandardMaterial({map: carte, roughness: 0.7, metalness: 0.1}));
    sol.rotation.x = -Math.PI / 2; sc.add(sol);
    // itinéraire lumineux (dans la ville, sans point de départ ni zone indiqués)
    const P = (u, v) => new T.Vector3((u - 0.5) * S.taille, 0.06, (v - 0.5) * S.taille);
    S.route = new T.CatmullRomCurve3([P(0.12, 0.2), P(0.25, 0.28), P(0.33, 0.42), P(0.46, 0.47), P(0.58, 0.52), P(0.7, 0.55), P(0.82, 0.5)]);
    const tube = new T.TubeGeometry(S.route, 300, 0.07, 8, false);
    S.tube = new T.Mesh(tube, new T.MeshBasicMaterial({color: 0xffd36b})); S.tubeN = tube.index.count; sc.add(S.tube);
    S.tubeHalo = new T.Mesh(new T.TubeGeometry(S.route, 300, 0.22, 8, false), new T.MeshBasicMaterial({color: 0xff8a3a, transparent: true, opacity: 0.25, blending: T.AdditiveBlending, depthWrite: false})); sc.add(S.tubeHalo);
    S.pin = BF.halo(0xffd36b, 2.2); S.pin.position.copy(S.route.getPoint(1)).setY(0.4); sc.add(S.pin);
    S.scoot = scooter(); S.scoot.scale.setScalar(0.9); sc.add(S.scoot);

    // ----- téléphone 3D (corps arrondi, verre, écran animé) -----
    S.tel = new T.Group();
    const fW = 3.0, fH = 6.2, rr = 0.5;
    const s = new T.Shape(); const x = -fW / 2, y = -fH / 2;
    s.moveTo(x + rr, y); s.lineTo(x + fW - rr, y); s.quadraticCurveTo(x + fW, y, x + fW, y + rr); s.lineTo(x + fW, y + fH - rr); s.quadraticCurveTo(x + fW, y + fH, x + fW - rr, y + fH);
    s.lineTo(x + rr, y + fH); s.quadraticCurveTo(x, y + fH, x, y + fH - rr); s.lineTo(x, y + rr); s.quadraticCurveTo(x, y, x + rr, y);
    const corps = new T.Mesh(new T.ExtrudeGeometry(s, {depth: 0.22, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 6, curveSegments: 24}),
      new T.MeshStandardMaterial({color: 0x2b2a2e, metalness: 0.85, roughness: 0.28}));
    corps.position.z = -0.25; S.tel.add(corps);
    S.texEcran = BF.canvasTex(EW, EH, (g) => dessinerEcran(g, 0));
    const ecran = new T.Mesh(BF.geoCarte(fW - 0.16, fH - 0.16, 0.42), new T.MeshBasicMaterial({map: S.texEcran, toneMapped: false}));
    ecran.position.z = 0.04; S.tel.add(ecran);
    const ilot = new T.Mesh(BF.geoCarte(0.8, 0.22, 0.11), new T.MeshBasicMaterial({color: 0x000000})); ilot.position.set(0, fH / 2 - 0.32, 0.05); S.tel.add(ilot);
    const verre = new T.Mesh(BF.geoCarte(fW - 0.1, fH - 0.1, 0.45), new T.MeshStandardMaterial({color: 0xffffff, transparent: true, opacity: 0.06, roughness: 0.05, metalness: 1}));
    verre.position.z = 0.06; S.tel.add(verre);
    S.reflet = new T.Mesh(new T.PlaneGeometry(0.9, 9), new T.MeshBasicMaterial({map: BF.texHalo, transparent: true, opacity: 0.12, blending: T.AdditiveBlending, depthWrite: false}));
    S.reflet.position.z = 0.07; S.reflet.rotation.z = 0.5; S.tel.add(S.reflet);
    sc.add(S.tel);
  };

  S.maj = (t) => {
    const cam = S.camera;
    // écran : redessiné à chaque image (fonction du temps)
    dessinerEcran(S.texEcran.userData.ctx, t); S.texEcran.needsUpdate = true;
    // téléphone : entrée en rotation, flottement, puis s'efface vers le bas
    const ent = E.outExpo(BF.prog(t, 0, 0.9)), sortie = E.in(BF.prog(t, 6.6, 7.3));
    S.tel.position.set(0, 6.2 + (1 - ent) * -4 - sortie * 9 + Math.sin(t * 1.5) * 0.06, 0);
    S.tel.rotation.set(-0.12 + (1 - ent) * 0.9 + sortie * 1.2, -0.22 + (1 - ent) * -1.2 + Math.sin(t * 0.7) * 0.05, 0.03 + (1 - ent) * 0.3);
    S.reflet.position.x = BF.lerp(-2.5, 2.5, BF.prog(t, 0.4, 1.8));
    // caméra : face au téléphone, puis basculement vers la carte et poursuite du scooter
    const bascule = E.inOut(BF.prog(t, 6.5, 7.4));
    const k = BF.prog(t, 6.7, 9.0);
    const ps = S.route.getPoint(E.inOut(BF.clamp(k)) * 0.98 + 0.01), tg = S.route.getTangent(E.inOut(BF.clamp(k)) * 0.98 + 0.01);
    S.scoot.position.copy(ps); S.scoot.rotation.y = Math.atan2(tg.x, tg.z);
    S.scoot.userData.roues.forEach((r) => (r.rotation.x = t * 22));
    S.scoot.rotation.z = Math.sin(t * 3) * 0.04;
    const posTel = new T.Vector3(0.4, 6.4, 11.5), viseTel = new T.Vector3(0, 6.15, 0);
    const posPoursuite = ps.clone().add(new T.Vector3(-tg.x * 8 + 3.5, 4.6, -tg.z * 8 + 2.5));
    const visePoursuite = ps.clone().add(new T.Vector3(tg.x * 2, 0.2, tg.z * 2));
    cam.position.copy(posTel).lerp(posPoursuite, bascule);
    cam.lookAt(viseTel.clone().lerp(visePoursuite, bascule));
    // itinéraire : se trace pendant la conversation puis suit le scooter
    const tr = E.inOut(BF.prog(t, 5.6, 8.6));
    const n = Math.floor(S.tubeN * tr / 3) * 3; S.tube.geometry.setDrawRange(0, n); S.tubeHalo.geometry.setDrawRange(0, n);
    S.pin.material.opacity = BF.prog(t, 7.6, 8.0) * (0.7 + 0.3 * Math.sin(t * 8));
    S.scoot.visible = t > 6.5;
  };
})();
