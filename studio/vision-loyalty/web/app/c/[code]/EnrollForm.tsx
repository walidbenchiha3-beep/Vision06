"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const ERR: Record<string, string> = {
  LIMITE_CLIENTS: "Ce programme a atteint sa limite de membres. Prévenez le commerçant.",
  PROGRAMME_INDISPONIBLE: "Ce programme est momentanément indisponible.",
  PROGRAMME_INCONNU: "QR code invalide ou programme introuvable.",
  TROP_DE_REQUETES: "Trop de tentatives. Réessayez dans quelques minutes.",
  NON_CONFIGURE: "Service en cours de configuration.",
  EMAIL_INVALIDE: "Adresse e-mail invalide.",
};

export function EnrollForm({ code, referrer, demo, business }: { code: string; referrer: string | null; demo: boolean; business: string }) {
  const router = useRouter();
  const [f, setF] = useState({ firstName: "", lastName: "", email: "", birthday: "", marketing: false, accept: false, website: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(null); setBusy(true);
    if (demo) { router.push(`/carte/demo?prenom=${encodeURIComponent(f.firstName)}`); return; }
    try {
      const r = await fetch("/api/enroll", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, code, ref: referrer }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      router.push(j.cardUrl);
    } catch (e) { setErr(ERR[(e as Error).message] ?? "Inscription impossible. Réessayez."); setBusy(false); }
  };
  return (
    <form onSubmit={submit} style={{ marginTop: 26 }} noValidate>
      <div className="two">
        <div className="field"><label htmlFor="fn">Prénom</label><input id="fn" required autoComplete="given-name" maxLength={60} value={f.firstName} onChange={set("firstName")} /></div>
        <div className="field"><label htmlFor="ln">Nom</label><input id="ln" required autoComplete="family-name" maxLength={60} value={f.lastName} onChange={set("lastName")} /></div>
      </div>
      <div className="field"><label htmlFor="em">E-mail (facultatif)</label><input id="em" type="email" autoComplete="email" value={f.email} onChange={set("email")} /></div>
      <div className="field"><label htmlFor="bd">Date d&apos;anniversaire (facultatif)</label><input id="bd" type="date" value={f.birthday} onChange={set("birthday")} /></div>
      <input tabIndex={-1} autoComplete="off" aria-hidden style={{ position: "absolute", left: -9999 }} value={f.website} onChange={set("website")} />
      <label className="check"><input type="checkbox" checked={f.marketing} onChange={set("marketing")} /><span>J&apos;accepte de recevoir les offres de {business} sur ma carte (désactivable à tout moment).</span></label>
      <label className="check"><input type="checkbox" checked={f.accept} onChange={set("accept")} required /><span>J&apos;accepte les <a href="/cgu" target="_blank">conditions</a> et la <a href="/confidentialite" target="_blank">politique de confidentialité</a>.</span></label>
      {err && <p className="notice error">{err}</p>}
      <button className="btn primary lg" style={{ width: "100%", marginTop: 8 }} disabled={busy || !f.firstName.trim() || !f.lastName.trim() || !f.accept}>{busy ? "Création…" : "Obtenir ma carte"}</button>
    </form>
  );
}
