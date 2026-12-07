import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { euros } from "@/lib/pricing";
import { getConfig } from "@/lib/store";

export const metadata: Metadata = {
  title: "Nos spécialités lyonnaises à Cannes — tacos lyonnais, pizza boisée",
  description: "Les spécialités lyonnaises de Banav' Food à Cannes : tacos lyonnais M, L, XL, gratinage, pizza boisée et smash burgers.",
  alternates: { canonical: "/specialites" },
};

export default async function Specialites() {
  const cfg = await getConfig();
  const t = cfg.tacos;
  const pizza = cfg.products.find((p) => p.slug === "pizza-boisee");
  const smash = cfg.products.filter((p) => p.category === "smash-burgers");
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-6 pb-10 lueur-fond">
      <p className="surtitre">De Lyon à Cannes</p>
      <h1 className="titre text-6xl sm:text-7xl mt-2">Nos <span className="text-or">spécialités</span></h1>
      <p className="mt-3 text-creme/60 max-w-2xl">Les vraies saveurs lyonnaises, préparées à Cannes.</p>

      <Reveal className="mt-12 grid md:grid-cols-2 gap-8 items-center">
        <div className="relative aspect-square max-w-md mx-auto w-full">
          <div className="absolute inset-10 rounded-full bg-[radial-gradient(closest-side,rgba(227,38,43,.45),transparent)] blur-2xl" />
          <Image src="/images/tacos.webp" alt="Tacos lyonnais Banav' Food" fill sizes="(max-width:768px) 90vw, 450px" className="object-contain drop-shadow-[0_30px_30px_rgba(0,0,0,.7)]" />
        </div>
        <div>
          <h2 className="titre text-5xl">Le tacos <span className="text-or">lyonnais</span></h2>
          <p className="mt-3 text-creme/70">Né à Lyon, le tacos se compose à ta façon : viandes, garniture, sauces et suppléments, avec ou sans gratinage.</p>
          <ul className="mt-5 grid grid-cols-3 gap-3">
            {t.sizes.map((s) => (
              <li key={s.id} className="carte-premium p-3 text-center">
                <p className="font-display text-4xl">{s.label}</p>
                <p className="text-or font-extrabold">{euros(s.price)}</p>
                <p className="text-xs text-creme/55">{s.meats} viande{s.meats > 1 ? "s" : ""}</p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-creme/60">Gratinage +{euros(t.gratinage)} · En menu +{euros(t.menuSupplement)}</p>
          <Link href="/composer-tacos" className="btn-primaire mt-6">Composer mon tacos</Link>
        </div>
      </Reveal>

      {pizza && (
        <Reveal className="mt-20 grid md:grid-cols-2 gap-8 items-center">
          <div className="md:order-2 relative aspect-square max-w-md mx-auto w-full">
            <div className="absolute inset-10 rounded-full bg-[radial-gradient(closest-side,rgba(247,194,26,.35),transparent)] blur-2xl" />
            <Image src={pizza.image} alt={pizza.name} fill sizes="(max-width:768px) 90vw, 450px" className="object-contain animate-[tourne_60s_linear_infinite]" />
          </div>
          <div>
            <h2 className="titre text-5xl">La pizza <span className="text-or">boisée</span></h2>
            <p className="mt-3 text-creme/70">{pizza.description}</p>
            <ul className="mt-4 flex flex-wrap gap-2">{pizza.ingredients.map((i) => <li key={i} className="puce">{i}</li>)}</ul>
            <p className="mt-4 font-display text-3xl text-or">{pizza.price == null ? "Prix communiqué prochainement" : euros(pizza.price)}</p>
            <Link href={`/carte/${pizza.slug}`} className="btn-second mt-6">Voir la pizza boisée</Link>
          </div>
        </Reveal>
      )}

      {!!smash.length && (
        <Reveal className="mt-20">
          <h2 className="titre text-5xl">Les <span className="text-or">smash burgers</span></h2>
          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {smash.map((p) => (
              <Link key={p.id} href={`/carte/${p.slug}`} className="carte-premium p-4 group">
                <div className="relative aspect-square"><Image src={p.image} alt={p.name} fill sizes="250px" className="object-contain transition group-hover:scale-105" /></div>
                <p className="mt-2 font-bold">{p.name}</p>
                <p className="text-or font-extrabold">{euros(p.price)}</p>
              </Link>
            ))}
          </div>
        </Reveal>
      )}
    </div>
  );
}
