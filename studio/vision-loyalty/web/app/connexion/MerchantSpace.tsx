"use client";
import { useCallback, useEffect, useState } from "react";
import QRCode from "qrcode";
import { browserDb } from "@/lib/browser";

interface Info { name: string; plan: string | null; status: string; end: string | null; code: string }

export function MerchantSpace({ url, anon, site }: { url: string; anon: string; site: string }) {
  const db = browserDb(url, anon);
  const [info, setInfo] = useState<Info | null | undefined>(undefined);
  const [email, setEmail] = useState(""); const [pw, setPw] = useState(""); const [err, setErr] = useState<string | null>(null); const [qr, setQr] = useState<string | null>(null);
  const load = useCallback(async () => {
    const { data: s } = await db.auth.getSession();
    if (!s.session) return setInfo(null);
    const { data: st } = await db.from("staff").select("merchant:merchants(id,name)").eq("user_id", s.session.user.id).eq("active", true).limit(1).maybeSingle();
    const m = (st?.merchant ?? null) as { id: string; name: string } | null;
    if (!m) return setInfo({ name: "Aucun commerce", plan: null, status: "none", end: null, code: "" });
    const [{ data: sub }, { data: pr }] = await Promise.all([
      db.from("subscriptions").select("plan,status,current_period_end").eq("merchant_id", m.id).maybeSingle(),
      db.from("programs").select("enrollment_code").eq("merchant_id", m.id).maybeSingle(),
    ]);
    const code = pr?.enrollment_code ?? "";
    setInfo({ name: m.name, plan: sub?.plan ?? null, status: sub?.status ?? "none", end: sub?.current_period_end ?? null, code });
    if (code) setQr(await QRCode.toDataURL(`${site}/c/${code}`, { width: 1024, margin: 2, errorCorrectionLevel: "M" }));
  }, [db, site]);
  useEffect(() => { load(); }, [load]);

  if (info === undefined) return <p className="muted" style={{ marginTop: 24 }}>Chargement…</p>;
  if (info === null) return (
    <form style={{ marginTop: 28 }} onSubmit={async (e) => { e.preventDefault(); const { error } = await db.auth.signInWithPassword({ email, password: pw }); if (error) setErr("Identifiants invalides."); else { setErr(null); load(); } }}>
      <div className="field"><label htmlFor="e">E-mail</label><input id="e" type="email" autoComplete="username" value={email} onChange={(x) => setEmail(x.target.value)} /></div>
      <div className="field"><label htmlFor="p">Mot de passe</label><input id="p" type="password" autoComplete="current-password" value={pw} onChange={(x) => setPw(x.target.value)} /></div>
      {err && <p className="notice error">{err}</p>}
      <button className="btn primary lg" style={{ width: "100%" }}>Se connecter</button>
      <p className="muted" style={{ marginTop: 14 }}>Mot de passe oublié ? Utilisez « Mot de passe oublié » dans l&apos;application.</p>
    </form>);
  const STATUS: Record<string, string> = { trialing: "Essai gratuit", active: "Actif", grace: "Problème de paiement", past_due: "En pause", canceled: "Résilié", expired: "Expiré", none: "Aucun abonnement" };
  return (
    <div style={{ marginTop: 28, display: "grid", gap: 14 }}>
      <div className="glass" style={{ padding: 22 }}>
        <h3>{info.name}</h3>
        <p style={{ margin: "8px 0 0", color: "var(--text2)" }}>Offre : <b>{info.plan ? info.plan[0].toUpperCase() + info.plan.slice(1) : "—"}</b> · {STATUS[info.status] ?? info.status}{info.end ? ` · jusqu'au ${new Date(info.end).toLocaleDateString("fr-FR")}` : ""}</p>
        <p className="muted" style={{ marginBottom: 0 }}>Changement d&apos;offre et résiliation : depuis l&apos;application ou les réglages d&apos;abonnement de l&apos;App Store / Google Play.</p>
      </div>
      {qr && <div className="glass" style={{ padding: 22, textAlign: "center" }}>
        <h3>QR code d&apos;inscription</h3>
        <img src={qr} alt="QR code d'inscription" width={220} height={220} style={{ margin: "16px auto", borderRadius: 12 }} />
        <a className="btn primary" href={qr} download="qr-fidelite.png">Télécharger en PNG</a>
        <p className="muted">{site}/c/{info.code}</p>
      </div>}
      <button className="btn ghost" onClick={async () => { await db.auth.signOut(); load(); }}>Se déconnecter</button>
    </div>);
}
