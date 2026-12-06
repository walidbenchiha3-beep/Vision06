/* BANAV FOOD – Cannes · moteur 3D partagé (Three.js)
 * Un seul renderer WebGL pour tout le film : chaque scène 3D est rendue dans une cible,
 * puis une passe de composition applique transitions « morphing », bloom, étalonnage,
 * vignette et grain. Tout est fonction pure du temps t (rendu déterministe, image par image).
 */
(function () {
  const T = window.THREE;
  const W = 1080, H = 1920;
  const BF = (window.BF = window.BF || {});
  BF.W = W; BF.H = H;
  BF.scenes = BF.scenes || {};

  // --- Montage : scènes (temps global) et transitions -------------------------------
  BF.MONTAGE = [
    {id: 's1', debut: 0, fin: 5.3},
    {id: 's2', debut: 5.3, fin: 11.9},
    {id: 's3', debut: 11.9, fin: 17.2},
    {id: 's4', debut: 17.2, fin: 27.4},
    {id: 's5', debut: 27.4, fin: 33.6},
    {id: 's6', debut: 33.6, fin: 42.0},
    {id: 's7', debut: 42.0, fin: 46.6},
  ];
  // mode : 1 plongée dans la lumière · 2 morph déformé · 3 fondu au noir organique
  //        4 dissolution fractale · 5 filé directionnel · 6 fuite de lumière
  BF.TRANSITIONS = [
    {a: 5.3, d: 0.8, mode: 1},
    {a: 11.9, d: 0.8, mode: 2},
    {a: 17.2, d: 0.9, mode: 3},
    {a: 27.4, d: 0.9, mode: 4},
    {a: 33.6, d: 0.6, mode: 5},
    {a: 42.0, d: 0.8, mode: 6},
  ];

  // --- Outils déterministes ---------------------------------------------------------
  BF.hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  BF.clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  BF.prog = (t, a, b) => BF.clamp((t - a) / (b - a));
  BF.lerp = (a, b, k) => a + (b - a) * k;
  BF.ease = {
    inOut: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
    out: (x) => 1 - Math.pow(1 - x, 3),
    outExpo: (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
    in: (x) => x * x * x,
    outBack: (x) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
    sine: (x) => -(Math.cos(Math.PI * x) - 1) / 2,
  };

  BF.couleurs = {
    nuit: 0x07060a, braise: 0xff6a2b, or: 0xf5b841, creme: 0xfff4e6, ambre: 0xffa23a,
  };

  // Texture issue d'un canvas 2D
  BF.canvasTex = (w, h, dessiner, opts = {}) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); dessiner(g, w, h);
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = opts.lineaire ? T.NoColorSpace : T.SRGBColorSpace;
    tex.anisotropy = 4;
    if (opts.repeat) { tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(opts.repeat[0], opts.repeat[1]); }
    tex.userData.canvas = c; tex.userData.ctx = g;
    return tex;
  };

  // Dégradé radial doux (halos, flaques de lumière, vapeur)
  BF.texHalo = BF.canvasTex(256, 256, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,0.55)');
    r.addColorStop(0.6, 'rgba(255,255,255,0.12)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, w);
  });

  // Fumée / vapeur : bruit doux (déterministe)
  BF.texVapeur = BF.canvasTex(256, 256, (g, w) => {
    g.clearRect(0, 0, w, w);
    for (let i = 0; i < 14; i++) {
      const x = w / 2 + (BF.hash(i) - 0.5) * w * 0.3, y = w / 2 + (BF.hash(i + 50) - 0.5) * w * 0.4;
      const r = 50 + BF.hash(i + 99) * 70;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(255,255,255,0.12)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.05)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, w);
    }
  });

  // Placeholder monochrome (règle « placeholder material » : aucune teinte, encre en alphas)
  BF.texPlaceholder = (titre, sousTitre, w = 768, h = 768, rond = false) =>
    BF.canvasTex(w, h, (g) => {
      g.fillStyle = '#17130f'; g.fillRect(0, 0, w, h);
      g.save();
      if (rond) { g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 6, 0, Math.PI * 2); g.clip(); }
      g.fillStyle = 'rgba(255,244,230,0.08)'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(255,244,230,0.14)'; g.lineWidth = 3;
      for (let i = -h; i < w; i += 46) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); }
      g.restore();
      g.strokeStyle = 'rgba(255,244,230,0.45)'; g.lineWidth = 6;
      if (rond) { g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 8, 0, Math.PI * 2); g.stroke(); } else g.strokeRect(8, 8, w - 16, h - 16);
      g.fillStyle = 'rgba(255,244,230,0.72)'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `800 ${Math.round(w * 0.075)}px Inter`;
      const lignes = titre.split('\n');
      lignes.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lignes.length - 1) / 2) * w * 0.095 - w * 0.04));
      g.font = `600 ${Math.round(w * 0.045)}px Inter`; g.fillStyle = 'rgba(255,244,230,0.45)';
      g.fillText(sousTitre, w / 2, h / 2 + lignes.length * w * 0.05 + w * 0.06);
    });

  // Étiquette texte en sprite (cartes, noms de produits)
  BF.spriteTexte = (texte, {taille = 64, police = 'Anton', couleur = '#fff4e6', largeur = 1024, hauteur = 160, espacement = 0} = {}) => {
    const tex = BF.canvasTex(largeur, hauteur, (g, w, h) => {
      g.clearRect(0, 0, w, h); g.fillStyle = couleur; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `${taille}px ${police}`; if (espacement) g.letterSpacing = espacement + 'px';
      g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 12; g.fillText(texte, w / 2, h / 2);
    });
    const m = new T.SpriteMaterial({map: tex, transparent: true, depthWrite: false});
    const s = new T.Sprite(m); s.scale.set(largeur / hauteur, 1, 1); return s;
  };

  // --- Ressources de la marque (assets/marque.js) ------------------------------------
  const chargeur = new T.TextureLoader();
  BF.textures = {};
  BF.chargerImage = (src) => new Promise((ok) => {
    if (!src) return ok(null);
    chargeur.load(src, (t) => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; BF.textures[src] = t; ok(t); }, undefined, () => { console.warn('Image manquante : ' + src); ok(null); });
  });

  // --- Renderer + post-production ---------------------------------------------------
  let renderer, rtA, rtB, rtMix, rtBright, rtBlur1, rtBlur2, rtQ1, rtQ2;
  let postScene, postCam, quad, matMix, matBright, matBlur, matFinal;
  const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const NOISE = `
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
      return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
    float fbm(vec2 p){ float v = 0.0, a = 0.5; mat2 R = mat2(0.8,0.6,-0.6,0.8);
      for (int i = 0; i < 5; i++){ v += a * vnoise(p); p = R * p * 2.02; a *= 0.5; } return v; }`;

  function cible(w, h, samples = 0) {
    return new T.WebGLRenderTarget(w, h, {type: T.HalfFloatType, samples, colorSpace: T.LinearSRGBColorSpace, depthBuffer: samples > 0 || w === W});
  }

  BF.init = (canvas) => {
    renderer = new T.WebGLRenderer({canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
    renderer.setPixelRatio(1);
    renderer.setSize(W, H, false);
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.NoToneMapping; // tone mapping fait dans la passe finale
    BF.renderer = renderer;
    rtA = cible(W, H, 4); rtB = cible(W, H, 4); rtMix = cible(W, H);
    rtBright = cible(W / 2, H / 2); rtBlur1 = cible(W / 2, H / 2); rtBlur2 = cible(W / 2, H / 2);
    rtQ1 = cible(W / 4, H / 4); rtQ2 = cible(W / 4, H / 4);
    postScene = new T.Scene(); postCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    quad = new T.Mesh(new T.PlaneGeometry(2, 2)); postScene.add(quad);

    matMix = new T.ShaderMaterial({
      uniforms: {tA: {value: null}, tB: {value: null}, p: {value: 0}, mode: {value: 0}, asp: {value: W / H}},
      vertexShader: VS,
      fragmentShader: `uniform sampler2D tA, tB; uniform float p, mode, asp; varying vec2 vUv; ${NOISE}
        vec4 zoomBlur(sampler2D t, vec2 uv, vec2 c, float s){ vec4 acc = vec4(0.0);
          for (int i = 0; i < 16; i++){ float k = float(i) / 15.0; acc += texture2D(t, c + (uv - c) * (1.0 - s * k)); } return acc / 16.0; }
        vec4 dirBlur(sampler2D t, vec2 uv, vec2 d){ vec4 acc = vec4(0.0);
          for (int i = 0; i < 16; i++){ float k = float(i) / 15.0 - 0.5; acc += texture2D(t, uv + d * k); } return acc / 16.0; }
        void main(){
          vec2 uv = vUv; vec4 A, B; float q = p;
          if (mode < 0.5) { gl_FragColor = texture2D(tA, uv); return; }
          if (mode < 1.5) { // plongée dans la lumière : zoom radial + éclair chaud
            vec2 c = vec2(0.5, 0.62);
            A = zoomBlur(tA, uv, c, 0.55 * smoothstep(0.0, 0.6, q));
            B = zoomBlur(tB, uv, c, 0.45 * (1.0 - smoothstep(0.4, 1.0, q)));
            float m = smoothstep(0.35, 0.65, q);
            vec4 flash = vec4(1.0, 0.72, 0.42, 1.0) * 2.2 * exp(-pow((q - 0.5) * 6.0, 2.0)) * (1.0 - length(uv - c));
            gl_FragColor = mix(A, B, m) + max(flash, 0.0);
          } else if (mode < 2.5) { // morph déformé (cross-warp)
            vec2 dsp = vec2(fbm(uv * 3.0), fbm(uv * 3.0 + vec2(7.3, 3.7))) - 0.5;
            A = texture2D(tA, clamp(uv + dsp * q * 0.45, 0.0, 1.0));
            B = texture2D(tB, clamp(uv - dsp * (1.0 - q) * 0.45, 0.0, 1.0));
            float n = fbm(uv * 4.0 + vec2(3.1, 1.7));
            gl_FragColor = mix(A, B, smoothstep(0.42, 0.58, n + q * 1.25 - 0.62));
          } else if (mode < 3.5) { // fondu au noir organique (S3 → pénombre de S4)
            float n = fbm(uv * vec2(3.0, 5.0) + 2.0);
            float mA = smoothstep(q * 1.6 - 0.2, q * 1.6, n);
            A = texture2D(tA, uv) * mA;
            float ember = smoothstep(0.06, 0.0, abs(n - (q * 1.6 - 0.1))) * (1.0 - q);
            B = texture2D(tB, uv) * smoothstep(0.55, 1.0, q);
            gl_FragColor = A + B + vec4(1.0, 0.45, 0.15, 1.0) * ember * 0.9;
          } else if (mode < 4.5) { // dissolution fractale (domain warp)
            vec2 w = vec2(fbm(uv * 2.0 + q), fbm(uv * 2.0 + 4.0 - q));
            float n = fbm(uv * 3.0 + w * 2.0);
            A = texture2D(tA, uv + (w - 0.5) * 0.08 * q);
            B = texture2D(tB, uv - (w - 0.5) * 0.08 * (1.0 - q));
            float m = smoothstep(q - 0.08, q + 0.08, n * 1.15 - 0.075);
            float edge = smoothstep(0.08, 0.0, abs(n * 1.15 - 0.075 - q));
            gl_FragColor = mix(B, A, m) + vec4(1.0, 0.65, 0.3, 1.0) * edge * 0.6;
          } else if (mode < 5.5) { // filé directionnel (whip-pan vertical)
            float s = sin(q * 3.14159);
            A = dirBlur(tA, uv + vec2(0.0, q * 0.35), vec2(0.0, 0.25 * s));
            B = dirBlur(tB, uv - vec2(0.0, (1.0 - q) * 0.35), vec2(0.0, 0.25 * s));
            gl_FragColor = mix(A, B, smoothstep(0.4, 0.6, q));
          } else { // fuite de lumière (light leak)
            A = texture2D(tA, uv); B = texture2D(tB, uv);
            float l = exp(-pow((q - 0.5) * 4.0, 2.0));
            float band = smoothstep(0.0, 1.0, fbm(vec2(uv.x * 1.5 + q * 2.0, uv.y * 0.6)) * 1.6 - 0.3 + (uv.x - 0.2) * 0.5);
            vec4 leak = mix(vec4(1.0, 0.35, 0.1, 1.0), vec4(1.0, 0.82, 0.5, 1.0), band) * band * l * 1.8;
            gl_FragColor = mix(A, B, smoothstep(0.3, 0.7, q)) + leak;
          }
        }`,
      depthTest: false, depthWrite: false,
    });
    matBright = new T.ShaderMaterial({
      uniforms: {t: {value: null}, seuil: {value: 0.82}},
      vertexShader: VS,
      fragmentShader: `uniform sampler2D t; uniform float seuil; varying vec2 vUv;
        void main(){ vec3 c = texture2D(t, vUv).rgb; float l = max(c.r, max(c.g, c.b));
          gl_FragColor = vec4(c * smoothstep(seuil, seuil + 0.6, l), 1.0); }`,
      depthTest: false, depthWrite: false,
    });
    matBlur = new T.ShaderMaterial({
      uniforms: {t: {value: null}, dir: {value: new T.Vector2()}},
      vertexShader: VS,
      fragmentShader: `uniform sampler2D t; uniform vec2 dir; varying vec2 vUv;
        void main(){ vec4 s = texture2D(t, vUv) * 0.227027;
          s += (texture2D(t, vUv + dir * 1.3846) + texture2D(t, vUv - dir * 1.3846)) * 0.3162162;
          s += (texture2D(t, vUv + dir * 3.2307) + texture2D(t, vUv - dir * 3.2307)) * 0.0702703;
          gl_FragColor = s; }`,
      depthTest: false, depthWrite: false,
    });
    matFinal = new T.ShaderMaterial({
      uniforms: {t: {value: null}, b1: {value: null}, b2: {value: null}, force: {value: 0.55}, temps: {value: 0}, expo: {value: 1.0}},
      vertexShader: VS,
      fragmentShader: `uniform sampler2D t, b1, b2; uniform float force, temps, expo; varying vec2 vUv;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
        void main(){
          vec2 uv = vUv; vec2 d = uv - 0.5;
          // aberration chromatique très légère sur les bords
          float ca = dot(d, d) * 0.004;
          vec3 c = vec3(texture2D(t, uv + d * ca).r, texture2D(t, uv).g, texture2D(t, uv - d * ca).b);
          c += (texture2D(b1, uv).rgb * 0.6 + texture2D(b2, uv).rgb * 0.9) * force;
          c *= expo;
          c = aces(c * 1.05);
          // étalonnage : ombres légèrement froides, hautes lumières chaudes
          float l = dot(c, vec3(0.299, 0.587, 0.114));
          c = mix(c * vec3(0.94, 0.97, 1.04), c * vec3(1.05, 1.0, 0.92), smoothstep(0.2, 0.8, l));
          c = pow(c, vec3(1.0 / 2.2));
          // vignette
          c *= mix(1.0, smoothstep(1.05, 0.25, length(d * vec2(1.0, 1.25))), 0.55);
          // grain fin déterministe (graine = temps)
          c += (h(uv * vec2(1080.0, 1920.0) + fract(temps * 7.31) * 100.0) - 0.5) * 0.025;
          gl_FragColor = vec4(c, 1.0);
        }`,
      depthTest: false, depthWrite: false,
    });
  };

  function passe(mat, cibleSortie) {
    quad.material = mat; renderer.setRenderTarget(cibleSortie); renderer.render(postScene, postCam);
  }

  function rendreScene(id, tLocal, cibleSortie) {
    const sc = BF.scenes[id];
    renderer.setRenderTarget(cibleSortie);
    renderer.setClearColor(0x000000, 1); renderer.clear();
    if (sc && sc.pret) { sc.maj(tLocal); renderer.render(sc.scene, sc.camera); }
  }

  BF.sceneA = (t) => BF.MONTAGE.findIndex((s) => t >= s.debut && t < s.fin);

  BF.render = (t) => {
    if (!renderer) return;
    t = Math.max(0, Math.min(t, BF.MONTAGE[BF.MONTAGE.length - 1].fin - 1e-4));
    let tr = BF.TRANSITIONS.find((x) => t >= x.a - x.d / 2 && t < x.a + x.d / 2);
    if (tr) {
      const iB = BF.MONTAGE.findIndex((s) => Math.abs(s.debut - tr.a) < 1e-6);
      const sA = BF.MONTAGE[iB - 1], sB = BF.MONTAGE[iB];
      rendreScene(sA.id, t - sA.debut, rtA);
      rendreScene(sB.id, t - sB.debut, rtB);
      matMix.uniforms.tA.value = rtA.texture; matMix.uniforms.tB.value = rtB.texture;
      matMix.uniforms.p.value = BF.ease.sine(BF.prog(t, tr.a - tr.d / 2, tr.a + tr.d / 2));
      matMix.uniforms.mode.value = tr.mode;
    } else {
      const s = BF.MONTAGE[Math.max(0, BF.sceneA(t))];
      rendreScene(s.id, t - s.debut, rtA);
      matMix.uniforms.tA.value = rtA.texture; matMix.uniforms.mode.value = 0;
    }
    passe(matMix, rtMix);
    // bloom (demi puis quart de résolution)
    matBright.uniforms.t.value = rtMix.texture; passe(matBright, rtBright);
    matBlur.uniforms.t.value = rtBright.texture; matBlur.uniforms.dir.value.set(2 / (W / 2), 0); passe(matBlur, rtBlur1);
    matBlur.uniforms.t.value = rtBlur1.texture; matBlur.uniforms.dir.value.set(0, 2 / (H / 2)); passe(matBlur, rtBlur2);
    matBlur.uniforms.t.value = rtBlur2.texture; matBlur.uniforms.dir.value.set(3 / (W / 4), 0); passe(matBlur, rtQ1);
    matBlur.uniforms.t.value = rtQ1.texture; matBlur.uniforms.dir.value.set(0, 3 / (H / 4)); passe(matBlur, rtQ2);
    matFinal.uniforms.t.value = rtMix.texture; matFinal.uniforms.b1.value = rtBlur2.texture; matFinal.uniforms.b2.value = rtQ2.texture;
    matFinal.uniforms.temps.value = t;
    passe(matFinal, null);
  };

  // Préparation asynchrone (images + compilation des shaders) : promesse buildReady.
  BF.preparer = async () => {
    const M = window.BF_MARQUE || {};
    await Promise.all([
      BF.chargerImage(M.logo),
      BF.chargerImage(M.pizzaBoisee && M.pizzaBoisee.photo),
      ...(M.produits || []).map((p) => BF.chargerImage(p.photo)),
    ]);
    await Promise.all(['400 100px Anton', '500 40px Inter', '600 40px Inter', '800 40px Inter', 'italic 700 40px "Playfair Display"', 'italic 800 40px "Playfair Display"'].map((f) => document.fonts.load(f)));
    await document.fonts.ready;
    for (const id of Object.keys(BF.scenes)) {
      const sc = BF.scenes[id];
      sc.construire();
      sc.pret = true;
      sc.maj(0);
      renderer.compile(sc.scene, sc.camera); // compilation synchrone : pas besoin de KHR_parallel_shader_compile
    }
  };
})();
