/* Scène 1 — Cannes de nuit : travelling rapide sur la Croisette, puis élévation vers le ciel
 * où se révèle la marque. Durée 5,3 s. Voix : « Cannes »@0,40 · « Banav Food »@2,12. */
(function () {
  const T = window.THREE, BF = window.BF, E = BF.ease;

  const S = {scene: new T.Scene(), camera: BF.camera(52)};
  BF.scenes.s1 = S;

  S.construire = () => {
    const sc = S.scene;
    sc.fog = new T.FogExp2(0x120c16, 0.012);
    sc.add(BF.ciel(0x03040b, 0x2a1730, 0xff7a3a));
    sc.add(new T.AmbientLight(0x6070a0, 0.35));
    const lune = new T.DirectionalLight(0x9fb4ff, 0.6); lune.position.set(-40, 50, -60); sc.add(lune);

    // Mer (x < 0) : reflets des lumières de la ville et de la lune, ondulation pilotée par t
    S.matMer = new T.ShaderMaterial({
      uniforms: {t: {value: 0}},
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform float t; varying vec3 vW;
        float h(float n){ return fract(sin(n) * 43758.5453); }
        void main(){
          vec3 c = vec3(0.012, 0.02, 0.05);
          float d = length(vW.xz - cameraPosition.xz);
          // reflets chauds : colonnes étirées vers la caméra, scintillement
          float rides = sin(vW.z * 5.3 + t * 2.0 + sin(vW.x * 2.7 + t)) * 0.5 + 0.5; rides *= 0.6 + 0.4 * sin(vW.x * 0.9 + vW.z * 0.4 - t);
          float colonnes = 0.0;
          for (int i = 0; i < 6; i++){ float zc = -60.0 + float(i) * 22.0 + 7.0 * h(float(i));
            colonnes += exp(-pow((vW.z - zc) * 0.35, 2.0)) * smoothstep(-60.0, -2.0, vW.x); }
          c += vec3(1.0, 0.55, 0.22) * colonnes * pow(rides, 3.0) * 0.32;
          // sillage de lune
          c += vec3(0.5, 0.6, 1.0) * exp(-pow((vW.z + 30.0 - vW.x * 0.4) * 0.12, 2.0)) * rides * 0.25;
          c = mix(c, vec3(0.07, 0.045, 0.08), smoothstep(30.0, 160.0, d));
          gl_FragColor = vec4(c, 1.0);
        }`,
    });
    const mer = new T.Mesh(new T.PlaneGeometry(400, 400), S.matMer);
    mer.rotation.x = -Math.PI / 2; mer.position.set(-200, -0.4, 0); sc.add(mer);

    // Plage, promenade, chaussée
    const sable = new T.Mesh(new T.PlaneGeometry(6, 400), new T.MeshStandardMaterial({color: 0x2b2420, roughness: 1}));
    sable.rotation.x = -Math.PI / 2; sable.position.set(-3, -0.3, 0); sc.add(sable);
    const prom = new T.Mesh(new T.PlaneGeometry(6, 400), new T.MeshStandardMaterial({color: 0x34302e, roughness: 0.55, metalness: 0.1}));
    prom.rotation.x = -Math.PI / 2; prom.position.set(3, 0, 0); sc.add(prom);
    const route = new T.Mesh(new T.PlaneGeometry(8, 400), new T.MeshStandardMaterial({color: 0x121114, roughness: 0.35, metalness: 0.2}));
    route.rotation.x = -Math.PI / 2; route.position.set(10, 0.01, 0); sc.add(route);
    // marquage central lumineux discret
    const ligne = new T.Mesh(new T.PlaneGeometry(0.12, 400), new T.MeshBasicMaterial({color: 0x8a7a60}));
    ligne.rotation.x = -Math.PI / 2; ligne.position.set(10, 0.02, 0); sc.add(ligne);

    // Lampadaires + flaques de lumière + palmiers, alternés le long de la Croisette
    const matPoteau = new T.MeshStandardMaterial({color: 0x1a1a1e, metalness: 0.6, roughness: 0.4});
    const geoPoteau = new T.CylinderGeometry(0.06, 0.09, 4.2, 8);
    const matFlaque = new T.MeshBasicMaterial({map: BF.texHalo, color: 0xffb066, transparent: true, opacity: 0.28, depthWrite: false, blending: T.AdditiveBlending});
    for (let i = 0; i < 26; i++) {
      const z = 60 - i * 9;
      const p = new T.Mesh(geoPoteau, matPoteau); p.position.set(5.8, 2.1, z); sc.add(p);
      const lampe = BF.halo(0xffc27a, 1.6); lampe.position.set(5.8, 4.3, z); sc.add(lampe);
      const coeur = BF.halo(0xffffff, 0.35); coeur.position.set(5.8, 4.3, z); sc.add(coeur);
      const fl = new T.Mesh(new T.PlaneGeometry(5, 5), matFlaque); fl.rotation.x = -Math.PI / 2; fl.position.set(5, 0.03, z); sc.add(fl);
      if (i % 1 === 0) {
        const pa = BF.palmier(i * 13 + 1, 8 + BF.hash(i) * 3); pa.position.set(0.6, 0, z - 4.5); sc.add(pa);
      }
    }
    // quelques vraies sources pour modeler les palmiers
    [[3, 4, 10], [3, 4, -20], [3, 4, -50]].forEach(([x, y, z]) => { const l = new T.PointLight(0xffb070, 30, 26, 2); l.position.set(x, y, z); sc.add(l); });

    // Façades d'hôtels et immeubles : fenêtres éclairées (texture déterministe)
    const facade = (graine, cols, rangs) => BF.canvasTex(cols * 16, rangs * 24, (g, w, h) => {
      g.fillStyle = '#0d0b0e'; g.fillRect(0, 0, w, h);
      for (let r = 0; r < rangs; r++) for (let c = 0; c < cols; c++) {
        const k = BF.hash(graine * 97 + r * 31 + c);
        g.fillStyle = k > 0.45 ? (k > 0.9 ? '#ffe2b0' : '#ffb35c') : '#1b1720';
        g.globalAlpha = k > 0.45 ? 0.55 + 0.45 * BF.hash(k * 13) : 1;
        g.fillRect(c * 16 + 4, r * 24 + 5, 8, 13);
      }
      g.globalAlpha = 1;
      g.fillStyle = 'rgba(255,200,140,0.18)'; for (let r = 0; r < rangs; r += 3) g.fillRect(0, r * 24 + 20, w, 2);
    });
    for (let i = 0; i < 18; i++) {
      const z = 70 - i * 13 - BF.hash(i + 4) * 4;
      const hT = 9 + BF.hash(i + 9) * 16, l = 9 + BF.hash(i + 2) * 4, pr = 8;
      const tx = facade(i + 1, Math.round(l * 1.6), Math.round(hT * 1.2));
      const mat = new T.MeshStandardMaterial({color: 0x1d1a1f, roughness: 0.8, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 1.6, map: tx});
      const b = new T.Mesh(new T.BoxGeometry(pr, hT, l), [new T.MeshStandardMaterial({color: 0x141216}), mat, new T.MeshStandardMaterial({color: 0x0e0d10}), mat, mat, mat]);
      b.position.set(19 + BF.hash(i + 30) * 3, hT / 2, z); sc.add(b);
      if (i % 4 === 1) { // dômes Belle Époque discrets (silhouette générique)
        const d = new T.Mesh(new T.SphereGeometry(1.4, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({color: 0x2a2228, roughness: 0.6, metalness: 0.3}));
        d.position.set(16, hT, z + l / 2 - 1.5); sc.add(d);
      }
    }

    // Collines derrière la ville : crêtes lisses en deux plans, lumières éparses
    const crete = (graine, teinte, amp, lum) => BF.canvasTex(2048, 512, (g, w, hh) => {
      g.clearRect(0, 0, w, hh); g.fillStyle = teinte; g.beginPath(); g.moveTo(0, hh);
      const yAt = (x) => hh * (0.62 - amp * (0.55 * Math.sin(x / w * 2.3 + graine) + 0.25 * Math.sin(x / w * 7.1 + graine * 2) + 0.1 * Math.sin(x / w * 19 + graine * 5)));
      for (let x = 0; x <= w; x += 4) g.lineTo(x, yAt(x));
      g.lineTo(w, hh); g.fill();
      if (lum) for (let i = 0; i < 260; i++) { const x = BF.hash(i + graine) * w, y0 = yAt(x); const y = y0 + 12 + BF.hash(i * 3 + graine) * (hh - y0);
        g.fillStyle = BF.hash(i * 7) > 0.5 ? 'rgba(255,190,120,0.9)' : 'rgba(255,230,190,0.7)'; g.fillRect(x, y, 3, 3); }
    });
    [[1.3, '#160f1c', 0.35, 70, 120, true], [4.1, '#0f0a14', 0.25, 50, 90, false]].forEach(([gr, c, amp, x, sz, lum]) => {
      const m = new T.Mesh(new T.PlaneGeometry(sz * 4, sz), new T.MeshBasicMaterial({map: crete(gr, c, amp, lum), transparent: true, depthWrite: false, fog: false}));
      m.position.set(x, sz * 0.32, -40); m.rotation.y = -Math.PI / 2; sc.add(m);
    });

    // Lune et grand éclat d'accueil de la marque
    const lunel = BF.halo(0xcfd8ff, 18, 0.9); lunel.position.set(-120, 90, -260); sc.add(lunel);
    S.eclat = BF.halo(0xffb36b, 1, 0); S.eclat.position.set(0, 3.3, -14); S.camera.add(S.eclat);
    S.eclat2 = BF.halo(0xffffff, 1, 0); S.eclat2.position.set(0, 3.3, -13.9); S.camera.add(S.eclat2);
    sc.add(S.camera);
  };

  S.cheminPos = new T.CatmullRomCurve3([[3.6, 1.6, 52], [3.4, 2.0, 24], [2.6, 8, 2], [-6, 15, -22], [-20, 16, -40]].map((v) => new T.Vector3(...v)));
  S.cheminVise = new T.CatmullRomCurve3([[3.0, 2.2, 20], [2.5, 3, -10], [0, 5, -40], [6, 4, 0], [10, 6, 30]].map((v) => new T.Vector3(...v)));

  S.maj = (t) => {
    S.matMer.uniforms.t.value = t;
    const cam = S.camera;
    // Drone : travelling rasant sur la promenade, puis pivot au-dessus de la mer vers le panorama
    const k = E.inOut(BF.prog(t, 0, 5.3));
    const pos = S.cheminPos.getPoint(k), vise = S.cheminVise.getPoint(k);
    cam.position.copy(pos);
    cam.position.y += Math.sin(t * 6.5) * 0.015;
    cam.lookAt(vise);
    cam.rotation.z += Math.sin(t * 1.3) * 0.015 - 0.05 * (1 - BF.prog(t, 0, 2.0));
    cam.fov = BF.lerp(64, 46, E.out(BF.prog(t, 0, 4.5))); cam.updateProjectionMatrix();
    // éclat de révélation de la marque sur « Banav Food » (2,12 s)
    const e = BF.prog(t, 2.0, 2.7), f = 1 - BF.prog(t, 2.9, 4.6) * 0.75;
    const s = BF.lerp(0.5, 9, E.outExpo(e));
    S.eclat.scale.set(s, s, 1); S.eclat.material.opacity = Math.min(1, e * 2) * f * 0.5;
    S.eclat2.scale.set(s * 0.22, s * 0.22, 1); S.eclat2.material.opacity = Math.min(1, e * 2) * f * 0.45;
  };
})();
