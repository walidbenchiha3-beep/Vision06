// VISION 06 — interactions : GSAP/ScrollTrigger (scroll), Motion (ex-Framer Motion, animations), Three.js (scene.js).
// Principe : tout est de l'amélioration progressive. Si une bibliothèque CDN ne charge pas, le site reste complet et lisible.
const root = document.documentElement;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const coarse = matchMedia('(pointer: coarse)').matches || innerWidth < 760;

const G = window.gsap;
const ST = window.ScrollTrigger;
const M = window.Motion;
if (G && ST) G.registerPlugin(ST);
const EASE = [0.2, 0.8, 0.2, 1];

// Filet de sécurité : au pire, tout le contenu est affiché après 5 s.
const safety = setTimeout(() => root.classList.add('reveal-all'), 5000);

/* ---------- Découpage des titres en mots ---------- */
function splitWords(el) {
  const spans = [];
  (function walk(node) {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((tok) => {
          if (!tok) return;
          if (!tok.trim()) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'w';
          const i = document.createElement('span'); i.textContent = tok;
          w.appendChild(i); frag.appendChild(w); spans.push(i);
        });
        node.replaceChild(frag, n);
      } else if (n.nodeType === 1 && n.nodeName !== 'BR') walk(n);
    });
  })(el);
  return spans;
}

/* ---------- Motion : révélations + intro ---------- */
function setupMotion() {
  if (!M || !M.animate || !M.inView || reduce) return false;
  try {
    const { animate, inView, stagger } = M;
    root.classList.add('mo');
    const heroEls = $$('.hero [data-in]');
    const groups = $$('h2[data-split]').map((h) => ({ el: h, words: splitWords(h) }));

    window.__intro = () => {
      try { animate(heroEls, { opacity: [0, 1], y: [40, 0] }, { duration: 1, delay: stagger(0.14), ease: EASE }); } catch (e) { root.classList.add('reveal-all'); }
    };
    groups.forEach(({ el, words }) => {
      let stop = null;
      stop = inView(el, () => {
        animate(words, { y: ['110%', '0%'] }, { duration: 0.9, delay: stagger(0.07), ease: EASE });
        if (stop) stop();
      }, { amount: 0.3 });
    });
    $$('[data-reveal]').forEach((el, i) => {
      let stop = null;
      stop = inView(el, () => {
        const tilt = el.classList.contains('tilt');
        animate(el, tilt ? { opacity: [0, 1] } : { opacity: [0, 1], y: [34, 0] }, { duration: 0.8, delay: (i % 3) * 0.08, ease: EASE });
        if (stop) stop();
      }, { amount: 0.15 });
    });
    return true;
  } catch (e) {
    console.warn('Motion indisponible', e);
    root.classList.remove('mo'); root.classList.add('reveal-all');
    return false;
  }
}
const motionOK = setupMotion();

/* ---------- Boutons magnétiques ---------- */
if (fine && !reduce) {
  $$('[data-magnetic]').forEach((el) => {
    const set = (x, y, spring) => {
      if (M && M.animate) M.animate(el, { x, y }, spring ? { type: 'spring', stiffness: 170, damping: 12 } : { duration: 0.2 });
      else if (G) G.to(el, { x, y, duration: 0.4, ease: 'power3.out' });
    };
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      set((e.clientX - (r.left + r.width / 2)) * 0.35, (e.clientY - (r.top + r.height / 2)) * 0.45, false);
    });
    el.addEventListener('pointerleave', () => set(0, 0, true));
  });
}

/* ---------- Inclinaison 3D + halo curseur ---------- */
if (fine && !reduce) {
  $$('.tilt').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--ry', ((e.clientX - r.left) / r.width - 0.5) * 12 + 'deg');
      el.style.setProperty('--rx', -((e.clientY - r.top) / r.height - 0.5) * 12 + 'deg');
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  });
  const halo = $('#halo');
  addEventListener('pointermove', (e) => { halo.style.opacity = 1; halo.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, { passive: true });
}

/* ---------- Comparateurs avant / après ---------- */
$$('.compare').forEach((c) => {
  const input = $('input', c);
  const upd = () => c.style.setProperty('--pos', input.value + '%');
  input.addEventListener('input', upd); upd();
});

