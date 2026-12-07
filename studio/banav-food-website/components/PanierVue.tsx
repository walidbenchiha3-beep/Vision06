"use client";

import Link from "next/link";
import { AnimatePresence } from "framer-motion";
import { euros, totals } from "@/lib/pricing";
import { LignePanier } from "./CartDrawer";
import { useCart } from "./CartProvider";
import { IconFleche, IconSac } from "./Icons";

export default function PanierVue() {
  const { priced, ready, clear, config } = useCart();
  if (!ready) return <p className="text-creme/50">Chargement du panier…</p>;
  if (!priced.length)
    return (
      <div className="carte-premium p-10 text-center">
        <IconSac className="size-12 mx-auto text-or" />
        <p className="mt-4 text-xl font-bold">Ton panier est vide</p>
        <p className="mt-1 text-creme/60">Découvre nos tacos lyonnais, burgers et smash burgers.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/carte" className="btn-primaire">Voir la carte</Link>
          <Link href="/composer-tacos" className="btn-second">Composer un tacos</Link>
        </div>
      </div>
    );
  const t = totals(config, priced, "emporter");
  const erreurs = priced.some((p) => p.error);
  return (
    <div className="grid lg:grid-cols-[1fr_340px] gap-6 items-start">
      <div>
        <ul className="space-y-3"><AnimatePresence initial={false}>{priced.map((p) => <LignePanier key={p.line.id} p={p} />)}</AnimatePresence></ul>
        <button onClick={() => confirm("Vider le panier ?") && clear()} className="mt-4 text-sm text-creme/50 hover:text-rouge-vif">Vider le panier</button>
      </div>
      <aside className="carte-premium p-5 lg:sticky lg:top-28">
        <dl className="space-y-2">
          <div className="flex justify-between"><dt className="text-creme/60">Sous-total</dt><dd className="font-bold">{euros(t.subtotal)}</dd></div>
          <div className="flex justify-between text-sm"><dt className="text-creme/60">Livraison</dt><dd className="text-creme/60 text-right">calculée à l&apos;étape suivante</dd></div>
        </dl>
        <div className="mt-4 pt-4 border-t border-creme/10 flex justify-between items-baseline"><span className="font-bold">Total</span><span className="font-display text-4xl text-or">{euros(t.subtotal)}</span></div>
        {erreurs && <p className="mt-3 text-sm text-or">Certains articles ne peuvent pas être commandés et ne seront pas envoyés.</p>}
        <Link href="/commande" className="btn-primaire w-full mt-5 min-h-14 text-lg" aria-disabled={t.subtotal === 0}>Passer commande <IconFleche /></Link>
        <Link href="/carte" className="block text-center mt-3 text-sm text-creme/60 hover:text-creme">Ajouter d&apos;autres produits</Link>
      </aside>
    </div>
  );
}
