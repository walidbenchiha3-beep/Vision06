/* Éléments 3D réutilisés par plusieurs scènes : cartes produits, palmiers, ciel, particules. */
(function () {
  const T = window.THREE, BF = window.BF;

  BF.produits = () => {
    const M = window.BF_MARQUE || {};
    return (M.produits || []).filter((p) => p && p.nom);
  };

  // Texture d'un produit réel, ou emplacement neutre clairement libellé.
  BF.texProduit = (p, libelle) => {
    if (p && p.photo && BF.textures[p.photo]) return BF.textures[p.photo];
    return BF.texPlaceholder(libelle || 'PHOTO PRODUIT', 'À FOURNIR', 768, 960);
  };
  BF.texPizza = () => {
    const M = window.BF_MARQUE || {};
    const src = M.pizzaBoisee && M.pizzaBoisee.photo;
    if (src && BF.textures[src]) return BF.textures[src];
    return BF.texPlaceholder('PIZZA BOISÉE\nvue de dessus', 'PHOTO À FOURNIR', 1024, 1024, true);
  };

  // Liste de N produits pour une scène : vrais produits (filtrés) sinon emplacements.
  BF.selection = (n, filtre, libelle) => {
    let liste = BF.produits();
    if (filtre) { const f = liste.filter(filtre); if (f.length) liste = f; }
    const out = [];
    for (let i = 0; i < n; i++) {
      const p = liste.length ? liste[i % liste.length] : null;
      out.push({nom: p ? p.nom : null, tex: BF.texProduit(p, libelle)});
    }
    return out;
  };

  // Géométrie de rectangle arrondi (cartes)
  BF.geoCarte = (w, h, r = 0.12) => {
    const s = new T.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const g = new T.ShapeGeometry(s, 12);
    const uv = g.attributes.uv, pos = g.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) - x) / w, (pos.getY(i) - y) / h);
    return g;
  };

  // Carte produit premium : photo + liseré or + reflet au sol (miroir atténué)
  BF.carte = (tex, w = 2.4, h = 3.0, {reflet = true, liseré = true} = {}) => {
    const g = new T.Group();
    const geo = BF.geoCarte(w, h);
    const photo = new T.Mesh(geo, new T.MeshStandardMaterial({map: tex, roughness: 0.45, metalness: 0.05, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.18}));
    g.add(photo);
    if (liseré) {
      const cadre = new T.Mesh(BF.geoCarte(w + 0.06, h + 0.06, 0.15), new T.MeshBasicMaterial({color: BF.couleurs.or, transparent: true, opacity: 0.85}));
      cadre.position.z = -0.01; g.add(cadre);
    }
    if (reflet) {
      const m = new T.Mesh(geo, new T.MeshBasicMaterial({map: tex, transparent: true, opacity: 0.16, depthWrite: false}));
      m.scale.y = -1; m.position.y = -h - 0.04; g.add(m);
      g.userData.reflet = m;
    }
    g.userData.photo = photo;
    return g;
  };

  // Palmier procédural (tronc annelé courbé + palmes pennées)
  const texPalme = BF.canvasTex(128, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = '#fff'; g.lineCap = 'round';
    g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
    for (let y = 10; y < h; y += 9) {
      const L = (w / 2 - 6) * Math.sin((y / h) * Math.PI * 0.95 + 0.1);
      g.lineWidth = 3;
      g.beginPath(); g.moveTo(w / 2, y); g.lineTo(w / 2 - L, y + 16); g.stroke();
      g.beginPath(); g.moveTo(w / 2, y); g.lineTo(w / 2 + L, y + 16); g.stroke();
    }
  });
  BF.palmier = (graine, hauteur = 9) => {
    const g = new T.Group();
    const matTronc = new T.MeshStandardMaterial({color: 0x2a2018, roughness: 0.9});
    const courbe = new T.QuadraticBezierCurve3(new T.Vector3(0, 0, 0), new T.Vector3((BF.hash(graine) - 0.5) * 1.6, hauteur * 0.55, 0), new T.Vector3((BF.hash(graine + 3) - 0.5) * 2.2, hauteur, (BF.hash(graine + 5) - 0.5)));
    const tronc = new T.Mesh(new T.TubeGeometry(courbe, 16, 0.2, 8, false), matTronc);
    g.add(tronc);
    const sommet = courbe.getPoint(1);
    const matPalme = new T.MeshStandardMaterial({color: 0x1d3a22, roughness: 0.7, alphaMap: texPalme, alphaTest: 0.4, side: T.DoubleSide});
    const geoP = new T.PlaneGeometry(1.1, 4.2, 1, 10);
    const pos = geoP.attributes.position;
    for (let i = 0; i < pos.count; i++) { const y = pos.getY(i) + 2.1; pos.setY(i, y); pos.setZ(i, -0.09 * y * y); }
    geoP.computeVertexNormals();
    for (let k = 0; k < 11; k++) {
      const p = new T.Mesh(geoP, matPalme);
      p.position.copy(sommet);
      p.rotation.order = 'YXZ';
      p.rotation.y = (k / 11) * Math.PI * 2 + BF.hash(graine + k) * 0.4;
      p.rotation.x = -0.35 - BF.hash(graine + k * 7) * 0.5;
      g.add(p);
    }
    return g;
  };

  // Ciel de nuit (dégradé + lueur d'horizon) et étoiles
  BF.ciel = (haut = 0x04050c, horizon = 0x2b1a2e, lueur = 0xff8a4a) => {
    const m = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false,
      uniforms: {cHaut: {value: new T.Color(haut)}, cHor: {value: new T.Color(horizon)}, cLueur: {value: new T.Color(lueur)}},
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 cHaut, cHor, cLueur; varying vec3 vP;
        void main(){ float y = vP.y; vec3 c = mix(cHor, cHaut, smoothstep(-0.02, 0.45, y));
          c += cLueur * 0.35 * exp(-abs(y) * 14.0); gl_FragColor = vec4(c, 1.0); }`,
    });
    const s = new T.Mesh(new T.SphereGeometry(400, 32, 16), m);
    const n = 900, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const th = BF.hash(i) * Math.PI * 2, ph = 0.08 + BF.hash(i + 77) * 1.3;
      pos[i * 3] = Math.cos(th) * Math.cos(ph) * 380; pos[i * 3 + 1] = Math.sin(ph) * 380; pos[i * 3 + 2] = Math.sin(th) * Math.cos(ph) * 380;
    }
    const gE = new T.BufferGeometry(); gE.setAttribute('position', new T.BufferAttribute(pos, 3));
    const etoiles = new T.Points(gE, new T.PointsMaterial({color: 0xfff4e6, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.7, depthWrite: false}));
    const g = new T.Group(); g.add(s, etoiles); return g;
  };

  // Poussière dorée flottante (déterministe)
  BF.poussiere = (n = 400, etendue = [20, 14, 20], couleur = BF.couleurs.or, taille = 0.06) => {
    const pos = new Float32Array(n * 3), base = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) base[i * 3 + k] = (BF.hash(i * 3 + k + 11) - 0.5) * etendue[k];
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const pts = new T.Points(geo, new T.PointsMaterial({color: couleur, size: taille, map: BF.texHalo, transparent: true, opacity: 0.9, depthWrite: false, blending: T.AdditiveBlending}));
    pts.userData.maj = (t) => {
      for (let i = 0; i < n; i++) {
        pos[i * 3] = base[i * 3] + Math.sin(t * 0.6 + i) * 0.25;
        pos[i * 3 + 1] = base[i * 3 + 1] + ((t * 0.25 + BF.hash(i) * etendue[1]) % etendue[1]) - etendue[1] / 2 - base[i * 3 + 1] * 0 ;
        pos[i * 3 + 2] = base[i * 3 + 2] + Math.cos(t * 0.5 + i * 1.3) * 0.25;
      }
      geo.attributes.position.needsUpdate = true;
    };
    pts.userData.maj(0);
    return pts;
  };

  // Halo additif (sprite) pour lampes, éclats, flares
  BF.halo = (couleur, taille, opacite = 1) => {
    const s = new T.Sprite(new T.SpriteMaterial({map: BF.texHalo, color: couleur, transparent: true, opacity: opacite, depthWrite: false, blending: T.AdditiveBlending}));
    s.scale.set(taille, taille, 1); return s;
  };

  // Caméra portrait standard
  BF.camera = (fov = 50) => new T.PerspectiveCamera(fov, BF.W / BF.H, 0.1, 1200);
})();
