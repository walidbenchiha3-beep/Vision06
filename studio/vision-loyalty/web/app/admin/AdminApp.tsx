"use client";
import { useCallback, useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { browserDb } from "@/lib/browser";

type Stage = "loading" | "login" | "mfa-enroll" | "mfa-verify" | "ready" | "denied";
type Tab = "overview" | "merchants" | "support" | "incidents" | "promos" | "flags" | "audit";
const eur = (c: number) => (c / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
const dt = (s: string | null) => (s ? new Date(s).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : "—");

export function AdminApp({ url, anon }: { url: string; anon: string }) {
  const db = browserDb(url, anon);
  const [stage, setStage] = useState<Stage>("loading");
  const [err, setErr] = useState<string | null>(null);
  const [enroll, setEnroll] = useState<{ id: string; qr: string; secret: string } | null>(null);
  const [factorId, setFactorId] = useState<string | null>(null);

  const evaluate = useCallback(async () => {
    const { data: s } = await db.auth.getSession();
    if (!s.session) return setStage("login");
    const { data: aal } = await db.auth.mfa.getAuthenticatorAssuranceLevel();
    const { data: f } = await db.auth.mfa.listFactors();
    const totp = f?.totp?.find((x) => x.status === "verified");
    if (aal?.currentLevel !== "aal2") {
      if (totp) { setFactorId(totp.id); return setStage("mfa-verify"); }
      const { data, error } = await db.auth.mfa.enroll({ factorType: "totp", friendlyName: `Admin ${Date.now()}` });
      if (error) { setErr(error.message); return setStage("login"); }
      setEnroll({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
      return setStage("mfa-enroll");
    }
    const { error } = await db.rpc("admin_overview");
    setStage(error ? "denied" : "ready");
  }, [db]);
  useEffect(() => { evaluate(); }, [evaluate]);

  if (stage === "loading") return <Shell><p className="muted">Chargement…</p></Shell>;
  if (stage === "login") return <Shell><Login db={db} onDone={evaluate} err={err} /></Shell>;
  if (stage === "mfa-enroll" || stage === "mfa-verify") return <Shell><Mfa db={db} enroll={enroll} factorId={enroll?.id ?? factorId!} onDone={evaluate} /></Shell>;
  if (stage === "denied") return <Shell><p className="notice error">Accès refusé : ce compte n&apos;est pas administrateur de la plateforme.</p><button className="btn ghost" style={{ marginTop: 16 }} onClick={async () => { await db.auth.signOut(); evaluate(); }}>Se déconnecter</button></Shell>;
  return <Console db={db} onLogout={async () => { await db.auth.signOut(); evaluate(); }} />;
}

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="wrap" style={{ maxWidth: 440, padding: "80px 0" }}><div className="brand" style={{ marginBottom: 26 }}><img src="/icon.png" alt="" width={30} height={30} />Vision Loyalty · Administration</div>{children}</main>;
}

function Login({ db, onDone, err }: { db: SupabaseClient; onDone: () => void; err: string | null }) {
  const [email, setEmail] = useState(""); const [pw, setPw] = useState(""); const [e, setE] = useState(err); const [busy, setBusy] = useState(false);
  return (
    <form onSubmit={async (ev) => { ev.preventDefault(); setBusy(true); const { error } = await db.auth.signInWithPassword({ email, password: pw }); setBusy(false); if (error) setE("Identifiants invalides."); else onDone(); }}>
      <h1 style={{ fontSize: 32, marginBottom: 20 }}>Connexion sécurisée</h1>
      <div className="field"><label>E-mail</label><input type="email" autoComplete="username" value={email} onChange={(x) => setEmail(x.target.value)} /></div>
      <div className="field"><label>Mot de passe</label><input type="password" autoComplete="current-password" value={pw} onChange={(x) => setPw(x.target.value)} /></div>
      {e && <p className="notice error">{e}</p>}
      <button className="btn primary" style={{ width: "100%" }} disabled={busy}>Continuer</button>
      <p className="muted" style={{ marginTop: 14 }}>Double authentification (application TOTP) obligatoire.</p>
    </form>
  );
}

function Mfa({ db, enroll, factorId, onDone }: { db: SupabaseClient; enroll: { qr: string; secret: string } | null; factorId: string; onDone: () => void }) {
  const [code, setCode] = useState(""); const [e, setE] = useState<string | null>(null);
  return (
    <form onSubmit={async (ev) => { ev.preventDefault(); const { error } = await db.auth.mfa.challengeAndVerify({ factorId, code }); if (error) setE("Code incorrect."); else onDone(); }}>
      <h1 style={{ fontSize: 30, marginBottom: 14 }}>{enroll ? "Activez la double authentification" : "Code de vérification"}</h1>
      {enroll && (<><p className="muted">Scannez ce QR code avec une application d&apos;authentification (Google Authenticator, 1Password, Authy…).</p>
        <img src={enroll.qr} alt="QR code TOTP" width={200} height={200} style={{ background: "#fff", borderRadius: 12, padding: 8, margin: "14px 0" }} />
        <p className="muted">Clé manuelle : <code>{enroll.secret}</code></p></>)}
      <div className="field"><label>Code à 6 chiffres</label><input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(x) => setCode(x.target.value.replace(/\D/g, ""))} /></div>
      {e && <p className="notice error">{e}</p>}
      <button className="btn primary" style={{ width: "100%" }} disabled={code.length !== 6}>Vérifier</button>
    </form>
  );
}

/* ---------------------------------------------------------------- Console */
function Console({ db, onLogout }: { db: SupabaseClient; onLogout: () => void }) {
  const [tab, setTab] = useState<Tab>("overview");
  const TABS: [Tab, string][] = [["overview", "Vue d'ensemble"], ["merchants", "Commerçants"], ["support", "Support"], ["incidents", "Incidents"], ["promos", "Codes promo"], ["flags", "Fonctionnalités"], ["audit", "Journal d'audit"]];
  return (
    <div className="admin">
      <aside>
        <div className="brand"><img src="/icon.png" alt="" width={28} height={28} />Administration</div>
        <nav>{TABS.map(([k, l]) => <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>)}</nav>
        <button className="btn ghost" onClick={onLogout}>Se déconnecter</button>
      </aside>
      <main>
        {tab === "overview" && <Overview db={db} />}
        {tab === "merchants" && <Merchants db={db} />}
        {tab === "support" && <Support db={db} />}
        {tab === "incidents" && <Incidents db={db} />}
        {tab === "promos" && <Promos db={db} />}
        {tab === "flags" && <Flags db={db} />}
        {tab === "audit" && <Audit db={db} />}
      </main>
    </div>
  );
}

function useLoad<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null); const [err, setErr] = useState<string | null>(null); const [n, setN] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fn().then(setData).catch((e) => setErr(String(e.message ?? e))); }, [n, ...deps]);
  return { data, err, reload: () => setN((x) => x + 1) };
}
const must = <T,>(r: { data: T | null; error: { message: string } | null }) => { if (r.error) throw new Error(r.error.message); return r.data as T; };

