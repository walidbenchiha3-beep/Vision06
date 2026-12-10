"use client";
import { useState } from "react";

export function ContactForm() {
  const [f, setF] = useState({ name: "", email: "", message: "", website: "" });
  const [state, setState] = useState<"idle" | "busy" | "ok" | "error" | "off">("idle");
  return (
    <form style={{ marginTop: 28 }} onSubmit={async (e) => {
      e.preventDefault(); setState("busy");
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) }).catch(() => null);
      setState(r?.ok ? "ok" : r?.status === 503 ? "off" : "error");
    }}>
      <div className="two">
        <div className="field"><label htmlFor="n">Nom</label><input id="n" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div className="field"><label htmlFor="m">E-mail</label><input id="m" type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
      </div>
      <div className="field"><label htmlFor="t">Message</label><textarea id="t" required minLength={10} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></div>
      <input tabIndex={-1} aria-hidden autoComplete="off" style={{ position: "absolute", left: -9999 }} value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} />
      {state === "ok" && <p className="notice ok">Message envoyé. Merci !</p>}
      {state === "error" && <p className="notice error">Envoi impossible. Vérifiez les champs ou écrivez-nous par e-mail.</p>}
      {state === "off" && <p className="notice error">Formulaire momentanément indisponible : écrivez-nous par e-mail.</p>}
      <button className="btn primary lg" disabled={state === "busy"}>Envoyer</button>
    </form>
  );
}