/* ---------- Carrousel 3D rotatif ---------- */
(function carousel() {
  const box = $('#carousel'), ring = $('#ring'), faces = $$('.face', ring);
  if (!box || !faces.length) return;
  const n = faces.length, step = 360 / n;
  let rot = 0, vel = 0, drag = false, lastX = 0, anim = null, idle = 0, active = -1;
  const caption = $('#caption'), count = $('#count');

  function measure() {
    const bw = box.clientWidth;
    const fw = Math.round(Math.min(Math.max(bw * 0.3, 170), 270)), fh = Math.round(fw * 1.4);
    const r = Math.round((fw / 2) / Math.tan(Math.PI / n) + fw * 0.32);
    box.style.setProperty('--fw', fw + 'px'); box.style.setProperty('--fh', fh + 'px');
    box.style.setProperty('--r', r + 'px'); box.style.setProperty('--step', step + 'deg');
    box.dataset.r = r;
  }
  faces.forEach((f, i) => f.style.setProperty('--i', i));
  measure(); addEventListener('resize', measure);

  function render() {
    ring.style.transform = `translateZ(${-box.dataset.r}px) rotateY(${rot}deg)`;
    const idx = ((Math.round(-rot / step) % n) + n) % n;
    if (idx !== active) {
      active = idx;
      count.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
      caption.textContent = faces[idx].dataset.title;
    }
  }
  function snapTo(target) {
    anim = { from: rot, to: target, t0: performance.now(), dur: 900 };
  }
  function go(dir) { snapTo(Math.round(rot / step) * step - dir * step); idle = performance.now() + 4000; }
  $('#prev').addEventListener('click', () => go(-1));
  $('#next').addEventListener('click', () => go(1));

  box.addEventListener('pointerdown', (e) => { drag = true; anim = null; vel = 0; lastX = e.clientX; box.classList.add('drag'); box.setPointerCapture?.(e.pointerId); });
  box.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - lastX; lastX = e.clientX; rot += dx * 0.35; vel = dx * 0.35; });
  const end = () => { if (!drag) return; drag = false; box.classList.remove('drag'); idle = performance.now() + 2500; };
  box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
  box.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
  box.tabIndex = 0;

  let visible = true;
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { rootMargin: '200px' }).observe(box);
  let prev = performance.now();
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
    if (!visible || document.hidden) return;
    if (anim) {
      const p = Math.min(1, (now - anim.t0) / anim.dur), e = 1 - Math.pow(1 - p, 4);
      rot = anim.from + (anim.to - anim.from) * e; if (p >= 1) anim = null;
    } else if (!drag) {
      if (Math.abs(vel) > 0.01) { rot += vel; vel *= 0.94; }
      else if (!reduce && now > idle) rot -= 6 * dt; // rotation automatique (6°/s)
    }
    render();
  }
  render(); requestAnimationFrame(tick);
})();

/* ---------- Progression du scroll ---------- */
(function progress() {
  const bar = $('#progress'), scrim = $('#scrim'); let ticking = false;
  const upd = () => {
    const m = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${m > 0 ? Math.min(1, scrollY / m) : 0})`;
    scrim.style.opacity = (0.58 * Math.min(1, scrollY / (innerHeight * 0.9))).toFixed(3); // assombrit la 3D derrière les textes
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
  upd();
})();

/* ---------- GSAP : transformation des sections au scroll ---------- */
if (G && ST && !reduce) {
  try {
    $$('[data-morph]').forEach((sec) => {
      const from = coarse ? { opacity: 0.3, y: 40 } : { opacity: 0.3, y: 80, scale: 0.94, rotationX: 5, transformPerspective: 1200, transformOrigin: '50% 0%' };
      const to = coarse ? { opacity: 1, y: 0, ease: 'none' } : { opacity: 1, y: 0, scale: 1, rotationX: 0, ease: 'none' };
      G.fromTo(sec, from, { ...to, scrollTrigger: { trigger: sec, start: 'top 96%', end: coarse ? 'top 70%' : 'top 40%', scrub: coarse ? 0.4 : 0.8 } });
    });
    const ab = $('.about > img');
    if (ab && !coarse) G.fromTo(ab, { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: ab, start: 'top bottom', end: 'bottom top', scrub: true } });
    G.to('.giant', { yPercent: 18, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  } catch (e) { console.warn('GSAP indisponible', e); }
}

/* ---------- Transitions cinématographiques entre rubriques ---------- */
(function wipe() {
  const w = $('#wipe');
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href'); const target = id.length > 1 ? $(id) : null;
    if (!target && id !== '#top') return;
    if (!G || reduce) return; // défilement fluide natif
    e.preventDefault();
    const y = target ? target.getBoundingClientRect().top + scrollY - (id === '#top' ? 0 : 70) : 0;
    G.timeline()
      .set(w, { transformOrigin: 'bottom' })
      .to(w, { scaleY: 1, duration: 0.45, ease: 'power3.in' })
      .add(() => { scrollTo({ top: y, behavior: 'instant' }); history.replaceState(null, '', id); })
      .set(w, { transformOrigin: 'top' })
      .to(w, { scaleY: 0, duration: 0.55, ease: 'power3.out' });
  }));
})();

/* ---------- Scène 3D (chargée à part : une panne CDN n'affecte rien d'autre) ---------- */
function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}
async function boot3D() {
  if (!webglOK()) { root.classList.add('gl-failed'); return; }
  try {
    const mod = await import('./scene.js');
    mod.initScene({ canvas: $('#space'), coarse, reduce });
    root.classList.add('gl');
  } catch (e) {
    console.warn('3D indisponible :', e);
    root.classList.add('gl-failed');
  }
}

/* ---------- Démarrage : loader puis intro ---------- */
const withTimeout = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);
const loaded = new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })));
Promise.all([withTimeout(loaded, 2500), withTimeout(boot3D(), 3500), new Promise((r) => setTimeout(r, 900))]).then(() => {
  const l = $('#loader');
  l.classList.add('out');
  setTimeout(() => l.remove(), 800);
  clearTimeout(safety);
  if (motionOK && window.__intro) window.__intro();
  else if (!motionOK) root.classList.remove('reveal-all');
  // Si la 3D arrive après le délai, elle s'active quand même (classe gl ajoutée par boot3D).
  if (G && ST) ST.refresh();
});
