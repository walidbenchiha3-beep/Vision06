"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { euros } from "@/lib/pricing";
import { useCart } from "./CartProvider";
import { IconMoins, IconPlus, IconPoubelle, IconSac, IconX } from "./Icons";
import type { PricedLine } from "@/lib/types";

export function LignePanier({ p, compact = false }: { p: PricedLine; compact?: boolean }) {
  const { setQty, remove } = useCart();
  return (
    <motion.li layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 60 }} className="carte-premium p-3 flex gap-3">
      <div className="relative size-20 sm:size-24 shrink-0 rounded-2xl bg-black/40 overflow-hidden">
        <Image src={p.image} alt={p.name} fill sizes="96px" className="object-contain p-1" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between gap-2">
          <p className="font-extrabold leading-tight">{p.name}</p>
          <button onClick={() => remove(p.line.id)} className="shrink-0 grid place-items-center size-9 -mt-1 -mr-1 rounded-xl text-creme/50 hover:text-rouge-vif hover:bg-rouge/10" aria-label={`Supprimer ${p.name}`}>
            <IconPoubelle />
          </button>
        </div>
        <dl className={`mt-1 text-xs text-creme/60 leading-relaxed ${compact ? "line-clamp-3" : ""}`}>
          {p.details.filter((d) => !["Non", "Aucun", "Sans"].includes(d.value)).map((d) => (
            <span key={d.label} className="mr-2 inline"><dt className="inline font-semibold text-creme/75">{d.label} :</dt> <dd className="inline">{d.value}</dd></span>
          ))}
        </dl>
        {p.error && <p className="mt-1 text-xs font-bold text-rouge-vif">{p.error}</p>}
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center gap-1 rounded-xl border border-creme/12 bg-creme/5">
            <button className="grid place-items-center size-10" onClick={() => setQty(p.line.id, p.line.qty - 1)} aria-label="Diminuer la quantité"><IconMoins /></button>
            <span className="w-6 text-center font-extrabold" aria-live="polite">{p.line.qty}</span>
            <button className="grid place-items-center size-10 text-rouge-vif" onClick={() => setQty(p.line.id, p.line.qty + 1)} aria-label="Augmenter la quantité"><IconPlus /></button>
          </div>
          <div className="text-right">
            <p className="font-display text-xl text-or">{euros(p.total)}</p>
            {p.line.qty > 1 && <p className="text-[11px] text-creme/50">{euros(p.unit)} l&apos;unité</p>}
          </div>
        </div>
      </div>
    </motion.li>
  );
}

export default function CartDrawer() {
  const { open, setOpen, priced, toast } = useCart();
  const sousTotal = priced.filter((p) => !p.error).reduce((a, p) => a + p.total, 0);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, setOpen]);

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[60]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <motion.aside role="dialog" aria-modal="true" aria-label="Panier" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 32, stiffness: 320 }} className="absolute right-0 inset-y-0 w-full sm:max-w-md bg-encre border-l border-creme/10 flex flex-col lueur-fond">
              <div className="flex items-center justify-between p-5 border-b border-creme/8">
                <div>
                  <p className="font-display text-3xl uppercase">Mon panier</p>
                  <p className="text-sm text-creme/55">{priced.length} produit{priced.length > 1 ? "s" : ""}</p>
                </div>
                <button onClick={() => setOpen(false)} className="grid place-items-center size-12 rounded-2xl bg-creme/5 border border-creme/10" aria-label="Fermer le panier"><IconX /></button>
              </div>
              {priced.length === 0 ? (
                <div className="flex-1 grid place-items-center text-center p-8">
                  <div>
                    <IconSac className="size-14 mx-auto text-creme/25" />
                    <p className="mt-4 font-bold">Ton panier est vide</p>
                    <p className="text-sm text-creme/55 mt-1">Laisse-toi tenter par la carte.</p>
                    <Link href="/carte" onClick={() => setOpen(false)} className="btn-primaire mt-6">Voir la carte</Link>
                  </div>
                </div>
              ) : (
                <>
                  <ul className="flex-1 overflow-y-auto p-4 space-y-3">
                    <AnimatePresence initial={false}>{priced.map((p) => <LignePanier key={p.line.id} p={p} compact />)}</AnimatePresence>
                  </ul>
                  <div className="p-5 border-t border-creme/8 space-y-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                    <div className="flex justify-between items-baseline">
                      <span className="text-creme/70">Sous-total</span>
                      <span className="font-display text-3xl text-or">{euros(sousTotal)}</span>
                    </div>
                    <p className="text-xs text-creme/50">Frais de livraison éventuels calculés à l&apos;étape suivante.</p>
                    <div className="grid grid-cols-2 gap-3">
                      <Link href="/panier" onClick={() => setOpen(false)} className="btn-second">Voir le panier</Link>
                      <Link href="/commande" onClick={() => setOpen(false)} className="btn-primaire">Commander</Link>
                    </div>
                  </div>
                </>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* confirmation animée d'ajout au panier */}
      <AnimatePresence>
        {toast && (
          <motion.div key={toast.id} initial={{ opacity: 0, y: 40, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20 }} className="fixed z-[70] left-1/2 -translate-x-1/2 bottom-24 lg:bottom-8 w-[calc(100%-2rem)] max-w-sm carte-premium !bg-encre/95 backdrop-blur-xl p-3 flex items-center gap-3 shadow-2xl shadow-black/70" role="status">
            <motion.div initial={{ rotate: -20, scale: 0.4 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", stiffness: 400, damping: 14 }} className="relative size-14 shrink-0">
              <Image src={toast.image} alt="" fill sizes="56px" className="object-contain drop-shadow-xl" />
            </motion.div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-extrabold uppercase tracking-widest text-or">Ajouté au panier</p>
              <p className="font-bold truncate">{toast.name}</p>
            </div>
            <button onClick={() => setOpen(true)} className="btn-primaire !min-h-10 !px-4 text-sm">Voir</button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
