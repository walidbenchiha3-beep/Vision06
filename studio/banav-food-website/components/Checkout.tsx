"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { euros, totals } from "@/lib/pricing";
import { orderMessage, whatsappUrl, type Customer } from "@/lib/whatsapp";
import { useCart } from "./CartProvider";
import { IconWhatsApp } from "./Icons";

const CLE = "banav-client-v1";
const vide: Customer = { firstName: "", phone: "", mode: "emporter", address: "", city: "Cannes", postalCode: "", time: "", notes: "" };

export default function Checkout() {
  const { priced, ready, config } = useCart();
  const o = config.ordering;
  const modes = ([o.takeaway && "emporter", o.delivery && "livraison"].filter(Boolean) as Customer["mode"][]);
  const [c, setC] = useState<Customer>(vide);
  const [touche, setTouche] = useState(false);
  const [envoye, setEnvoye] = useState(false);

  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(CLE) ?? "null");
      if (v) setC((x) => ({ ...x, ...v, notes: "", time: "" }));
    } catch {}
  }, []);
  useEffect(() => {
    if (modes.length && !modes.includes(c.mode)) setC((x) => ({ ...x, mode: modes[0] }));
  }, [modes, c.mode]);

  const set = <K extends keyof Customer>(k: K, v: Customer[K]) => setC((x) => ({ ...x, [k]: v }));
  const valides = priced.filter((p) => !p.error);
  const t = totals(config, priced, c.mode, c.postalCode);

  const erreurs = useMemo(() => {
    const e: Partial<Record<keyof Customer | "panier" | "global", string>> = {};
    if (!c.firstName.trim()) e.firstName = "Indique ton prénom";
    if (c.phone.replace(/\D/g, "").length < 10) e.phone = "Numéro de téléphone invalide";
    if (c.mode === "livraison") {
      if (c.address.trim().length < 5) e.address = "Indique ton adresse";
      if (!c.city.trim()) e.city = "Indique ta ville";
      if (!/^\d{5}$/.test(c.postalCode.trim())) e.postalCode = "Code postal à 5 chiffres";
      else if (t.outOfZone) e.postalCode = "Adresse hors zone de livraison : choisis « À emporter »";
      else if (t.belowMinimum) e.global = `Minimum de commande en livraison : ${euros(t.minimum)}`;
    }
    if (!valides.length) e.panier = "Ton panier ne contient aucun article commandable";
    if (o.closed) e.global = o.closedMessage || "Les commandes en ligne sont momentanément fermées.";
    if (!modes.length) e.global = "Aucun mode de commande n'est ouvert pour le moment.";
    return e;
  }, [c, t, valides.length, o, modes.length]);

  const message = orderMessage(c, priced, t);
  const url = whatsappUrl(config.restaurant.whatsapp, message);
  const ok = Object.keys(erreurs).length === 0 && !!url;

  if (!ready) return <p className="text-creme/50">Chargement…</p>;
  if (!priced.length)
    return (
      <div className="carte-premium p-10 text-center">
        <p className="text-xl font-bold">Ton panier est vide</p>
        <Link href="/carte" className="btn-primaire mt-6">Voir la carte</Link>
      </div>
    );

  const Champ = ({ k, label, ...props }: { k: keyof Customer; label: string } & React.InputHTMLAttributes<HTMLInputElement>) => (
    <label className="block">
      <span className="text-sm font-bold">{label}</span>
      <input {...props} value={c[k] as string} onChange={(e) => set(k, e.target.value)} className="champ mt-1.5" aria-invalid={touche && !!erreurs[k]} />
      {touche && erreurs[k] && <span className="mt-1 block text-xs font-semibold text-rouge-vif">{erreurs[k]}</span>}
    </label>
  );

  return (
    <div className="grid lg:grid-cols-[1fr_400px] gap-6 items-start">
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          setTouche(true);
        }}
        noValidate
      >
        <section className="carte-premium p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-2xl uppercase">Tes coordonnées</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {Champ({ k: "firstName", label: "Prénom", autoComplete: "given-name", maxLength: 40 })}
            {Champ({ k: "phone", label: "Téléphone", type: "tel", inputMode: "tel", autoComplete: "tel", maxLength: 20, placeholder: "06 12 34 56 78" })}
          </div>
        </section>

        <section className="carte-premium p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-2xl uppercase">Mode de commande</h2>
          <div className="grid grid-cols-2 gap-3" role="radiogroup">
            {(["livraison", "emporter"] as const).map((m) => {
              const dispo = modes.includes(m);
              return (
                <button key={m} type="button" role="radio" aria-checked={c.mode === m} disabled={!dispo} onClick={() => set("mode", m)} className={`carte-premium min-h-16 p-3 font-bold transition disabled:opacity-35 ${c.mode === m ? "!border-rouge-vif bg-rouge/15" : ""}`}>
                  {m === "livraison" ? "Livraison" : "À emporter"}
                  {!dispo && <span className="block text-xs font-normal">indisponible</span>}
                </button>
              );
            })}
          </div>
          <AnimatePresence initial={false}>
            {c.mode === "livraison" && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="grid sm:grid-cols-[2fr_1fr] gap-4 pt-1">
                  <div className="sm:col-span-2">{Champ({ k: "address", label: "Adresse", autoComplete: "street-address", maxLength: 120, placeholder: "Numéro et rue, bâtiment, étage…" })}</div>
                  {Champ({ k: "city", label: "Ville", autoComplete: "address-level2", maxLength: 60 })}
                  {Champ({ k: "postalCode", label: "Code postal", inputMode: "numeric", autoComplete: "postal-code", maxLength: 5, placeholder: "06400" })}
                </div>
                <p className="mt-3 text-xs text-creme/55">
                  {config.deliveryZones.length ? `Zones livrées : ${config.deliveryZones.map((z) => z.name).join(", ")}.` : "Frais et zone de livraison confirmés par le restaurant à réception de la commande."}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        <section className="carte-premium p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-2xl uppercase">Précisions</h2>
          <label className="block">
            <span className="text-sm font-bold">Heure souhaitée</span>
            <input type="time" value={c.time} onChange={(e) => set("time", e.target.value)} className="champ mt-1.5" />
            <span className="mt-1 block text-xs text-creme/50">Laisse vide pour « dès que possible ». Sous réserve de confirmation du restaurant.</span>
          </label>
          <label className="block">
            <span className="text-sm font-bold">Informations complémentaires</span>
            <textarea maxLength={300} value={c.notes} onChange={(e) => set("notes", e.target.value)} className="champ mt-1.5 py-3 min-h-24" placeholder="Code d'accès, interphone, allergies…" />
          </label>
        </section>
      </form>

      <aside className="carte-premium p-5 sm:p-6 lg:sticky lg:top-28">
        <h2 className="font-display text-2xl uppercase">Récapitulatif</h2>
        <ul className="mt-4 space-y-3 max-h-80 overflow-auto pr-1">
          {priced.map((p) => (
            <li key={p.line.id} className={`flex gap-3 ${p.error ? "opacity-45" : ""}`}>
              <div className="relative size-14 shrink-0 rounded-xl bg-black/40"><Image src={p.image} alt="" fill sizes="56px" className="object-contain p-1" /></div>
              <div className="flex-1 min-w-0 text-sm">
                <p className="font-bold">{p.line.qty} × {p.name}</p>
                <p className="text-xs text-creme/55 line-clamp-2">{p.details.filter((d) => !["Non", "Aucun", "Sans"].includes(d.value)).map((d) => d.value).join(" · ")}</p>
                {p.error && <p className="text-xs text-rouge-vif font-bold">{p.error} — non envoyé</p>}
              </div>
              <p className="font-bold text-sm">{euros(p.total)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 pt-4 border-t border-creme/10 space-y-1.5 text-sm">
          <div className="flex justify-between"><dt className="text-creme/60">Sous-total</dt><dd className="font-bold">{euros(t.subtotal)}</dd></div>
          {c.mode === "livraison" && (
            <div className="flex justify-between"><dt className="text-creme/60">Livraison</dt><dd>{t.deliveryKnown ? euros(t.delivery) : "à confirmer par le restaurant"}</dd></div>
          )}
        </dl>
        <div className="mt-3 flex justify-between items-baseline">
          <span className="font-bold">Total</span>
          <span className="font-display text-4xl text-or">{euros(t.total)}</span>
        </div>
        {c.mode === "livraison" && !t.deliveryKnown && <p className="text-xs text-creme/50 text-right">hors frais de livraison</p>}

        {(erreurs.global || erreurs.panier) && <p className="mt-4 rounded-xl bg-rouge/15 border border-rouge/40 p-3 text-sm font-semibold">{erreurs.global ?? erreurs.panier}</p>}
        {!url && <p className="mt-4 rounded-xl bg-or/10 border border-or/40 p-3 text-sm">La commande WhatsApp sera disponible dès que le restaurant aura renseigné son numéro officiel.</p>}

        <a
          href={ok ? url! : undefined}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={!ok}
          onClick={(e) => {
            setTouche(true);
            if (!ok) {
              e.preventDefault();
              return;
            }
            const { notes: _n, time: _t, ...garde } = c;
            localStorage.setItem(CLE, JSON.stringify(garde));
            setEnvoye(true);
          }}
          className={`mt-5 flex items-center justify-center gap-3 min-h-14 rounded-2xl font-extrabold text-lg transition ${ok ? "bg-[#25d366] text-noir hover:brightness-110 shadow-lg shadow-[#25d366]/25" : "bg-creme/10 text-creme/40 cursor-not-allowed"}`}
        >
          <IconWhatsApp /> Commander par WhatsApp
        </a>
        <p className="mt-3 text-xs text-creme/50">WhatsApp s&apos;ouvre avec ta commande déjà rédigée : il te reste à appuyer sur « Envoyer ». Aucun paiement en ligne.</p>

        <AnimatePresence>
          {envoye && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-xl border border-creme/15 bg-creme/5 p-4 text-sm" role="status">
              <p className="font-bold">WhatsApp a été ouvert.</p>
              <p className="mt-1 text-creme/65">Pense à appuyer sur « Envoyer » dans WhatsApp. Ta commande ne sera validée qu&apos;après la réponse du restaurant.</p>
            </motion.div>
          )}
        </AnimatePresence>

        <details className="mt-4 text-xs text-creme/55">
          <summary className="cursor-pointer">Aperçu du message envoyé</summary>
          <pre className="mt-2 whitespace-pre-wrap font-sans bg-black/30 rounded-xl p-3 max-h-72 overflow-auto">{message}</pre>
        </details>
      </aside>
    </div>
  );
}
