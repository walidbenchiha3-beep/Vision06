"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { euros, priceProduct } from "@/lib/pricing";
import type { Product, ProductSelection } from "@/lib/types";
import { useCart } from "./CartProvider";
import { IconCheck, IconMoins, IconPlus } from "./Icons";

/** Personnalisation d'un produit (format seul/menu, boisson, ingrédients retirés, suppléments, remarque). */
export default function ProductCustomizer({ product, onDone, defaultMenu = false }: { product: Product; onDone?: () => void; defaultMenu?: boolean }) {
  const { config, add } = useCart();
  const [sel, setSel] = useState<ProductSelection>({
    type: "product",
    productId: product.id,
    format: defaultMenu && product.priceMenu != null ? "menu" : "seul",
    drink: null,
    removed: [],
    extras: [],
    note: "",
  });
  const [qty, setQty] = useState(1);
  const r = useMemo(() => priceProduct(config, sel), [config, sel]);
  const ferme = config.ordering.closed;
  const toggle = (k: "removed" | "extras", v: string) => setSel((s) => ({ ...s, [k]: s[k].includes(v) ? s[k].filter((x) => x !== v) : [...s[k], v] }));

  return (
    <div className="space-y-6">
      {product.priceMenu != null && (
        <fieldset>
          <legend className="font-extrabold mb-3">Format</legend>
          <div className="grid grid-cols-2 gap-3">
            {(["seul", "menu"] as const).map((f) => (
              <button key={f} type="button" onClick={() => setSel((s) => ({ ...s, format: f, drink: f === "seul" ? null : s.drink }))} data-actif={sel.format === f} className="carte-premium p-4 text-left transition data-[actif=true]:border-rouge-vif data-[actif=true]:bg-rouge/15">
                <span className="block font-display text-2xl uppercase">{f === "seul" ? "Seul" : "Menu"}</span>
                <span className="text-or font-bold">{euros(f === "seul" ? product.price : product.priceMenu)}</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {sel.format === "menu" && config.drinks.length > 0 && (
        <fieldset>
          <legend className="font-extrabold mb-3">Ta boisson</legend>
          <div className="flex flex-wrap gap-2">
            {config.drinks.map((d) => (
              <button key={d.id} type="button" className="puce" data-actif={sel.drink === d.id} onClick={() => setSel((s) => ({ ...s, drink: s.drink === d.id ? null : d.id }))}>
                {d.label}
                {d.price > 0 && <span className="text-or">+{euros(d.price)}</span>}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {!!product.removable?.length && (
        <fieldset>
          <legend className="font-extrabold mb-1">Ingrédients</legend>
          <p className="text-sm text-creme/55 mb-3">Touche un ingrédient pour le retirer.</p>
          <div className="flex flex-wrap gap-2">
            {product.removable.map((i) => {
              const retire = sel.removed.includes(i);
              return (
                <motion.button whileTap={{ scale: 0.92 }} key={i} type="button" className={`puce ${retire ? "line-through opacity-50" : ""}`} onClick={() => toggle("removed", i)} aria-pressed={retire}>
                  {i}
                </motion.button>
              );
            })}
          </div>
        </fieldset>
      )}
      {!!product.extras?.length && (
        <fieldset>
          <legend className="font-extrabold mb-3">Suppléments</legend>
          <div className="flex flex-wrap gap-2">
            {product.extras.map((x) => (
              <motion.button whileTap={{ scale: 0.92 }} key={x.id} type="button" className="puce" data-actif={sel.extras.includes(x.id)} onClick={() => toggle("extras", x.id)}>
                {sel.extras.includes(x.id) && <IconCheck />}
                {x.label} <span className="text-or">+{euros(x.price)}</span>
              </motion.button>
            ))}
          </div>
        </fieldset>
      )}
      <label className="block">
        <span className="font-extrabold">Remarque pour la cuisine</span>
        <textarea maxLength={200} value={sel.note} onChange={(e) => setSel((s) => ({ ...s, note: e.target.value }))} className="champ mt-2 py-3 min-h-20" placeholder="Ex. : sauce à part" />
      </label>

      <div className="flex gap-3 items-center sticky bottom-0 pt-3 pb-1 bg-gradient-to-t from-encre via-encre to-transparent">
        <div className="flex items-center rounded-2xl border border-creme/12 bg-creme/5">
          <button type="button" className="grid place-items-center size-12" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Diminuer"><IconMoins /></button>
          <span className="w-6 text-center font-extrabold">{qty}</span>
          <button type="button" className="grid place-items-center size-12" onClick={() => setQty((q) => Math.min(50, q + 1))} aria-label="Augmenter"><IconPlus /></button>
        </div>
        <button
          type="button"
          disabled={!!r.error || ferme}
          onClick={() => {
            add(sel, qty);
            onDone?.();
          }}
          className="btn-primaire flex-1 min-h-14 text-base"
        >
          {ferme ? "Commandes fermées" : r.error ? "Indisponible en ligne" : `Ajouter · ${euros(r.unit * qty)}`}
        </button>
      </div>
      {r.error && <p className="text-sm text-creme/60">{r.error}. {product.price == null && "Le prix sera affiché dès qu'il sera communiqué par le restaurant."}</p>}
    </div>
  );
}

export function EnteteProduit({ product }: { product: Product }) {
  return (
    <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-[radial-gradient(closest-side,rgba(247,140,40,.35),transparent),linear-gradient(160deg,#2a1611,#110a08)]">
      <Image src={product.image} alt={product.name} fill sizes="(max-width:768px) 100vw, 560px" className="object-contain p-4 drop-shadow-[0_30px_30px_rgba(0,0,0,.7)]" />
      {product.imageProvisional && <span className="absolute left-3 bottom-3 text-[11px] font-bold bg-black/70 rounded-full px-3 py-1">Visuel provisoire</span>}
    </div>
  );
}
