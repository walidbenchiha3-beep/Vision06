/* Scène 5 — Découverte de la carte : anneau de produits flottants qui tourne et amène chaque
 * produit au premier plan. Durée 6,2 s. Voix (local) : « Retrouvez »@1,04 · « spécialités »@2,66 */
(function () {
  const T = window.THREE, BF = window.BF, E = BF.ease;
  const S = {scene: new T.Scene(), camera: BF.camera(42)};
  BF.scenes.s5 = S;
  const N = Math.max(5, Math.min(8, BF.produits().length || 8)), RAYON = 3.7; // pas de doublon voisin dans l'anneau

  S.construire = () => {
    const sc = S.scene;
    sc.background = new T.Color(0x070508);
    sc.fog = new T.Fog(0x070508, 8, 22);
    sc.add(new T.AmbientLight(0xffffff, 0.35));
    const cle = new T.DirectionalLight(0xffd6a8, 1.4); cle.position.set(3, 6, 8); sc.add(cle);
    const bleu = new T.PointLight(0x5a6cff, 25, 20, 2); bleu.position.set(-6, 3, -4); sc.add(bleu);
    const chaud = new T.PointLight(0xff8a3a, 40, 20, 2); chaud.position.set(5, -1, 2); sc.add(chaud);
    // fond : halo chaud + anneaux d'interface
    const fond = new T.Mesh(new T.PlaneGeometry(60, 40), new T.MeshBasicMaterial({map: BF.canvasTex(512, 512, (g, w) => {
      const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, '#2a170c'); r.addColorStop(0.6, '#0c0809'); r.addColorStop(1, '#070508');
      g.fillStyle = r; g.fillRect(0, 0, w, w);
      g.strokeStyle = 'rgba(245,184,65,0.10)'; g.lineWidth = 1.5; for (let k = 1; k < 7; k++) { g.beginPath(); g.arc(w / 2, w / 2, k * 36, 0, Math.PI * 2); g.stroke(); }
    }), fog: false}));
    fond.position.set(0, 1, -14); sc.add(fond);
    const sol = new T.Mesh(new T.RingGeometry(RAYON - 0.05, RAYON + 0.05, 128), new T.MeshBasicMaterial({color: BF.couleurs.or, transparent: true, opacity: 0.5, side: T.DoubleSide}));
    sol.rotation.x = -Math.PI / 2; sol.position.y = -2.2; sc.add(sol);

    S.anneau = new T.Group(); sc.add(S.anneau);
    const sel = BF.selection(N, null, 'PRODUIT\nDE LA CARTE');
    S.cartes = sel.map((p, i) => {
      const c = BF.carte(p.tex, 1.9, 2.4, {reflet: false});
      const a = (i / N) * Math.PI * 2;
      c.position.set(Math.sin(a) * RAYON, 0, Math.cos(a) * RAYON); c.rotation.y = a;
      if (p.nom) { const n = BF.spriteTexte(p.nom.toUpperCase(), {taille: 76, largeur: 1024, hauteur: 128}); n.scale.multiplyScalar(0.5); n.position.y = -1.75; c.add(n); c.userData.nom = n; }
      S.anneau.add(c); return c;
    });
    S.poussiere = BF.poussiere(380, [18, 10, 14], BF.couleurs.or, 0.07); sc.add(S.poussiere);
  };

  S.maj = (t) => {
    const cam = S.camera;
    // rotation par crans doux : chaque produit vient au premier plan (~0,7 s par cran)
    const pas = t / 0.72, base = Math.floor(pas), f = pas - base;
    const rot = -(base + E.inOut(BF.clamp(f * 1.6))) * (Math.PI * 2 / N);
    S.anneau.rotation.y = rot - 0.25;
    const entree = E.out(BF.prog(t, 0, 1.0));
    S.anneau.position.set(0, BF.lerp(-3, 0, entree), 0);
    S.anneau.scale.setScalar(BF.lerp(0.6, 1, entree));
    S.cartes.forEach((c, i) => {
      c.position.y = Math.sin(t * 1.3 + i * 1.7) * 0.18;
      // la carte la plus proche de la caméra grandit légèrement
      const wp = new T.Vector3(); c.getWorldPosition(wp);
      const proche = BF.clamp((wp.z - 2) / (RAYON - 2));
      c.scale.setScalar(BF.lerp(0.85, 1.12, E.out(proche)));
      if (c.userData.nom) c.userData.nom.material.opacity = proche;
    });
    cam.position.set(Math.sin(t * 0.25) * 0.5, BF.lerp(2.4, 1.3, E.out(BF.prog(t, 0, 2))), 14.5 - t * 0.2);
    cam.lookAt(0, 0.1, 0);
    S.poussiere.userData.maj(t);
  };
})();