function Overview({ db }: { db: SupabaseClient }) {
  const { data, err } = useLoad(async () => must(await db.rpc("admin_overview")) as Record<string, number | Record<string, number>>);
  if (err) return <p className="notice error">{err}</p>;
  if (!data) return <p className="muted">Chargement…</p>;
  const k: [string, string][] = [["MRR brut (TTC)", eur(data.mrr_cents as number)], ["Abonnements payants", String(data.active_subs)], ["Essais en cours", String(data.trials)], ["Commerçants", String(data.merchants)],
    ["Inscriptions (30 j)", String(data.signups_30d)], ["Résiliations (30 j)", String(data.cancellations_30d)], ["Comptes suspendus", String(data.suspended)], ["Tickets ouverts", String(data.open_tickets)], ["Incidents en cours", String(data.open_incidents)]];
  const bp = data.by_plan as Record<string, number>;
  return (<><h1>Vue d&apos;ensemble</h1><p className="muted">Données réelles de la base. MRR = prix publics des abonnements payants actifs, avant commission des stores, hors démo et offres promotionnelles.</p>
    <div className="kpis">{k.map(([l, v]) => <div key={l} className="glass kpi"><span>{l}</span><b>{v}</b></div>)}</div>
    <h2>Répartition par offre</h2><div className="kpis">{["starter", "pro", "elite"].map((p) => <div key={p} className="glass kpi"><span>{p}</span><b>{bp?.[p] ?? 0}</b></div>)}</div></>);
}

