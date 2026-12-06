/* Scène 2 — L'identité lyonnaise : France en relief (géographie réelle), arc lumineux Lyon → Cannes,
 * puis les spécialités lyonnaises s'élèvent au-dessus de Cannes. Durée 6,6 s.
 * Voix (local) : « chez Banav Food »@1,62 · « spécialité »@2,64 · « saveurs lyonnaises »@5,04–6,37 */
(function () {
  const T = window.THREE, BF = window.BF, E = BF.ease;
  const S = {scene: new T.Scene(), camera: BF.camera(45)};
  BF.scenes.s2 = S;
  const ECH = 10; // 1 unité de projection = 10 unités 3D

  S.construire = () => {
    const sc = S.scene, geo = window.BF_GEO;
    sc.background = new T.Color(0x07060a);
    sc.fog = new T.Fog(0x07060a, 18, 60);
    sc.add(new T.AmbientLight(0xffffff, 0.25));
    const cle = new T.DirectionalLight(0xffd2a0, 1.6); cle.position.set(-8, 14, 6); sc.add(cle);
    const contre = new T.DirectionalLight(0x7088ff, 0.8); contre.position.set(10, 6, -10); sc.add(contre);

    // Mer « interface » : grille fine qui s'estompe
    const grille = BF.canvasTex(512, 512, (g, w) => {
      g.fillStyle = '#0a0a10'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(245,184,65,0.10)'; g.lineWidth = 2;
      for (let i = 0; i <= w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, w); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
    }, {repeat: [14, 14]});
    const mer = new T.Mesh(new T.PlaneGeometry(120, 120), new T.MeshStandardMaterial({map: grille, roughness: 0.6, metalness: 0.3}));
    mer.rotation.x = -Math.PI / 2; mer.position.y = -0.02; sc.add(mer);

    const forme = (anneau) => { const s = new T.Shape(anneau.map(([x, y]) => new T.Vector2(x * ECH, -y * ECH))); return s; };
    // Pays voisins : plaques basses, sombres
    const matVoisin = new T.MeshStandardMaterial({color: 0x15121a, roughness: 0.9});
    geo.voisins.forEach((poly) => {
      const m = new T.Mesh(new T.ExtrudeGeometry(forme(poly[0]), {depth: 0.08, bevelEnabled: false}), matVoisin);
      m.rotation.x = -Math.PI / 2; sc.add(m);
    });
    // France : relief extrudé + biseau, matière sombre satinée, liseré or
    const matFr = new T.MeshStandardMaterial({color: 0x2a211c, roughness: 0.45, metalness: 0.35});
    const matBord = new T.MeshStandardMaterial({color: 0x6b4a22, roughness: 0.3, metalness: 0.8});
    geo.france.forEach((poly) => {
      const m = new T.Mesh(new T.ExtrudeGeometry(forme(poly[0]), {depth: 0.45, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2}), [matFr, matBord]);
      m.rotation.x = -Math.PI / 2; sc.add(m);
      const pts = poly[0].map(([x, y]) => new T.Vector3(x * ECH, 0.53, y * ECH));
      const ligne = new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({color: BF.couleurs.or, transparent: true, opacity: 0.9}));
      sc.add(ligne);
    });

    const pos = (nom) => { const [x, y] = geo.villes[nom]; return new T.Vector3(x * ECH, 0.55, y * ECH); };
    S.lyon = pos('Lyon'); S.cannes = pos('Cannes');

    // Repères de villes : colonne de lumière + anneau pulsant + étiquette
    const repere = (p, nom) => {
      const g = new T.Group(); g.position.copy(p);
      const col = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 3, 12, 1, true), new T.MeshBasicMaterial({color: BF.couleurs.ambre, transparent: true, opacity: 0.8, blending: T.AdditiveBlending, depthWrite: false}));
      col.position.y = 1.5; g.add(col);
      const anneau = new T.Mesh(new T.RingGeometry(0.25, 0.32, 48), new T.MeshBasicMaterial({color: BF.couleurs.or, transparent: true, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending}));
      anneau.rotation.x = -Math.PI / 2; anneau.position.y = 0.02; g.add(anneau);
      const h = BF.halo(0xffb060, 1.6); h.position.y = 0.1; g.add(h);
      const et = BF.spriteTexte(nom, {taille: 110, police: 'Anton', largeur: 768, hauteur: 160, espacement: 8}); et.scale.multiplyScalar(0.9); et.position.y = 3.6; g.add(et);
      g.userData = {anneau, et, col}; sc.add(g); return g;
    };
    S.rLyon = repere(S.lyon, 'LYON'); S.rCannes = repere(S.cannes, 'CANNES');

    // Arc Lyon → Cannes (tube progressif) + comète
    const milieu = S.lyon.clone().lerp(S.cannes, 0.5); milieu.y += 3.2;
    S.arc = new T.QuadraticBezierCurve3(S.lyon.clone().setY(0.6), milieu, S.cannes.clone().setY(0.6));
    const tube = new T.TubeGeometry(S.arc, 160, 0.05, 8, false);
    S.tube = new T.Mesh(tube, new T.MeshBasicMaterial({color: 0xffc46b}));
    S.tubeIndex = tube.index.count; sc.add(S.tube);
    S.comete = BF.halo(0xffd9a0, 1.5); sc.add(S.comete);

    // Spécialités lyonnaises : trois cartes qui s'élèvent au-dessus de Cannes (produits réels marqués « lyonnais »)
    const sel = BF.selection(3, (p) => p.lyonnais, 'SPÉCIALITÉ\nLYONNAISE');
    S.cartes = sel.map((p, i) => {
      const c = BF.carte(p.tex, 1.7, 2.1, {reflet: false});
      c.position.copy(S.cannes); sc.add(c);
      if (p.nom) { const n = BF.spriteTexte(p.nom.toUpperCase(), {taille: 70, police: 'Anton', largeur: 1024, hauteur: 128}); n.scale.multiplyScalar(0.34); n.position.y = -1.3; c.add(n); }
      return c;
    });
    S.poussiere = BF.poussiere(220, [16, 8, 16], BF.couleurs.or, 0.08); S.poussiere.position.copy(S.cannes); sc.add(S.poussiere);
  };

  S.maj = (t) => {
    const cam = S.camera;
    // Arc : se trace entre 0,3 et 2,6 s
    const a = E.inOut(BF.prog(t, 0.3, 2.6));
    S.tube.geometry.setDrawRange(0, Math.floor(S.tubeIndex * a / 3) * 3);
    S.comete.position.copy(S.arc.getPoint(a)); S.comete.material.opacity = a > 0 && a < 1 ? 1 : 0;
    [S.rLyon, S.rCannes].forEach((r, i) => {
      const k = i === 0 ? BF.prog(t, 0, 0.5) : BF.prog(t, 2.4, 2.9);
      const pul = (t * 1.2 + i * 0.5) % 1;
      r.userData.anneau.scale.setScalar(1 + pul * 3); r.userData.anneau.material.opacity = (1 - pul) * k;
      r.userData.col.scale.y = Math.max(0.001, E.outBack(k)); r.userData.et.material.opacity = k * (i === 1 ? 1 - BF.prog(t, 3.0, 3.5) : 1); // l'étiquette CANNES s'efface quand les cartes montent
    });
    // Caméra : départ serré sur Lyon, suit l'arc, puis plonge sur Cannes
    const suivi = E.inOut(BF.prog(t, 0.2, 2.9));
    const foyer = S.lyon.clone().lerp(S.cannes, suivi);
    const plonge = E.inOut(BF.prog(t, 2.8, 4.6));
    const dist = BF.lerp(BF.lerp(9, 13, Math.sin(suivi * Math.PI)), 7.5, plonge);
    const haut = BF.lerp(BF.lerp(7, 9, Math.sin(suivi * Math.PI)), 3.2, plonge);
    cam.position.set(foyer.x + 0.6 - plonge * 0.6, haut, foyer.z + dist);
    const cible = foyer.clone(); cible.y += plonge * 3.0; // cartes plus bas : le titre garde le haut de l'écran cible.x += 0.3;
    cam.lookAt(cible);
    // Cartes : s'élèvent en éventail sur « spécialité » (2,64 s)
    S.cartes.forEach((c, i) => {
      const k = E.outBack(BF.prog(t, 2.9 + i * 0.18, 3.8 + i * 0.18));
      const ang = (i - 1) * 0.55;
      c.position.set(S.cannes.x + Math.sin(ang) * 2.9 * k, 0.6 + k * 2.1 + Math.sin(t * 1.6 + i) * 0.06, S.cannes.z + 0.6 - Math.cos(ang) * 0.5 * k);
      c.rotation.set(0, -ang * 0.7 + Math.sin(t * 0.8 + i) * 0.05, (i - 1) * -0.06);
      c.scale.setScalar(Math.max(0.001, k));
    });
    S.poussiere.userData.maj(t);
  };
})();
