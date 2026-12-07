"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { euros } from "@/lib/pricing";
import type { Product } from "@/lib/types";
import { IconX } from "./Icons";
import ProductCustomizer, { EnteteProduit } from "./ProductCustomizer";

export function ProductModal({ product, onClose, menu = false }: { product: Product | null; onClose: () => void; menu?: boolean }) {
  useEffect(() => {
    if (!product) return;
    document.body.style.overflow = "hidden";
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", k);
    };
  }, [product, onClose]);
  return (
    <AnimatePresence>
      {product && (
        <motion.div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />
          <motion.div role="dialog" aria-modal="true" aria-label={product.name} initial={{ y: 80, opacity: 0, scale: 0.97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 80, opacity: 0 }} transition={{ type: "spring", damping: 28, stiffness: 300 }} className="relative w-full sm:max-w-xl max-h-[92dvh] overflow-y-auto rounded-t-[2rem] sm:rounded-[2rem] bg-encre border border-creme/10 p-5 sm:p-7 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <button onClick={onClose} className="absolute right-4 top-4 z-10 grid place-items-center size-11 rounded-2xl bg-black/50 border border-creme/10" aria-label="Fermer"><IconX /></button>
            <EnteteProduit product={product} />
            <h2 className="titre text-4xl mt-5">{product.name}</h2>
            <p className="mt-2 text-creme/65">{product.description}</p>
            {!!product.ingredients.length && <p className="mt-2 text-sm text-creme/50">{product.ingredients.join(" · ")}</p>}
            <div className="mt-6"><ProductCustomizer product={product} onDone={onClose} defaultMenu={menu} /></div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function ProductCard({ product, onOpen, menu = false, priority = false }: { product: Product; onOpen: (p: Product) => void; menu?: boolean; priority?: boolean }) {
  const [survol, setSurvol] = useState(false);
  const prix = menu ? product.priceMenu : product.price;
  const lien = product.kind === "tacos" ? "/composer-tacos" : `/carte/${product.slug}`;
  return (
    <motion.article
      layout
      onHoverStart={() => setSurvol(true)}
      onHoverEnd={() => setSurvol(false)}
      whileHover={{ y: -6 }}
      className="group carte-premium overflow-hidden flex flex-col relative"
    >
      <Link href={lien} className="relative block aspect-[5/4] bg-[radial-gradient(closest-side,rgba(247,140,40,.28),transparent),linear-gradient(160deg,#25140f,#0f0807)] overflow-hidden" aria-label={`${product.name} — voir le détail`}>
        <motion.div animate={{ scale: survol ? 1.08 : 1, rotate: survol ? -2 : 0 }} transition={{ type: "spring", stiffness: 200, damping: 18 }} className="absolute inset-0">
          <Image src={product.image} alt={product.name} fill sizes="(max-width:640px) 92vw, (max-width:1024px) 45vw, 30vw" priority={priority} className="object-contain p-4 drop-shadow-[0_24px_24px_rgba(0,0,0,.7)]" />
        </motion.div>
        <div className="absolute left-3 top-3 flex gap-2">
          {product.isNew && <span className="rounded-full bg-or text-noir text-[11px] font-extrabold uppercase tracking-wider px-3 py-1">Nouveau</span>}
          {product.popular && <span className="rounded-full bg-rouge text-white text-[11px] font-extrabold uppercase tracking-wider px-3 py-1">Populaire</span>}
        </div>
        {!product.available && <span className="absolute inset-0 grid place-items-center bg-black/60 font-bold">Momentanément indisponible</span>}
        {product.imageProvisional && <span className="absolute right-3 bottom-3 text-[10px] font-bold bg-black/70 rounded-full px-2.5 py-1">Visuel provisoire</span>}
      </Link>
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-display text-2xl uppercase leading-tight">{product.name}{menu && " · Menu"}</h3>
        <p className="mt-1.5 text-sm text-creme/60 line-clamp-2">{product.description}</p>
        {!!product.ingredients.length && <p className="mt-1.5 text-xs text-creme/45 line-clamp-1">{product.ingredients.join(" · ")}</p>}
        <div className="mt-auto pt-4 flex items-end justify-between gap-3">
          <div>
            {product.kind === "tacos" && <span className="block text-[11px] uppercase tracking-wider text-creme/50 font-bold">À partir de</span>}
            <span className="font-display text-2xl text-or">{prix == null ? "Prix à venir" : euros(prix)}</span>
            {!menu && product.priceMenu != null && <span className="block text-xs text-creme/50">Menu {euros(product.priceMenu)}</span>}
          </div>
          {product.kind === "tacos" ? (
            <Link href="/composer-tacos" className="btn-primaire !min-h-11 !px-4 text-sm">Composer</Link>
          ) : (
            <button onClick={() => onOpen(product)} disabled={!product.available || prix == null} className="btn-primaire !min-h-11 !px-4 text-sm">Commander</button>
          )}
        </div>
      </div>
    </motion.article>
  );
}

/** Grille de produits avec fenêtre de personnalisation intégrée. */
export function ProductGrid({ products, menu = false }: { products: Product[]; menu?: boolean }) {
  const [ouvert, setOuvert] = useState<Product | null>(null);
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p, i) => <ProductCard key={p.id + (menu ? "-m" : "")} product={p} onOpen={setOuvert} menu={menu} priority={i < 2} />)}
      </div>
      <ProductModal product={ouvert} onClose={() => setOuvert(null)} menu={menu} />
    </>
  );
}
