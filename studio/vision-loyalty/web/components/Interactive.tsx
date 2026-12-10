"use client";
import { useEffect, useRef, useState } from "react";

/** Apparition au défilement (IntersectionObserver, une seule fois). */
export function Reveal({ children, delay = 0, as: Tag = "div", className = "" }: { children: React.ReactNode; delay?: number; as?: "div" | "section" | "li"; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("in"); io.disconnect(); } }, { rootMargin: "0px 0px -8% 0px" });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <Tag ref={ref as never} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</Tag>;
}

export interface CardLook { name: string; bg: string; fg: string; accent: string; balance: number; threshold: number; reward: string; member: string; initial?: string }

/** Carte 3D : inclinaison au pointeur (souris ou doigt), reflet dynamique, oscillation au repos. */
export function Card3D({ look, width = 420 }: { look: CardLook; width?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState({ rx: 0, ry: 0, gx: 50, gy: 30, active: false });
  const move = (x: number, y: number) => {
    const r = ref.current!.getBoundingClientRect();
    const px = (x - r.left) / r.width, py = (y - r.top) / r.height;
    setT({ rx: (0.5 - py) * 22, ry: (px - 0.5) * 28, gx: px * 100, gy: py * 100, active: true });
  };
  const pct = Math.min(1, look.balance / look.threshold);
  return (
    <div className="card3d-stage" style={{ width: "100%", maxWidth: width }}
      onPointerMove={(e) => move(e.clientX, e.clientY)} onPointerLeave={() => setT({ rx: 0, ry: 0, gx: 50, gy: 30, active: false })}>
      <div ref={ref} className={`card3d ${t.active ? "" : "idle"}`} style={{ background: look.bg, color: look.fg, transform: `rotateX(${t.rx}deg) rotateY(${t.ry}deg)` }}>
        <div className="shine" style={{ background: `radial-gradient(circle at ${t.gx}% ${t.gy}%, rgba(255,255,255,.28), transparent 45%)` }} />
        <div className="row">
          <span className="logo" style={{ background: look.accent, color: look.bg }}>{look.initial ?? look.name.charAt(0)}</span>
          <strong>{look.name}</strong>
          <span className="pts" style={{ color: look.accent }}>POINTS<b style={{ color: look.fg }}>{look.balance}</b></span>
        </div>
        <div className="big">{look.balance}<small> / {look.threshold} points</small></div>
        <div className="bar"><i style={{ width: `${pct * 100}%`, background: look.accent }} /></div>
        <div className="row foot">
          <div><span style={{ color: look.accent }}>RÉCOMPENSE</span>{look.reward}</div>
          <div style={{ textAlign: "right" }}><span style={{ color: look.accent }}>MEMBRE</span>{look.member}</div>
        </div>
      </div>
    </div>
  );
}

/** Démonstration interactive : simulation locale (aucune donnée réelle, aucun serveur). */
export function DemoSim() {
  const [balance, setBalance] = useState(7);
  const [log, setLog] = useState<{ id: number; text: string; tone: "ok" | "warn" | "gift" }[]>([]);
  const [last, setLast] = useState(0);
  const push = (text: string, tone: "ok" | "warn" | "gift") => setLog((l) => [{ id: Date.now() + Math.random(), text, tone }, ...l].slice(0, 5));
  const scan = () => {
    const now = Date.now();
    if (now - last < 3000) { push("Double scan bloqué : cette carte vient d'être créditée.", "warn"); return; }
    setLast(now);
    setBalance((b) => { const n = b + 1; push(`+1 point · 1 burger acheté → solde ${n}`, "ok"); return n; });
  };
  const redeem = () => {
    if (balance < 10) { push(`Récompense refusée : ${balance}/10 points.`, "warn"); return; }
    setBalance((b) => b - 10); push("Burger offert validé · 10 points débités", "gift");
  };
  return (
    <div className="demo">
      <div className="demo-card">
        <Card3D look={{ name: "Classic Burger 06", bg: "linear-gradient(140deg,#1d120a,#120A06 60%,#2a1606)", fg: "#FFF6E8", accent: "#FFB020", balance, threshold: 10, reward: "1 burger offert", member: "Sarah M.", initial: "C" }} />
        <p className="muted" style={{ textAlign: "center", marginTop: 14 }}>Inclinez la carte · Démo locale, données fictives</p>
      </div>
      <div className="glass demo-panel">
        <span className="eyebrow">Caisse · Classic Burger 06</span>
        <h3 style={{ margin: "12px 0 6px" }}>1 burger ou crousty = 1 point</h3>
        <p className="muted" style={{ marginTop: 0 }}>10 points = 1 burger offert</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", margin: "18px 0" }}>
          <button className="btn primary" onClick={scan}>Scanner la carte</button>
          <button className="btn ghost" onClick={redeem} disabled={balance < 10}>Valider le burger offert</button>
        </div>
        <ul className="demo-log" aria-live="polite">
          {log.length === 0 && <li className="muted">Appuyez sur « Scanner la carte », puis réessayez aussitôt pour voir l&apos;anti double scan.</li>}
          {log.map((l) => <li key={l.id} className={l.tone}>{l.text}</li>)}
        </ul>
      </div>
    </div>
  );
}

export function Theme() {
  const [mode, setMode] = useState<"dark" | "light" | null>(null);
  useEffect(() => { const m = localStorage.getItem("vl-theme"); if (m === "dark" || m === "light") { setMode(m); document.documentElement.dataset.theme = m; } }, []);
  const next = () => {
    const isLight = mode ? mode === "light" : matchMedia("(prefers-color-scheme: light)").matches;
    const m = isLight ? "dark" : "light"; setMode(m); document.documentElement.dataset.theme = m; localStorage.setItem("vl-theme", m);
  };
  return <button className="btn ghost" onClick={next} aria-label="Basculer entre thème clair et sombre" title="Thème clair / sombre" style={{ width: 54, padding: 0 }}>
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" /></svg>
  </button>;
}
