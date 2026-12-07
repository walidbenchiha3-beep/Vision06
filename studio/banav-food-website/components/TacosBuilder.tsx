"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { euros, priceTacos } from "@/lib/pricing";
import type { TacosSelection } from "@/lib/types";
import { useCart } from "./CartProvider";
import { IconCheck, IconMoins, IconPlus } from "./Icons";

function Etape({ n, titre, aide, children }: { n: number; titre: string; aide?: string; children: React.ReactNode }) {
  return (
    <section className="carte-premium p-5 sm:p-6" aria-labelledby={`etape-${n}`}>
      <div className="flex items-baseline justify-between gap-3 mb-4">
        <h2 id={`etape-${n}`} className="flex items-center gap-3 font-display text-2xl sm:text-3xl uppercase">
          <span className="grid place-items-center size-10 rounded-xl bg-gradient-to-b from-rouge-vif to-rouge text-xl shrink-0">{n}</span>
          {titre}
        </h2>
        {aide && <span className="text-xs sm:text-sm font-bold text-or text-right">{aide}</span>}
      </div>
      {children}
    </section>
  );
}

export default function TacosBuilder() {
  const { config, add } = useCart();
  const router = useRouter();
  const t = config.tacos;
  const tacos = config.products.find((p) => p.kind === "tacos");
  const [s, setS] = useState<TacosSelection>({ type: "tacos", size: t.sizes[1]?.id ?? t.sizes[0].id, meats: [], garnishes: [], sauces: [], supplements: [], gratinage: false, menu: false, note: "" });
  const [qty, setQty] = useState(1);
  const [secoue, setSecoue] = useState(0);
  const size = t.sizes.find((x) => x.id === s.size)!;
  const r = useMemo(() => priceTacos(config, s), [config, s]);
  const ferme = config.ordering.closed || (tacos ? !tacos.available : false);

  const tog = (k: "meats" | "garnishes" | "sauces" | "supplements", id: string) =>
    setS((x) => {
      const on = x[k].includes(id);
      if (!on && k === "meats" && x.meats.length >= size.meats) {
        if (size.meats === 1) return { ...x, meats: [id] };
        setSecoue((n) => n + 1);
        return x;
      }
      if (!on && k === "sauces" && t.sauceMax != null && x.sauces.length >= t.sauceMax) {
        setSecoue((n) => n + 1);
        return x;
      }
      return { ...x, [k]: on ? x[k].filter((v) => v !== id) : [...x[k], id] };
    });
  const choisirTaille = (id: string) => {
    const nv = t.sizes.find((x) => x.id === id)!;
    setS((x) => ({ ...x, size: id, meats: x.meats.slice(0, nv.meats) }));
  };

  const ajouter = () => {
    add(s, qty);
    setS((x) => ({ ...x, meats: [], garnishes: [], sauces: [], supplements: [], gratinage: false, menu: false, note: "" }));
    setQty(1);
  };

  const carteChoix = (actif: boolean) => `relative carte-premium p-3 text-center transition ${actif ? "!border-rouge-vif bg-rouge/15 shadow-lg shadow-rouge/20" : "hover:border-creme/25"}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-6 items-start pb-20 lg:pb-0 [&>*]:min-w-0">
      <div className="space-y-5 min-w-0">
        <Etape n={1} titre="La taille">
          <div className="grid grid-cols-3 gap-3">
            {t.sizes.map((x) => (
              <motion.button whileTap={{ scale: 0.95 }} key={x.id} onClick={() => choisirTaille(x.id)} className={carteChoix(s.size === x.id)} aria-pressed={s.size === x.id}>
                <span className="block font-display text-4xl sm:text-5xl">{x.label}</span>
                <span className="block text-or font-extrabold">{euros(x.price)}</span>
                <span className="block text-xs text-creme/55">{x.meats} viande{x.meats > 1 ? "s" : ""}</span>
              </motion.button>
            ))}
          </div>
        </Etape>

        <Etape n={2} titre="Tes viandes" aide={`${s.meats.length} / ${size.meats} sélectionnée${size.meats > 1 ? "s" : ""}`}>
          <motion.div key={secoue} animate={secoue ? { x: [0, -8, 8, -5, 5, 0] } : {}} transition={{ duration: 0.4 }} className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {t.meats.map((m) => {
              const on = s.meats.includes(m.id);
              return (
                <motion.button whileTap={{ scale: 0.94 }} key={m.id} onClick={() => tog("meats", m.id)} className={carteChoix(on)} aria-pressed={on}>
                  <motion.div animate={{ scale: on ? 1.12 : 1, rotate: on ? -4 : 0 }} transition={{ type: "spring", stiffness: 300, damping: 14 }} className="relative h-20 sm:h-24">
                    {m.image && <Image src={m.image} alt="" fill sizes="160px" className="object-contain drop-shadow-[0_10px_10px_rgba(0,0,0,.6)]" />}
                  </motion.div>
                  <span className="block mt-2 text-sm font-bold">{m.label}</span>
                  <AnimatePresence>{on && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute top-2 right-2 grid place-items-center size-6 rounded-full bg-rouge"><IconCheck className="size-3.5" /></motion.span>}</AnimatePresence>
                </motion.button>
              );
            })}
          </motion.div>
          {size.meats > 1 && s.meats.length >= size.meats && <p className="mt-3 text-sm text-creme/55">Maximum atteint pour la taille {size.label}. Retire une viande pour en choisir une autre.</p>}
        </Etape>

        <Etape n={3} titre="Ta garniture" aide="Au choix">
          <div className="grid grid-cols-3 gap-3">
            {t.garnishes.map((g) => {
              const on = s.garnishes.includes(g.id);
              return (
                <motion.button whileTap={{ scale: 0.94 }} key={g.id} onClick={() => tog("garnishes", g.id)} className={carteChoix(on)} aria-pressed={on}>
                  <motion.div animate={{ scale: on ? 1.12 : 1 }} className="relative h-16">{g.image && <Image src={g.image} alt="" fill sizes="120px" className="object-contain" />}</motion.div>
                  <span className="block mt-2 text-sm font-bold">{g.label}</span>
                </motion.button>
              );
            })}
          </div>
        </Etape>

        <Etape n={4} titre="Ta sauce" aide={t.sauceMax != null ? `${s.sauces.length} / ${t.sauceMax} maximum` : `${s.sauces.length} choisie${s.sauces.length > 1 ? "s" : ""}`}>
          <div className="flex flex-wrap gap-2">
            {t.sauces.map((x) => (
              <motion.button whileTap={{ scale: 0.92 }} key={x.id} className="puce" data-actif={s.sauces.includes(x.id)} onClick={() => tog("sauces", x.id)} aria-pressed={s.sauces.includes(x.id)}>
                {s.sauces.includes(x.id) && <IconCheck />}
                {x.label}
              </motion.button>
            ))}
          </div>
        </Etape>

        <Etape n={5} titre="Suppléments" aide="Optionnel">
          <motion.button whileTap={{ scale: 0.98 }} onClick={() => setS((x) => ({ ...x, gratinage: !x.gratinage }))} aria-pressed={s.gratinage} className={`w-full flex items-center gap-4 rounded-2xl p-3 border transition ${s.gratinage ? "border-or bg-or/15" : "border-creme/12 bg-creme/5"}`}>
            <div className="relative w-24 h-16 rounded-xl overflow-hidden shrink-0"><Image src="/images/gratinage.webp" alt="" fill sizes="96px" className="object-cover" /></div>
            <span className="flex-1 text-left"><span className="block font-display text-2xl uppercase">Gratinage</span><span className="text-sm text-creme/60">Le tacos gratiné, irrésistible</span></span>
            <span className="font-extrabold text-or">+{euros(t.gratinage)}</span>
            <span className={`grid place-items-center size-7 rounded-lg border ${s.gratinage ? "bg-or border-or text-noir" : "border-creme/30"}`}>{s.gratinage && <IconCheck />}</span>
          </motion.button>
          <div className="mt-4 grid sm:grid-cols-2 gap-2">
            {t.supplements.map((x) => {
              const on = s.supplements.includes(x.id);
              return (
                <button key={x.id} onClick={() => tog("supplements", x.id)} aria-pressed={on} className={`flex items-center gap-3 rounded-xl px-4 min-h-12 border transition ${on ? "border-rouge-vif bg-rouge/15" : "border-creme/10 bg-creme/[.03]"}`}>
                  <span className={`grid place-items-center size-6 rounded-md border ${on ? "bg-rouge border-rouge" : "border-creme/30"}`}>{on && <IconCheck className="size-3.5" />}</span>
                  <span className="flex-1 text-left font-semibold">{x.label}</span>
                  <span className={on ? "text-or font-bold" : "text-creme/55"}>+{euros(x.price)}</span>
                </button>
              );
            })}
          </div>
        </Etape>

        <Etape n={6} titre="Formule et instructions">
          <button onClick={() => setS((x) => ({ ...x, menu: !x.menu }))} aria-pressed={s.menu} className={`w-full flex items-center gap-3 rounded-xl px-4 min-h-14 border transition ${s.menu ? "border-rouge-vif bg-rouge/15" : "border-creme/10 bg-creme/[.03]"}`}>
            <span className={`grid place-items-center size-6 rounded-md border ${s.menu ? "bg-rouge border-rouge" : "border-creme/30"}`}>{s.menu && <IconCheck className="size-3.5" />}</span>
            <span className="flex-1 text-left font-bold">En menu</span>
            <span className="text-or font-bold">+{euros(t.menuSupplement)}</span>
          </button>
          <label className="block mt-4">
            <span className="font-bold">Instructions particulières</span>
            <textarea maxLength={200} value={s.note} onChange={(e) => setS((x) => ({ ...x, note: e.target.value }))} className="champ mt-2 py-3 min-h-20" placeholder="Ex. : bien croustillant, sauce à part…" />
          </label>
        </Etape>
      </div>

      {/* barre de prix mobile, au-dessus de la navigation basse */}
      <div className="lg:hidden fixed inset-x-3 bottom-[5.75rem] z-40 flex items-center gap-3 rounded-2xl border border-creme/15 bg-encre/90 backdrop-blur-xl p-2 pl-4 shadow-2xl">
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-bold text-creme/55 truncate">{r.error ?? `Tacos ${size.label}${qty > 1 ? ` × ${qty}` : ""}`}</p>
          <p className="font-display text-2xl text-or leading-none">{euros(r.unit * qty)}</p>
        </div>
        <button disabled={!!r.error || ferme} onClick={ajouter} className="btn-primaire !min-h-12 !px-5 text-sm">{ferme ? "Fermé" : "Ajouter"}</button>
      </div>

      {/* récapitulatif collant */}
      <aside className="lg:sticky lg:top-28 carte-premium p-5 sm:p-6 overflow-hidden relative" aria-label="Récapitulatif">
        <div className="absolute inset-x-0 top-0 h-40 bg-[radial-gradient(closest-side,rgba(247,140,40,.35),transparent)]" />
        <motion.div key={s.meats.length + s.supplements.length + Number(s.gratinage)} initial={{ scale: 0.9, rotate: -6 }} animate={{ scale: 1, rotate: -3 }} transition={{ type: "spring", stiffness: 250, damping: 12 }} className="relative h-40">
          <Image src={tacos?.image ?? "/images/tacos.webp"} alt="Ton tacos" fill sizes="340px" className="object-contain drop-shadow-[0_24px_24px_rgba(0,0,0,.7)]" />
        </motion.div>
        <h2 className="relative font-display text-3xl uppercase mt-2">Tacos {size.label}</h2>
        <dl className="mt-3 space-y-1.5 text-sm">
          {[
            ["Viandes", t.meats.filter((m) => s.meats.includes(m.id)).map((m) => m.label).join(", ") || "—"],
            ["Garniture", t.garnishes.filter((m) => s.garnishes.includes(m.id)).map((m) => m.label).join(", ") || "Sans"],
            ["Sauces", t.sauces.filter((m) => s.sauces.includes(m.id)).map((m) => m.label).join(", ") || "Sans sauce"],
            ["Suppléments", [...(s.gratinage ? ["Gratinage"] : []), ...t.supplements.filter((m) => s.supplements.includes(m.id)).map((m) => m.label)].join(", ") || "Aucun"],
            ["Formule", s.menu ? "Menu" : "Seul"],
          ].map(([k, v]) => (
            <div key={k} className="flex gap-3"><dt className="w-24 shrink-0 text-creme/50">{k}</dt><dd className="font-semibold">{v}</dd></div>
          ))}
        </dl>
        <div className="mt-5 flex items-center justify-between">
          <div className="flex items-center rounded-2xl border border-creme/12 bg-creme/5">
            <button className="grid place-items-center size-12" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Diminuer"><IconMoins /></button>
            <span className="w-6 text-center font-extrabold">{qty}</span>
            <button className="grid place-items-center size-12" onClick={() => setQty((q) => Math.min(50, q + 1))} aria-label="Augmenter"><IconPlus /></button>
          </div>
          <motion.p key={r.unit * qty} initial={{ scale: 1.25, color: "#fff" }} animate={{ scale: 1, color: "#f7c21a" }} className="font-display text-4xl">{euros(r.unit * qty)}</motion.p>
        </div>
        {r.error && <p className="mt-3 text-sm font-semibold text-or">{r.error}</p>}
        <button
          disabled={!!r.error || ferme}
          onClick={ajouter}
          className="btn-primaire w-full mt-4 min-h-14 text-lg"
        >
          {ferme ? "Commandes fermées" : "Ajouter au panier"}
        </button>
        <button onClick={() => router.push("/carte")} className="w-full mt-2 min-h-11 text-sm text-creme/60 hover:text-creme">Continuer sur la carte</button>
      </aside>
    </div>
  );
}
