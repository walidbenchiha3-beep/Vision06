// Scène Three.js de VISION 06 : logo 3D, objets en lévitation, hologrammes, particules, fond vivant.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

const TEX = {
  els: 'assets/img/m/els-flyer.webp',
  mohayz: 'assets/img/m/mohayz-flyer.webp',
  vision: 'assets/img/m/vision06-flyer.webp',
  elsAfter: 'assets/img/m/els-apres.webp',
  mohayzAfter: 'assets/img/m/mohayz-apres.webp',
};

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

function roundedRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function logoTexture() {
  const W = 2048, H = 640, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  let size = 330;
  const font = (s) => `900 ${s}px "Arial Black", Arial, Helvetica, sans-serif`;
  g.font = font(size);
  const gap = 24;
  let w1 = g.measureText('VISION').width, w2 = g.measureText('06').width;
  const total = w1 + w2 + gap;
  if (total > W - 140) { size = Math.floor(size * (W - 140) / total); g.font = font(size); w1 = g.measureText('VISION').width; w2 = g.measureText('06').width; }
  const x = (W - (w1 + w2 + gap)) / 2, y = H / 2 + size * 0.05;
  g.textBaseline = 'middle';
  const gr = g.createLinearGradient(0, y - size / 2, 0, y + size / 2);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.42, '#8a8a96'); gr.addColorStop(0.5, '#f4f4f7'); gr.addColorStop(0.55, '#4a4a52'); gr.addColorStop(1, '#ffffff');
  g.fillStyle = gr; g.fillText('VISION', x, y);
  g.shadowColor = '#ff123a'; g.shadowBlur = 50; g.fillStyle = '#ff253e'; g.fillText('06', x + w1 + gap, y);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function cardTexture(kind) {
  const W = 1024, H = 585, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#16070c'); bg.addColorStop(1, '#07070a');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#ff243c'; g.lineWidth = 6; g.strokeRect(14, 14, W - 28, H - 28);
  g.textBaseline = 'middle';
  if (kind === 0) {
    g.font = '900 150px "Arial Black", Arial, sans-serif';
    const w = g.measureText('VISION').width;
    g.fillStyle = '#ffffff'; g.fillText('VISION', 70, H / 2 - 20);
    g.shadowColor = '#ff123a'; g.shadowBlur = 30; g.fillStyle = '#ff253e'; g.fillText('06', 70 + w + 10, H / 2 - 20);
    g.shadowBlur = 0; g.fillStyle = '#ff5261'; g.font = '30px monospace';
    g.fillText('STUDIO CRÉATIF • CÔTE D’AZUR', 74, H / 2 + 100);
  } else {
    g.fillStyle = '#ff5261'; g.font = '28px monospace';
    g.fillText('FLYERS • LOGOS • SITES WEB', 70, 120);
    g.fillStyle = '#ffffff'; g.font = '800 64px Arial, sans-serif';
    g.fillText('06 22 90 49 65', 70, H / 2 + 10);
    g.fillStyle = '#b8b8c2'; g.font = '34px Arial, sans-serif';
    g.fillText('instagram.com/vision06.studio', 70, H / 2 + 100);
    g.fillStyle = '#ff253e'; g.fillRect(70, H - 110, 220, 6);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function glowSprite() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,90,108,.9)'); r.addColorStop(1, 'rgba(255,36,60,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export function initScene({ canvas, coarse = false, reduce = false }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !coarse, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
  camera.position.set(0, 0, 9);
  scene.add(camera);

  scene.add(new THREE.AmbientLight(0xffffff, 1.1));
  const key = new THREE.PointLight(0xff2a40, 90, 40, 2); key.position.set(-5, 4, 6); scene.add(key);
  const fill = new THREE.PointLight(0xffffff, 40, 40, 2); fill.position.set(5, -2, 7); scene.add(fill);

  const uTime = { value: 0 }, uMix = { value: 0 };

  // ---- Fond vivant (shader plein cadre, collé à la caméra) ----
  const bgMat = new THREE.ShaderMaterial({
    uniforms: { uTime, uMix },
    depthWrite: false, depthTest: false,
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `precision mediump float;varying vec2 vUv;uniform float uTime;uniform float uMix;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
      void main(){
        float t=uTime*.07;vec2 p=vUv*vec2(3.2,2.);
        float a=n(p+vec2(t,t*.6))*.6+n(p*2.1-vec2(t*1.3,t))*.4;
        vec3 red=vec3(1.,.14,.24);
        vec3 col=vec3(.028,.028,.04)+red*pow(a,3.)*(.5-.22*uMix);
        vec2 f=fract(vUv*vec2(46.,26.)+vec2(0.,-t*3.));
        float gl=max(1.-smoothstep(0.,.05,min(f.x,1.-f.x)),1.-smoothstep(0.,.05,min(f.y,1.-f.y)));
        col+=red*gl*.05*(.4+a);
        float v=smoothstep(1.05,.2,length(vUv-.5)*1.5);
        gl_FragColor=vec4(col*v,1.);
      }`,
  });
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), bgMat);
  bg.position.z = -60; bg.renderOrder = -10; bg.frustumCulled = false;
  camera.add(bg);

  // ---- Grappe principale (logo + objets) ----
  const cluster = new THREE.Group();
  scene.add(cluster);
  const fadeMats = []; // matériaux dont l'opacité baisse hors du hero
  const reg = (m, base = 1) => { m.transparent = true; m.userData.base = base; fadeMats.push(m); return m; };

  // Logo 3D : pile de plans = extrusion, plus halo additif
  const logo = new THREE.Group();
  const lt = logoTexture();
  const LW = 5.6, LH = LW * 640 / 2048, LAYERS = coarse ? 9 : 14;
  const planeGeo = new THREE.PlaneGeometry(LW, LH);
  for (let k = LAYERS - 1; k >= 0; k--) {
    const front = k === 0;
    const m = reg(new THREE.MeshBasicMaterial({ map: lt, transparent: true, depthWrite: false, color: front ? 0xffffff : new THREE.Color(0.42 - k * 0.018, 0.03, 0.05) }));
    const mesh = new THREE.Mesh(planeGeo, m);
    mesh.position.z = -k * 0.04; mesh.renderOrder = LAYERS - k;
    logo.add(mesh);
  }
  const glow = new THREE.Mesh(planeGeo, reg(new THREE.MeshBasicMaterial({ map: lt, color: 0xff2040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 0.4));
  glow.scale.set(1.07, 1.12, 1); glow.position.z = 0.03; glow.renderOrder = LAYERS + 1;
  logo.add(glow);
  cluster.add(logo);

  // Anneaux néon
  const ringMat = reg(new THREE.MeshBasicMaterial({ color: 0xff2a44, depthWrite: false, blending: THREE.AdditiveBlending }), 0.85);
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(3.7, 0.013, 8, coarse ? 100 : 180), ringMat);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.009, 8, coarse ? 100 : 180), ringMat);
  ring1.rotation.x = 1.25; ring2.rotation.set(1.1, 0.5, 0.4);
  cluster.add(ring1, ring2);

  // Faisceau hologramme + disque de projection
  const holoMat = new THREE.ShaderMaterial({
    uniforms: { uTime }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float uTime;varying vec2 vUv;void main(){float s=.5+.5*sin(vUv.y*90.-uTime*3.);float f=smoothstep(0.,.18,vUv.y)*(1.-vUv.y);gl_FragColor=vec4(1.,.14,.24,(.07+.2*s)*f);}',
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 1.1, 3.4, 48, 1, true), holoMat);
  beam.position.y = -2.6;
  const disc = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.02, 8, 80), ringMat);
  disc.rotation.x = Math.PI / 2; disc.position.y = -4.25;
  cluster.add(beam, disc);

  // Objets en lévitation (chargés avec les vraies images du site)
  const loader = new THREE.TextureLoader();
  const items = [];
  const t0 = performance.now() / 1000;
  function load(url, cb) {
    loader.load(url, (tx) => { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; cb(tx); }, undefined, () => { /* image absente : l'objet n'est simplement pas ajouté */ });
  }
  function register(obj, base, i, extra = {}) {
    obj.scale.setScalar(0.001); cluster.add(obj);
    items.push({ obj, base, phase: i * 1.7, delay: 0.7 + i * 0.14, ...extra });
  }
  function addFlyer(url, base, w, i) {
    load(url, (tx) => {
      const ar = tx.image.width / tx.image.height, h = w / ar;
      const edge = reg(new THREE.MeshStandardMaterial({ color: 0x0b0b10, metalness: 0.7, roughness: 0.4 }));
      const face = reg(new THREE.MeshBasicMaterial({ map: tx }));
      const back = reg(new THREE.MeshStandardMaterial({ color: 0x15151b, metalness: 0.6, roughness: 0.5 }));
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), [edge, edge, edge, edge, face, back]);
      const halo = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.1, h * 1.08), reg(new THREE.MeshBasicMaterial({ color: 0xff2a44, blending: THREE.AdditiveBlending, depthWrite: false }), 0.28));
      halo.position.z = -0.05;
      const g = new THREE.Group(); g.add(m, halo);
      register(g, base, i);
    });
  }
  function addPhone(url, base, i) {
    load(url, (tx0) => {
      const tx = tx0.clone(); tx.needsUpdate = true;
      const sw = 0.98, sh = 2.12;
      const ta = tx0.image.width / tx0.image.height, pa = sw / sh;
      if (ta > pa) { tx.repeat.x = pa / ta; tx.offset.x = (1 - tx.repeat.x) / 2; } else { tx.repeat.y = ta / pa; tx.offset.y = (1 - tx.repeat.y) / 2; }
      const body = new THREE.Mesh(
        new THREE.ExtrudeGeometry(roundedRect(1.1, 2.25, 0.17), { depth: 0.08, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 8 }),
        reg(new THREE.MeshStandardMaterial({ color: 0x15151b, metalness: 0.85, roughness: 0.28 })));
      body.position.z = -0.04;
      const sg = new THREE.ShapeGeometry(roundedRect(sw, sh, 0.12), 8);
      const pos = sg.attributes.position, uv = sg.attributes.uv;
      for (let k = 0; k < pos.count; k++) uv.setXY(k, (pos.getX(k) + sw / 2) / sw, (pos.getY(k) + sh / 2) / sh);
      const screen = new THREE.Mesh(sg, reg(new THREE.MeshBasicMaterial({ map: tx })));
      screen.position.z = 0.066;
      const g = new THREE.Group(); g.add(body, screen);
      register(g, base, i);
    });
  }
  function addCard(base, i, a, b) {
    const ta = cardTexture(a), tb = cardTexture(b);
    const edge = reg(new THREE.MeshStandardMaterial({ color: 0x0b0b10, metalness: 0.6, roughness: 0.4 }));
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.0, 0.025), [edge, edge, edge, edge, reg(new THREE.MeshBasicMaterial({ map: ta })), reg(new THREE.MeshBasicMaterial({ map: tb }))]);
    register(m, base, i, { spin: true });
  }

  const P = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => ({ x, y, z, rx, ry, rz, s });
  addFlyer(TEX.els, P(-4.1, 0.5, 0, 0, 0.45, 0.04), 1.55, 0);
  addFlyer(TEX.mohayz, P(4.2, 0.3, -0.3, 0, -0.45, -0.05), 1.55, 1);
  addFlyer(TEX.vision, P(2.0, 2.7, -1.8, 0, -0.25, 0.08), 1.25, 2);
  addPhone(TEX.elsAfter, P(-2.3, -1.9, 1.2, 0, 0.35, -0.1), 3);
  addPhone(TEX.mohayzAfter, P(2.7, -1.6, 1.0, 0, -0.4, 0.12), 4);
  addCard(P(-1.2, 2.55, 1.0, -0.2, 0.5, 0.05), 5, 0, 1);
  addCard(P(-3.3, 2.5, -1.0, -0.15, -0.3, -0.1), 6, 1, 0);

  // ---- Particules lumineuses qui suivent le curseur ----
  const N = coarse ? 260 : 760, TRAIL = coarse ? 60 : 140;
  const ppos = new Float32Array(N * 3), pvel = new Float32Array(N * 3), prate = new Float32Array(N), pang = new Float32Array(N), prad = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    ppos[i * 3] = (Math.random() - 0.5) * 22; ppos[i * 3 + 1] = (Math.random() - 0.5) * 12; ppos[i * 3 + 2] = -6 + Math.random() * 10;
    prate[i] = 0.025 + Math.random() * 0.07; pang[i] = Math.random() * 6.28; prad[i] = 0.2 + Math.random() * 1.3;
  }
  const pgeo = new THREE.BufferGeometry();
  pgeo.setAttribute('position', new THREE.BufferAttribute(ppos, 3));
  const pmat = new THREE.PointsMaterial({ size: coarse ? 0.16 : 0.13, map: glowSprite(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xff4a5e, opacity: 0.95 });
  const points = new THREE.Points(pgeo, pmat);
  points.frustumCulled = false;
  scene.add(points);

  // ---- État : pointeur, scroll, taille ----
  const st = { mx: 0, my: 0, px: 0, py: 0, active: false, aspect: 1, maxScroll: 1, w: 1, h: 1, halfH: 1 };
  function onMove(e) {
    st.mx = (e.clientX / window.innerWidth) * 2 - 1;
    st.my = -((e.clientY / window.innerHeight) * 2 - 1);
    st.active = true;
  }
  function onLeave() { st.active = false; }
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerleave', onLeave);
  window.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') st.active = false; });

  function layout() {
    const w = window.innerWidth, h = window.innerHeight;
    st.w = w; st.h = h; st.aspect = w / h;
    renderer.setSize(w, h, false);
    camera.aspect = st.aspect;
    const portrait = st.aspect < 1;
    camera.position.z = portrait ? 11 : 9;
    camera.updateProjectionMatrix();
    st.halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    const bh = 2 * 60 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    bg.scale.set(bh * st.aspect * 1.05, bh * 1.05, 1);
    st.maxScroll = Math.max(1, document.documentElement.scrollHeight - h);
    st.portrait = portrait;
    st.fit = portrait ? clamp((2 * st.halfH * st.aspect * 0.92) / LW, 0.35, 1) : 1;
  }
  layout();
  window.addEventListener('resize', layout);
  if ('ResizeObserver' in window) new ResizeObserver(() => { st.maxScroll = Math.max(1, document.documentElement.scrollHeight - st.h); }).observe(document.body);

  // ---- Boucle de rendu ----
  let last = 0, raf = 0, running = true, heroT = 0, scrollP = 0;
  const base = new THREE.Vector3();

  function update(now, dt) {
    const t = now / 1000;
    uTime.value = t;
    const sy = window.scrollY || 0;
    heroT = clamp(sy / (st.h * 0.9), 0, 1);
    const he = heroT * heroT * (3 - 2 * heroT);
    scrollP = clamp(sy / st.maxScroll, 0, 1);
    uMix.value = he;

    // pose de la grappe : au premier plan sur le hero, puis en retrait et en rotation au fil du scroll
    const portrait = st.portrait, fit = st.fit;
    cluster.scale.setScalar(lerp(fit, fit * 0.8, he));
    cluster.position.set(
      lerp(0, (portrait ? 0.4 : 3.2) * Math.sin(scrollP * 9), he),
      lerp(portrait ? 1.0 : 0.55, portrait ? 2.4 : 1.2, he),
      lerp(0, portrait ? -7 : -5.5, he));
    cluster.rotation.y = he * 0.6 + scrollP * Math.PI * 4 + st.px * 0.18;
    cluster.rotation.x = st.py * 0.08;
    const fade = lerp(1, portrait ? 0.2 : 0.32, he);
    for (const m of fadeMats) m.opacity = m.userData.base * fade;

    // logo : animation permanente
    logo.rotation.y = Math.sin(t * 0.6) * 0.5 + Math.sin(t * 0.23) * 0.2;
    logo.rotation.x = Math.sin(t * 0.45) * 0.08;
    logo.position.y = Math.sin(t * 1.1) * 0.1;
    glow.material.opacity = (0.3 + 0.18 * Math.sin(t * 2.2)) * fade;
    ring1.rotation.z = t * 0.35; ring2.rotation.z = -t * 0.22; ring2.rotation.y = 0.5 + Math.sin(t * 0.3) * 0.3;
    disc.rotation.z = t * 0.8;

    // objets en lévitation
    const pf = st.portrait ? 0.5 : 1, yf = st.portrait ? 1.3 : 1;
    for (const it of items) {
      const a = clamp((t - t0 - it.delay) / 1.2, 0, 1);
      const s = a <= 0 ? 0.001 : easeOutBack(a) * it.base.s;
      it.obj.scale.setScalar(Math.max(0.001, s));
      const b = it.base;
      it.obj.position.set(b.x * pf, b.y * yf + Math.sin(t * 0.9 + it.phase) * 0.14, b.z);
      it.obj.rotation.set(b.rx + Math.sin(t * 0.7 + it.phase) * 0.06, b.ry + Math.sin(t * 0.5 + it.phase) * 0.18 + st.px * 0.2 + (it.spin ? t * 0.35 : 0), b.rz + Math.sin(t * 0.6 + it.phase) * 0.04);
    }

    // caméra : parallaxe pointeur + léger roulis cinématographique
    st.px += (st.mx - st.px) * Math.min(1, dt * 4);
    st.py += (st.my - st.py) * Math.min(1, dt * 4);
    camera.position.x = lerp(camera.position.x, st.px * 0.7, 0.06);
    camera.position.y = lerp(camera.position.y, st.py * 0.35 - he * 0.5, 0.06);
    camera.rotation.z = Math.sin(scrollP * 6) * 0.03;
    camera.lookAt(0, 0, 0);
    key.position.x = -5 + st.px * 4; key.position.y = 4 + st.py * 3;

    // particules : un essaim suit le curseur, le reste dérive et est attiré à proximité
    const wx = (st.active ? st.mx : st.px) * st.halfH * st.aspect, wy = (st.active ? st.my : st.py) * st.halfH;
    for (let i = 0; i < N; i++) {
      const k = i * 3;
      if (i < TRAIL) {
        pang[i] += dt * (0.6 + prate[i] * 6);
        const tx = wx + Math.cos(pang[i]) * prad[i], ty = wy + Math.sin(pang[i]) * prad[i] * 0.8;
        const r = st.active ? prate[i] * 1.6 : prate[i] * 0.25;
        ppos[k] += (tx - ppos[k]) * r; ppos[k + 1] += (ty - ppos[k + 1]) * r; ppos[k + 2] += (0.8 - ppos[k + 2]) * r * 0.5;
      } else {
        const dx = wx - ppos[k], dy = wy - ppos[k + 1], d2 = dx * dx + dy * dy;
        if (st.active && d2 < 10) { const f = (1 - d2 / 10) * 0.01; pvel[k] += dx * f; pvel[k + 1] += dy * f; }
        pvel[k + 1] += 0.0006;
        pvel[k] *= 0.96; pvel[k + 1] *= 0.96;
        ppos[k] += pvel[k]; ppos[k + 1] += pvel[k + 1];
        if (ppos[k + 1] > 7) ppos[k + 1] = -7;
        if (ppos[k] > 12) ppos[k] = -12; else if (ppos[k] < -12) ppos[k] = 12;
      }
    }
    pgeo.attributes.position.needsUpdate = true;
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (document.hidden) return;
    if (coarse && now - last < 32) return; // 30 i/s max sur mobile
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    update(now, dt);
    renderer.render(scene, camera);
  }

  if (reduce) {
    update(performance.now() + 2500, 0.016);
    renderer.render(scene, camera);
    window.addEventListener('resize', () => { update(performance.now() + 2500, 0.016); renderer.render(scene, camera); });
  } else {
    raf = requestAnimationFrame(frame);
  }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(raf); running = false; });

  return {
    dispose() { cancelAnimationFrame(raf); running = false; renderer.dispose(); },
  };
}
