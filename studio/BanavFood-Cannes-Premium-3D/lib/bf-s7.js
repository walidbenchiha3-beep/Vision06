/* Scène 7 — Final : pizza boisée au centre, produits en orbite, lumière en balayage.
 * Les textes (marque, signature, Snapchat) sont en DOM au-dessus. Durée 4,6 s. */
(function () {
  const T = window.THREE, BF = window.BF, E = BF.ease;
  const S = {scene: new T.Scene(), camera: BF.camera(40)};
  BF.scenes.s7 = S;
  const R = 2.3;

  S.construire = () => {
    const sc = S.scene;
    sc.background = new T.Color(0x070405);
    sc.add(new T.AmbientLight(0xffe6cc, 0.25));
    const cle = new T.SpotLight(0xffe2bf, 70, 30, 0.5, 0.6, 1.4); cle.position.set(0, 10, 4); cle.target.position.set(0, 0, 0); sc.add(cle, cle.target);
    const contre = new T.PointLight(0xff7a30, 25, 16, 2); contre.position.set(0, 2, -4); sc.add(contre);
    // fond : grand halo chaud derrière la composition
    const fond = BF.halo(0xff7a30, 26, 0.35); fond.position.set(0, -0.5, -10); sc.add(fond);
    // pizza (photo réelle) sur ardoise, légèrement inclinée vers la caméra
    S.groupe = new T.Group(); sc.add(S.groupe);
    const ardoise = new T.Mesh(new T.CylinderGeometry(R * 1.16, R * 1.18, 0.12, 96), new T.MeshStandardMaterial({color: 0x1b1a1c, roughness: 0.6}));
    S.groupe.add(ardoise);
    const tex = BF.texPizza();
    const mat = new T.MeshStandardMaterial({map: tex, roughness: 0.55, bumpMap: tex, bumpScale: 1.2});
    mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n if (length(vMapUv - 0.5) > 0.4925) discard;'); };
    const pizza = new T.Mesh(new T.PlaneGeometry(R * 2, R * 2), mat); pizza.rotation.x = -Math.PI / 2; pizza.position.y = 0.075; S.groupe.add(pizza);
    S.pizza = pizza;
    // produits en orbite elliptique
    const sel = BF.selection(6, null, 'PRODUIT');
    S.orbite = sel.map((p) => { const c = BF.carte(p.tex, 1.3, 1.62, {reflet: false}); sc.add(c); return c; });
    // anneau d'or et poussière
    S.anneau = new T.Mesh(new T.TorusGeometry(R * 1.55, 0.015, 8, 160), new T.MeshBasicMaterial({color: BF.couleurs.or, transparent: true, opacity: 0.8}));
    S.anneau.rotation.x = Math.PI / 2; sc.add(S.anneau);
    S.poussiere = BF.poussiere(300, [14, 10, 10], BF.couleurs.or, 0.07); sc.add(S.poussiere);
    S.balai = new T.Mesh(new T.PlaneGeometry(0.6, 30), new T.MeshBasicMaterial({map: BF.texHalo, color: 0xffd6a0, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false}));
    S.balai.rotation.z = 0.4; sc.add(S.balai);
  };

  S.maj = (t) => {
    const cam = S.camera;
    const ent = E.outExpo(BF.prog(t, 0, 1.2));
    S.groupe.position.set(0, -1.6, 0);
    S.groupe.rotation.set(0.55, t * 0.12, 0);
    S.groupe.scale.setScalar(BF.lerp(0.7, 1, ent));
    S.anneau.position.set(0, -1.6, 0); S.anneau.rotation.set(Math.PI / 2 + 0.55, 0, t * 0.2); S.anneau.scale.setScalar(BF.lerp(0.4, 1, ent));
    S.orbite.forEach((c, i) => {
      const a = (i / S.orbite.length) * Math.PI * 2 + t * 0.45;
      const k = E.outBack(BF.prog(t, 0.15 + i * 0.07, 0.95 + i * 0.07));
      c.position.set(Math.sin(a) * 3.0 * k, -1.2 + Math.cos(a) * 1.1 * k + Math.sin(t * 1.5 + i) * 0.08, Math.cos(a) * 2.2 * k - 0.5);
      c.lookAt(cam.position); c.scale.setScalar(Math.max(0.001, k * BF.lerp(0.75, 1.1, (Math.cos(a) + 1) / 2)));
    });
    cam.position.set(Math.sin(t * 0.3) * 0.4, 1.8, BF.lerp(15.5, 14, E.out(BF.prog(t, 0, 4.6))));
    cam.lookAt(0, 0.9, 0); // 3D abaissée : la signature et la pastille occupent le haut
    const b = BF.prog(t, 3.0, 3.8); S.balai.position.set(BF.lerp(-8, 8, b), 0, 3); S.balai.material.opacity = Math.sin(b * Math.PI) * 0.6;
    S.poussiere.userData.maj(t);
  };
})();
