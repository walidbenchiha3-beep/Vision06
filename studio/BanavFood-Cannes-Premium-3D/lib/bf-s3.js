/* Scène 3 — Les nouveautés : studio noir, sol miroir, trois révélations rythmées par des balayages
 * de lumière et des poussées de caméra. Durée 5,3 s. Voix (local) : « nombreuses nouveautés »@1,9–2,9 */
(function () {
  const T = window.THREE, BF = window.BF, E = BF.ease;
  const S = {scene: new T.Scene(), camera: BF.camera(38)};
  BF.scenes.s3 = S;
  const REV = [0.35, 1.85, 3.35]; // départ de chaque révélation (1,5 s chacune)

  S.construire = () => {
    const sc = S.scene;
    sc.background = new T.Color(0x050405);
    sc.fog = new T.Fog(0x050405, 10, 30);
    sc.add(new T.AmbientLight(0xffffff, 0.12));
    // sol sombre brillant
    const sol = new T.Mesh(new T.PlaneGeometry(80, 80), new T.MeshStandardMaterial({color: 0x0b0a0b, roughness: 0.18, metalness: 0.6}));
    sol.rotation.x = -Math.PI / 2; sc.add(sol);
    // fond : rideau de lumière chaude très doux
    const fond = new T.Mesh(new T.PlaneGeometry(40, 20), new T.MeshBasicMaterial({map: BF.canvasTex(512, 256, (g, w, h) => {
      const r = g.createRadialGradient(w / 2, h * 0.75, 10, w / 2, h * 0.75, w * 0.55);
      r.addColorStop(0, '#3a2414'); r.addColorStop(0.5, '#140c08'); r.addColorStop(1, '#050405'); g.fillStyle = r; g.fillRect(0, 0, w, h);
    })}));
    fond.position.set(0, 8, -14); sc.add(fond);

    const sel = BF.selection(3, (p) => p.nouveau, 'NOUVEAUTÉ');
    S.items = sel.map((p, i) => {
      const g = new T.Group();
      // socle : cylindre noir mat avec liseré lumineux
      const socle = new T.Mesh(new T.CylinderGeometry(1.5, 1.6, 0.5, 64), new T.MeshStandardMaterial({color: 0x121012, roughness: 0.35, metalness: 0.5}));
      socle.position.y = 0.25; g.add(socle);
      const anneau = new T.Mesh(new T.TorusGeometry(1.52, 0.02, 8, 96), new T.MeshBasicMaterial({color: 0xffb35a}));
      anneau.rotation.x = Math.PI / 2; anneau.position.y = 0.5; g.add(anneau);
      const c = BF.carte(p.tex, 2.3, 2.9);
      c.position.y = 2.05; g.add(c);
      if (p.nom) { const n = BF.spriteTexte(p.nom.toUpperCase(), {taille: 72, largeur: 1024, hauteur: 128}); n.scale.multiplyScalar(0.55); n.position.y = 4.0; g.add(n); }
      // badge « NOUVEAU »
      const texBadge = BF.canvasTex(512, 136, (c, w, h) => {
        c.fillStyle = '#f5b841'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, (h - 8) / 2); c.fill();
        c.fillStyle = '#0b0806'; c.font = '800 64px Inter'; c.letterSpacing = '8px'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('NOUVEAU', w / 2 + 4, h / 2 + 3);
      });
      const b = new T.Mesh(new T.PlaneGeometry(1.4, 0.372), new T.MeshBasicMaterial({map: texBadge, transparent: true}));
      b.position.set(0.75, 3.55, 0.1); g.add(b);
      g.position.set(i * 9, 0, 0);
      g.userData = {carte: c, anneau, badge: b};
      sc.add(g); return g;
    });
    // projecteur principal (suit la révélation) + volume lumineux
    S.spot = new T.SpotLight(0xffd7a8, 160, 30, 0.42, 0.6, 1.6);
    S.spot.position.set(0, 9, 4); sc.add(S.spot); sc.add(S.spot.target);
    S.cone = new T.Mesh(new T.ConeGeometry(2.6, 9, 48, 1, true), new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
      uniforms: {force: {value: 0}},
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform float force; varying vec2 vUv; void main(){ float a = pow(1.0 - vUv.y, 0.0) * smoothstep(0.0, 1.0, vUv.y) * 0.16 * force; gl_FragColor = vec4(1.0, 0.8, 0.55, a); }',
    }));
    sc.add(S.cone);
    // balayages : barres de lumière qui traversent l'image à chaque révélation
    S.balais = [0, 1].map(() => { const m = new T.Mesh(new T.PlaneGeometry(0.25, 30), new T.MeshBasicMaterial({map: BF.texHalo, color: 0xffc480, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false})); sc.add(m); return m; });
    const contre = new T.PointLight(0xff7a35, 40, 20, 2); contre.position.set(0, 3, -4); sc.add(contre); S.contre = contre;
  };

  S.maj = (t) => {
    const cam = S.camera;
    let i = REV.length - 1; for (let k = 0; k < REV.length; k++) if (t < REV[k] + 1.5) { i = k; break; }
    const t0 = REV[i], l = BF.clamp((t - t0) / 1.5);
    const it = S.items[i], x = it.position.x;
    // caméra : arrivée en filé latéral, poussée lente, légère orbite
    const arr = E.outExpo(BF.prog(t, t0 - 0.05, t0 + 0.45));
    const cote = i % 2 ? -1 : 1;
    cam.position.set(x + cote * BF.lerp(5, 1.4, arr) - cote * l * 0.6, BF.lerp(2.2, 2.6, l), BF.lerp(9.5, 8.0, E.out(l)));
    cam.lookAt(x, 3.35, 0); // cadrage abaissé : le titre de la scène occupe le haut de l'écran
    cam.rotation.z += cote * (1 - arr) * 0.08;
    // projecteur : s'allume à chaque révélation
    const on = E.out(BF.prog(t, t0, t0 + 0.25));
    S.spot.position.set(x + 0.5, 9, 3.5); S.spot.target.position.set(x, 1.6, 0); S.spot.intensity = 170 * on;
    S.cone.position.set(x + 0.25, 5.1, 1.75); S.cone.lookAt(x + 0.5, 9.6, 3.5); S.cone.rotateX(Math.PI / 2);
    S.cone.material.uniforms.force.value = on;
    S.contre.position.x = x;
    S.items.forEach((g, k) => {
      const vis = k === i ? 1 : 0;
      const montee = E.outBack(BF.prog(t, REV[k] + 0.05, REV[k] + 0.7));
      g.userData.carte.position.y = 2.05 + (1 - montee) * -1.2;
      g.userData.carte.rotation.y = (1 - montee) * 0.9 * (k % 2 ? 1 : -1) + Math.sin(t * 1.4) * 0.06;
      g.userData.carte.scale.setScalar(Math.max(0.001, montee));
      g.userData.badge.scale.setScalar(Math.max(0.001, E.outBack(BF.prog(t, REV[k] + 0.55, REV[k] + 0.9))));
      g.visible = vis > 0;
    });
    S.balais.forEach((b, k) => {
      const p = BF.prog(t, t0 + 0.1 + k * 0.12, t0 + 0.6 + k * 0.12);
      b.position.set(x + BF.lerp(-6, 6, p), 3, 2 + k * 0.4); b.rotation.z = 0.35;
      b.material.opacity = Math.sin(p * Math.PI) * 0.8;
    });
  };
})();
