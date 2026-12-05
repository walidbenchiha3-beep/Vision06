/* Scène 4 — LA PIZZA BOISÉE (produit vedette). Durée 10,2 s.
 * Noir → projecteur qui révèle → orbite → gros plans (fromage, garniture, pâte) → plan héros.
 * La pizza est la photo réelle (vue de dessus) plaquée sur un disque 3D en relief.
 * Aucun bois ni flamme dans le décor : on ne suggère pas une cuisson au feu de bois.
 * Voix (local) : « pizza boisée »@3,98–4,6 · « généreuse »@5,72 · « gourmande »@6,78 · « saveurs »@7,98 · « Lyon »@9,38 */
(function () {
  const T = window.THREE, BF = window.BF, E = BF.ease;
  const S = {scene: new T.Scene(), camera: BF.camera(50)};
  BF.scenes.s4 = S;
  const R = 2.6; // rayon de la pizza

  S.construire = () => {
    const sc = S.scene;
    sc.background = new T.Color(0x030202);
    sc.add(new T.AmbientLight(0xffe0c0, 0.05));
    // table : pierre sombre texturée
    const pierre = BF.canvasTex(1024, 1024, (g, w) => {
      g.fillStyle = '#141110'; g.fillRect(0, 0, w, w);
      for (let i = 0; i < 9000; i++) { const v = 20 + BF.hash(i) * 30; g.fillStyle = `rgba(${v + 8},${v + 4},${v},${0.25 + BF.hash(i + 3) * 0.3})`; g.fillRect(BF.hash(i + 1) * w, BF.hash(i + 2) * w, 2 + BF.hash(i + 4) * 3, 2 + BF.hash(i + 5) * 3); }
    }, {repeat: [3, 3]});
    const table = new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshStandardMaterial({map: pierre, roughness: 0.85, metalness: 0.05}));
    table.rotation.x = -Math.PI / 2; sc.add(table);
    // ardoise de service (disque sombre, bord biseauté)
    const ardoise = new T.Mesh(new T.CylinderGeometry(R * 1.18, R * 1.2, 0.12, 96), new T.MeshStandardMaterial({color: 0x1b1a1c, roughness: 0.6, metalness: 0.15}));
    ardoise.position.y = 0.06; sc.add(ardoise);

    // pizza : disque subdivisé, relief issu de la photo (luminance → hauteur)
    const tex = BF.texPizza();
    const geo = new T.CircleGeometry(R, 160, 0, Math.PI * 2);
    const sub = new T.PlaneGeometry(R * 2, R * 2, 220, 220);
    // plan carré découpé en disque via alphaTest ; UV naturels de la photo vue de dessus
    const reelle = !!(window.BF_MARQUE && window.BF_MARQUE.pizzaBoisee && window.BF_MARQUE.pizzaBoisee.photo && BF.textures[window.BF_MARQUE.pizzaBoisee.photo]);
    // relief (déplacement + bosselage) seulement avec la vraie photo ; l'emplacement reste plat
    const mat = new T.MeshStandardMaterial(reelle ? {map: tex, roughness: 0.55, metalness: 0.0, displacementMap: tex, displacementScale: 0.12, displacementBias: -0.03, bumpMap: tex, bumpScale: 1.6} : {map: tex, roughness: 0.7});
    mat.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n float rr = length(vMapUv - 0.5) * 2.0; if (rr > 0.985) discard;');
    };
    const pizza = new T.Mesh(sub, mat);
    pizza.rotation.x = -Math.PI / 2; pizza.position.y = 0.14; sc.add(pizza);
    S.pizza = pizza; geo.dispose();
    // tranche de bord (pâte) discrète sous la photo
    const bord = new T.Mesh(new T.CylinderGeometry(R * 0.985, R * 0.97, 0.1, 128, 1, true), new T.MeshStandardMaterial({color: 0x9a6a3a, roughness: 0.8}));
    bord.position.y = 0.14; sc.add(bord);

    // projecteur zénithal + cône volumétrique + lumière de contre chaude
    S.spot = new T.SpotLight(0xffe2bf, 0, 40, 0.36, 0.55, 1.4); S.spot.position.set(0.6, 14, 1.5); S.spot.target.position.set(0, 0, 0); sc.add(S.spot, S.spot.target);
    S.cone = new T.Mesh(new T.ConeGeometry(5.2, 14, 64, 1, true), new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: {force: {value: 0}},
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform float force; varying vec2 vUv; void main(){ gl_FragColor = vec4(1.0, 0.86, 0.66, smoothstep(0.0, 1.0, vUv.y) * (1.0 - vUv.y * 0.4) * 0.09 * force); }',
    }));
    S.cone.position.set(0.3, 7.14, 0.75); S.cone.lookAt(0.6, 14, 1.5); S.cone.rotateX(Math.PI / 2); sc.add(S.cone);
    S.contre = new T.PointLight(0xff8a3a, 0, 18, 2); S.contre.position.set(-3, 2.2, -4.5); sc.add(S.contre);
    S.rasant = new T.DirectionalLight(0xffc890, 0); S.rasant.position.set(6, 1.6, 2); sc.add(S.rasant);

    // vapeur : sprites doux qui montent (positions déterministes)
    S.vapeur = [];
    for (let i = 0; i < 26; i++) {
      const s = new T.Sprite(new T.SpriteMaterial({map: BF.texVapeur, color: 0xfff3e6, transparent: true, opacity: 0, depthWrite: false}));
      s.userData = {x: (BF.hash(i) - 0.5) * R * 1.4, z: (BF.hash(i + 40) - 0.5) * R * 1.4, phase: BF.hash(i + 80), taille: 0.7 + BF.hash(i + 9) * 0.8};
      sc.add(s); S.vapeur.push(s);
    }
    S.poussiere = BF.poussiere(160, [10, 9, 10], 0xffe2b8, 0.035); S.poussiere.position.y = 4.5; sc.add(S.poussiere);
  };

  // trajectoire caméra par plans (temps local)
  const plans = (t) => {
    const P = new T.Vector3(), V = new T.Vector3();
    if (t < 3.6) { // révélation puis orbite 3/4
      const k = E.inOut(BF.prog(t, 0, 3.6)), a = BF.lerp(-0.9, 0.5, k);
      const d = BF.lerp(13, 10.5, k);
      P.set(Math.sin(a) * d, BF.lerp(9.5, 6.4, k), Math.cos(a) * d); V.set(0, -0.6, 0);
    } else if (t < 4.7) { // punch-in sur « pizza boisée » : plongée vers le cœur
      const k = E.outExpo(BF.prog(t, 3.6, 4.4));
      const a = 0.5 + k * 0.15;
      P.set(Math.sin(a) * BF.lerp(10.5, 6.2, k), BF.lerp(6.4, 5.6, k), Math.cos(a) * BF.lerp(10.5, 6.2, k)); V.set(0, -0.4, 0);
    } else if (t < 6.4) { // macro rasante sur le fromage et la garniture
      const k = E.sine(BF.prog(t, 4.7, 6.4));
      P.set(BF.lerp(-1.9, 1.2, k), 0.85, BF.lerp(2.1, 1.7, k)); V.set(BF.lerp(-0.4, 0.6, k), 0.12, -0.6);
    } else if (t < 7.9) { // le long de la croûte (pâte)
      const k = E.sine(BF.prog(t, 6.4, 7.9)), a = BF.lerp(2.2, 3.3, k);
      P.set(Math.sin(a) * (R + 1.0), 0.75, Math.cos(a) * (R + 1.0)); V.set(Math.sin(a + 0.35) * R * 0.8, 0.15, Math.cos(a + 0.35) * R * 0.8);
    } else { // plan héros : recul en légère contre-plongée, la pizza domine
      const k = E.out(BF.prog(t, 7.9, 10.2)), a = BF.lerp(-0.25, 0.05, k);
      P.set(Math.sin(a) * BF.lerp(6.5, 10, k), BF.lerp(2.6, 6.8, k), Math.cos(a) * BF.lerp(6.5, 10, k)); V.set(0, BF.lerp(0.1, -1.6, k), 0);
    }
    return [P, V];
  };

  S.maj = (t) => {
    const cam = S.camera;
    const [P, V] = plans(t);
    cam.position.copy(P); cam.lookAt(V);
    cam.fov = t >= 4.7 && t < 7.9 ? 40 : 50; cam.updateProjectionMatrix();
    // allumage du projecteur (0,9 s), avec léger scintillement d'amorçage
    const on = E.out(BF.prog(t, 0.85, 2.0)) * (t > 0.85 && t < 1.05 ? 0.6 + 0.4 * Math.sin(t * 90) : 1);
    S.spot.intensity = 70 * on; S.cone.material.uniforms.force.value = on;
    S.contre.intensity = 25 * E.out(BF.prog(t, 1.6, 3.0));
    S.rasant.intensity = 0.7 * E.out(BF.prog(t, 4.5, 5.0));
    S.pizza.rotation.z = t * 0.05;
    S.vapeur.forEach((s) => {
      const u = s.userData, c = ((t * 0.32 + u.phase) % 1);
      s.position.set(u.x + Math.sin(t * 0.9 + u.phase * 6) * 0.25 * c, 0.3 + c * 3.4, u.z + Math.cos(t * 0.7 + u.phase * 5) * 0.2 * c);
      const sz = u.taille * (0.5 + c); s.scale.set(sz, sz, 1);
      s.material.opacity = Math.sin(c * Math.PI) * 0.07 * on;
    });
    S.poussiere.userData.maj(t);
  };
})();