function Merchants({ db }: { db: SupabaseClient }) {
  const [q, setQ] = useState("");
  const { data, err, reload } = useLoad(async () => must(await db.from("merchants").select("id,name,slug,category,status,is_demo,created_at,suspended_reason,subscriptions(plan,status,store,current_period_end)").order("created_at", { ascending: false }).limit(500)) as Array<Record<string, unknown>>);
  const [msg, setMsg] = useState<string | null>(null);
  const act = async (fn: () => PromiseLike<{ error: { message: string } | null }>) => { const r = await fn(); setMsg(r.error ? `Erreur : ${r.error.message}` : "Action enregistrée et journalisée."); reload(); };
  const rows = (data ?? []).filter((m) => !q || String(m.name).toLowerCase().includes(q.toLowerCase()) || String(m.slug).includes(q.toLowerCase()));
  return (<><h1>Commerçants</h1>
    <div className="field" style={{ maxWidth: 360 }}><input placeholder="Rechercher" value={q} onChange={(e) => setQ(e.target.value)} /></div>
    {msg && <p className="notice">{msg}</p>}{err && <p className="notice error">{err}</p>}
    <table><thead><tr><th>Commerce</th><th>Statut</th><th>Offre</th><th>Abonnement</th><th>Fin de période</th><th>Créé</th><th /></tr></thead><tbody>
      {rows.map((m) => { const s = (Array.isArray(m.subscriptions) ? m.subscriptions[0] : m.subscriptions) as Record<string, string> | null; return (
        <tr key={String(m.id)}><td><b>{String(m.name)}</b>{m.is_demo ? <em> démo</em> : null}<br /><span className="muted">{String(m.category)}</span></td>
          <td><span className={`pill ${m.status}`}>{String(m.status)}</span></td><td>{s?.plan ?? "—"}</td><td>{s?.status ?? "—"} {s?.store ? `· ${s.store}` : ""}</td><td>{dt(s?.current_period_end ?? null)}</td><td>{dt(String(m.created_at))}</td>
          <td className="actions">
            {m.status === "active"
              ? <button onClick={() => { const r = prompt("Motif de la suspension (obligatoire) :"); if (r) act(() => db.rpc("admin_set_merchant_status", { p_merchant: m.id, p_status: "suspended", p_reason: r })); }}>Suspendre</button>
              : m.status === "suspended" ? <button onClick={() => { const r = prompt("Motif de la réactivation :"); if (r) act(() => db.rpc("admin_set_merchant_status", { p_merchant: m.id, p_status: "active", p_reason: r })); }}>Réactiver</button> : null}
            <button onClick={() => { const p = prompt("Offre à accorder (starter, pro, elite) :"); const d = p && prompt("Durée en jours :", "30"); const r = d && prompt("Motif :"); if (p && d && r) act(() => db.rpc("admin_grant_plan", { p_merchant: m.id, p_plan: p, p_days: Number(d), p_reason: r })); }}>Offrir</button>
          </td></tr>); })}
    </tbody></table></>);
}

function Support({ db }: { db: SupabaseClient }) {
  const { data, reload } = useLoad(async () => must(await db.from("support_tickets").select("id,subject,body,status,priority,created_at,merchant:merchants(name)").order("created_at", { ascending: false }).limit(300)) as Array<Record<string, unknown>>);
  return (<><h1>Demandes d&apos;assistance</h1>
    {(data ?? []).length === 0 && <p className="muted">Aucune demande.</p>}
    {(data ?? []).map((t) => (<details key={String(t.id)} className="glass ticket"><summary><span className={`pill ${t.status}`}>{String(t.status)}</span>{t.priority === "high" && <span className="pill high">prioritaire</span>}<b>{String(t.subject)}</b><span className="muted">{(t.merchant as { name?: string } | null)?.name ?? "Site"} · {dt(String(t.created_at))}</span></summary>
      <p style={{ whiteSpace: "pre-wrap" }}>{String(t.body)}</p>
      <div className="actions">{["pending", "resolved", "closed"].map((s) => <button key={s} onClick={async () => { await db.from("support_tickets").update({ status: s }).eq("id", t.id); reload(); }}>{s === "pending" ? "En cours" : s === "resolved" ? "Résolu" : "Fermer"}</button>)}</div></details>))}</>);
}

function Incidents({ db }: { db: SupabaseClient }) {
  const { data, reload } = useLoad(async () => must(await db.from("incidents").select("*").order("created_at", { ascending: false }).limit(100)) as Array<Record<string, string>>);
  const [f, setF] = useState({ title: "", severity: "minor", details: "" });
  return (<><h1>Incidents techniques</h1>
    <form className="glass inline-form" onSubmit={async (e) => { e.preventDefault(); await db.from("incidents").insert(f); setF({ title: "", severity: "minor", details: "" }); reload(); }}>
      <input placeholder="Titre" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} required />
      <select value={f.severity} onChange={(e) => setF({ ...f, severity: e.target.value })}><option value="minor">Mineur</option><option value="major">Majeur</option><option value="critical">Critique</option></select>
      <input placeholder="Détails" value={f.details} onChange={(e) => setF({ ...f, details: e.target.value })} />
      <button className="btn primary">Déclarer</button></form>
    <table><thead><tr><th>Incident</th><th>Gravité</th><th>Statut</th><th>Déclaré</th><th /></tr></thead><tbody>
      {(data ?? []).map((i) => <tr key={i.id}><td><b>{i.title}</b><br /><span className="muted">{i.details}</span></td><td><span className={`pill ${i.severity}`}>{i.severity}</span></td><td>{i.status}</td><td>{dt(i.created_at)}</td>
        <td className="actions">{i.status !== "resolved" && <button onClick={async () => { await db.from("incidents").update({ status: "resolved", resolved_at: new Date().toISOString() }).eq("id", i.id); reload(); }}>Résolu</button>}</td></tr>)}
    </tbody></table></>);
}

