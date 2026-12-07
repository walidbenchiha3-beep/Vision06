"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Product, SiteConfig } from "@/lib/types";
import { IconLoupe, IconX } from "./Icons";
import ProductCard, { ProductModal } from "./ProductCard";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export default function MenuBrowser({ config, initial }: { config: SiteConfig; initial: string }) {
  const cats = useMemo(() => config.categories.slice().sort((a, b) => a.order - b.order), [config]);
  const [cat, setCat] = useState(cats.some((c) => c.slug === initial) ? initial : "tout");
  const [q, setQ] = useState("");
  const [ouvert, setOuvert] = useState<{ p: Product; menu: boolean } | null>(null);

  const sections = useMemo(() => {
    const n = norm(q.trim());
    const ok = (p: Product) => !n || norm(`${p.name} ${p.description} ${p.ingredients.join(" ")}`).includes(n);
    return cats
      .filter((c) => cat === "tout" || c.slug === cat)
      .map((c) => {
        const menu = c.id === "menus";
        const items = menu ? config.products.filter((p) => p.priceMenu != null || p.kind === "tacos") : config.products.filter((p) => p.category === c.id);
        return { c, menu, items: items.filter(ok) };
      })
      .filter((s) => s.items.length > 0 || (!q && cat !== "tout"));
  }, [cats, cat, q, config.products]);

  const choisir = (slug: string) => {
    setCat(slug);
    const u = new URL(window.location.href);
    if (slug === "tout") u.searchParams.delete("categorie");
    else u.searchParams.set("categorie", slug);
    window.history.replaceState(null, "", u);
  };

  return (
    <>
      <div className="sticky top-18 sm:top-20 z-30 -mx-4 px-4 sm:mx-0 sm:px-0 py-3 bg-noir/85 backdrop-blur-xl">
        <label className="relative block">
          <span className="sr-only">Rechercher un produit</span>
          <IconLoupe className="size-5 absolute left-4 top-1/2 -translate-y-1/2 text-creme/45" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Un burger, un tacos, un ingrédient…" className="champ !pl-12 !pr-12" />
          {q && (
            <button onClick={() => setQ("")} className="absolute right-2 top-1/2 -translate-y-1/2 grid place-items-center size-10" aria-label="Effacer la recherche"><IconX className="size-5" /></button>
          )}
        </label>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]" role="tablist" aria-label="Catégories">
          {[{ slug: "tout", name: "Tout" }, ...cats].map((c) => (
            <button key={c.slug} role="tab" aria-selected={cat === c.slug} data-actif={cat === c.slug} onClick={() => choisir(c.slug)} className="puce shrink-0 relative">
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 space-y-16">
        <AnimatePresence mode="popLayout">
          {sections.map(({ c, menu, items }) => (
            <motion.section key={c.id} layout initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} aria-labelledby={`sec-${c.id}`}>
              <h2 id={`sec-${c.id}`} className="titre text-4xl sm:text-5xl">{c.name}</h2>
              {c.description && <p className="mt-2 text-creme/60">{c.description}</p>}
              {items.length ? (
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((p, i) => <ProductCard key={p.id} product={p} menu={menu && p.kind !== "tacos"} onOpen={(x) => setOuvert({ p: x, menu })} priority={i < 2} />)}
                </div>
              ) : (
                <p className="mt-6 carte-premium p-6 text-creme/60">Cette catégorie sera bientôt disponible en ligne. Renseignez-vous sur place ou sur Snapchat : <span className="text-or font-semibold">{config.restaurant.snapchat}</span>.</p>
              )}
            </motion.section>
          ))}
        </AnimatePresence>
        {sections.length === 0 && <p className="text-center text-creme/60 py-16">Aucun produit ne correspond à « {q} ».</p>}
      </div>
      <ProductModal product={ouvert?.p ?? null} menu={ouvert?.menu} onClose={() => setOuvert(null)} />
    </>
  );
}