function Promos({ db }: { db: SupabaseClient }) {
  const { data, reload } = useLoad(async () => must(await db.from("promo_codes").select("*").order("code")) as Array<Record<string, string | number | boolean | null>>);
  const [f, setF] = useState({ code: "", plan: "pro", free_days: 30, max_uses: 100, description: "" });
  const [e, setE] = useState<string | null>(null);
  return (<><h1>Codes promotionnels</h1>
    <form className="glass inline-form" onSubmit={async (ev) => { ev.preventDefault(); const { error } = await db.from("promo_codes").insert({ ...f, code: f.code.toUpperCase() }); setE(error ? error.message : null); reload(); }}>
      <input placeholder="CODE" value={f.code} onChange={(x) => setF({ ...f, code: x.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, "") })} required />
      <select value={f.plan} onChange={(x) => setF({ ...f, plan: x.target.value })}><option>starter</option><option>pro</option><option>elite</option></select>
      <input type="number" min={1} max={365} value={f.free_days} onChange={(x) => setF({ ...f, free_days: Number(x.target.value) })} title="Jours offerts" />
      <input type="number" min={1} value={f.max_uses} onChange={(x) => setF({ ...f, max_uses: Number(x.target.value) })} title="Utilisations max" />
      <button className="btn primary">Créer</button></form>
    {e && <p className="notice error">{e}</p>}
    <table><thead><tr><th>Code</th><th>Offre</th><th>Jours</th><th>Utilisations</th><th>Actif</th></tr></thead><tbody>
      {(data ?? []).map((p) => <tr key={String(p.code)}><td><b>{String(p.code)}</b></td><td>{String(p.plan ?? "—")}</td><td>{String(p.free_days)}</td><td>{String(p.uses)} / {String(p.max_uses ?? "∞")}</td>
        <td><input type="checkbox" checked={!!p.active} onChange={async (x) => { await db.from("promo_codes").update({ active: x.target.checked }).eq("code", p.code); reload(); }} /></td></tr>)}
    </tbody></table></>);
}

function Flags({ db }: { db: SupabaseClient }) {
  const { data, reload } = useLoad(async () => must(await db.from("feature_flags").select("*").order("key")) as Array<{ key: string; enabled: boolean; description: string }>);
  return (<><h1>Fonctionnalités disponibles</h1><p className="muted">Désactiver une fonctionnalité la coupe immédiatement côté serveur pour tous les commerces (plan_has).</p>
    <table><tbody>{(data ?? []).map((f) => <tr key={f.key}><td><b>{f.key}</b><br /><span className="muted">{f.description}</span></td>
      <td><input type="checkbox" checked={f.enabled} onChange={async (x) => { await db.from("feature_flags").update({ enabled: x.target.checked }).eq("key", f.key); reload(); }} /></td></tr>)}</tbody></table></>);
}

function Audit({ db }: { db: SupabaseClient }) {
  const { data } = useLoad(async () => must(await db.from("audit_log").select("id,created_at,action,entity,entity_id,actor_id,merchant_id,data").order("id", { ascending: false }).limit(300)) as Array<Record<string, unknown>>);
  return (<><h1>Journal d&apos;audit</h1><p className="muted">Non modifiable. 300 dernières entrées.</p>
    <table><thead><tr><th>Date</th><th>Action</th><th>Cible</th><th>Auteur</th><th>Détails</th></tr></thead><tbody>
      {(data ?? []).map((a) => <tr key={String(a.id)}><td>{dt(String(a.created_at))}</td><td><b>{String(a.action)}</b></td><td>{String(a.entity)} {String(a.entity_id ?? "").slice(0, 12)}</td><td className="muted">{String(a.actor_id ?? "système").slice(0, 8)}</td><td><code>{JSON.stringify(a.data).slice(0, 120)}</code></td></tr>)}
    </tbody></table></>);
}
