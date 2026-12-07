import Image from "next/image";
import Link from "next/link";
import { Horaires } from "@/components/Footer";
import Hero from "@/components/Hero";
import { IconFleche, IconSnap, IconWhatsApp } from "@/components/Icons";
import { ProductGrid } from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import { euros } from "@/lib/pricing";
import { SNAP_URL } from "@/lib/site";
import { getConfig } from "@/lib/store";

const VISUELS: Record<string, string> = {
  pizzas: "/images/pizza-boisee.webp",
  tacos: "/images/tacos.webp",
  burgers: "/images/burger-geant.webp",
  "smash-burgers": "/images/smash-americain.webp",
  menus: "/images/burger-chicken-beef.webp",
};

export default async function Accueil() {
  const cfg = await getConfig();
  const visibles = cfg.products.filter((p) => p.available);
  const populaires = visibles.filter((p) => p.popular).slice(0, 6);
  const nouveautes = visibles.filter((p) => p.isNew);
  const promos = cfg.promotions.filter((p) => p.active);
  const cats = cfg.categories
    .slice()
    .sort((a, b) => a.order - b.order)
    .filter((c) => c.id === "menus" || cfg.products.some((p) => p.category === c.id));
  const t = cfg.tacos;

  return (
    <>
      <Hero />

      {promos.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 -mt-8 relative z-10 grid gap-3 sm:grid-cols-2">
          {promos.map((p) => (
            <div key={p.id} className="rounded-3xl bg-gradient-to-r from-rouge to-[#b5141a] p-5 shadow-xl shadow-rouge/20">
              <p className="font-display text-2xl uppercase">{p.title}</p>
              <p className="text-white/85 text-sm mt-1">{p.description}</p>
            </div>
          ))}
        </section>
      )}

      {/* catégories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-20" aria-labelledby="cat-titre">
        <Reveal>
          <p className="surtitre">Notre carte</p>
          <h2 id="cat-titre" className="titre text-5xl sm:text-6xl mt-3">Une envie, <span className="text-or">un univers</span></h2>
        </Reveal>
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-5">
          {cats.map((c, i) => (
            <Reveal key={c.id} delay={i * 0.06}>
              <Link href={`/carte?categorie=${c.slug}`} className="group relative block aspect-[4/5] rounded-3xl overflow-hidden carte-premium">
                <div className="absolute inset-0 bg-[radial-gradient(closest-side_at_50%_40%,rgba(247,140,40,.35),transparent)] transition group-hover:scale-110 duration-700" />
                {VISUELS[c.id] && (
                  <Image src={VISUELS[c.id]} alt={c.name} fill sizes="(max-width:1024px) 45vw, 18vw" className="object-contain p-5 pb-16 drop-shadow-[0_20px_20px_rgba(0,0,0,.7)] transition duration-700 group-hover:scale-110 group-hover:-rotate-3" />
                )}
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/90 to-transparent">
                  <p className="font-display text-2xl uppercase">{c.name}</p>
                  <p className="text-xs font-bold text-or flex items-center gap-1">Découvrir <IconFleche className="size-3.5" /></p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* spécialités lyonnaises */}
      <section className="relative overflow-hidden py-20 lueur-fond" aria-labelledby="spe-titre">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 grid lg:grid-cols-2 gap-12 items-center">
          <Reveal className="relative aspect-square max-w-xl mx-auto w-full">
            <div className="absolute inset-[10%] rounded-full bg-[radial-gradient(closest-side,rgba(247,194,26,.4),transparent)] blur-2xl" />
            <Image src="/images/tacos.webp" alt="Tacos lyonnais Banav' Food" fill sizes="(max-width:1024px) 90vw, 560px" className="object-contain -rotate-6 drop-shadow-[0_40px_40px_rgba(0,0,0,.75)]" />
            <div className="absolute -right-2 bottom-6 w-44 sm:w-56 aspect-[4/3] rounded-3xl overflow-hidden border border-or/40 shadow-2xl rotate-3">
              <Image src="/images/gratinage.webp" alt="Le gratinage : fromage fondu et doré" fill sizes="224px" className="object-cover" />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="surtitre">Spécialités lyonnaises</p>
            <h2 id="spe-titre" className="titre text-5xl sm:text-6xl mt-3">Le tacos lyonnais, <span className="text-or">généreux et gratiné</span></h2>
            <p className="mt-5 text-creme/70 text-lg">Compose ton tacos comme à Lyon : choisis ta taille, jusqu&apos;à trois viandes, ta garniture, tes sauces, tes suppléments… et termine par le gratinage.</p>
            <ul className="mt-6 grid grid-cols-3 gap-3">
              {t.sizes.map((s) => (
                <li key={s.id} className="carte-premium p-4 text-center">
                  <p className="font-display text-4xl">{s.label}</p>
                  <p className="text-or font-bold">{euros(s.price)}</p>
                  <p className="text-xs text-creme/55">{s.meats} viande{s.meats > 1 ? "s" : ""}</p>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-creme/55">Gratinage +{euros(t.gratinage)} · Menu +{euros(t.menuSupplement)}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/composer-tacos" className="btn-primaire">Composer mon tacos <IconFleche /></Link>
              <Link href="/specialites" className="btn-second">Nos spécialités</Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* produits populaires */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-20" aria-labelledby="pop-titre">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="surtitre">Les plus demandés</p>
            <h2 id="pop-titre" className="titre text-5xl sm:text-6xl mt-3">Sélection <span className="text-or">populaire</span></h2>
          </div>
          <Link href="/carte" className="btn-second">Toute la carte <IconFleche /></Link>
        </Reveal>
        <div className="mt-10"><ProductGrid products={populaires} /></div>
      </section>

      {nouveautes.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 py-10" aria-labelledby="new-titre">
          <Reveal>
            <p className="surtitre">Fraîchement arrivés</p>
            <h2 id="new-titre" className="titre text-5xl sm:text-6xl mt-3">Nouveautés</h2>
          </Reveal>
          <div className="mt-10"><ProductGrid products={nouveautes} /></div>
        </section>
      )}

      {/* présentation */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-20 grid lg:grid-cols-[1fr_1.1fr] gap-12 items-center" aria-labelledby="qui-titre">
        <Reveal className="relative mx-auto w-full max-w-md">
          <div className="relative aspect-[941/1672] rounded-[2rem] overflow-hidden border border-creme/10 shadow-2xl shadow-black/60 rotate-[-2deg]">
            <Image src="/images/affiche-livraison.webp" alt="Banav' Food Cannes — livraison à domicile" fill sizes="(max-width:1024px) 90vw, 420px" className="object-cover" />
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="surtitre">Banav&apos; Food</p>
          <h2 id="qui-titre" className="titre text-5xl sm:text-6xl mt-3">De Lyon <span className="text-or">à Cannes</span></h2>
          <p className="mt-5 text-lg text-creme/70">Banav&apos; Food fait découvrir aux Cannois les vraies saveurs lyonnaises : le tacos généreux et gratiné, des burgers à la carte, des smash burgers au steak boucher et notre pizza boisée, l&apos;incontournable de la maison.</p>
          <p className="mt-4 text-creme/70">Commandez sur ce site en quelques clics, en livraison à domicile ou à emporter, et suivez-nous sur Snapchat.</p>
          <a href={SNAP_URL(cfg.restaurant.snapchat)} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center gap-3 rounded-2xl bg-[#fffc00] text-black font-extrabold px-6 min-h-14 shadow-xl shadow-yellow-500/10">
            <IconSnap /> Snapchat : {cfg.restaurant.snapchat}
          </a>
        </Reveal>
      </section>

      {/* comment commander */}
      <section className="relative py-20 lueur-fond" aria-labelledby="cmd-titre">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal className="text-center">
            <p className="surtitre">Simple et rapide</p>
            <h2 id="cmd-titre" className="titre text-5xl sm:text-6xl mt-3">Commander en <span className="text-or">3 étapes</span></h2>
          </Reveal>
          <ol className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              ["Compose", "Choisis tes produits sur la carte, compose ton tacos et personnalise tes burgers."],
              ["Vérifie", "Retrouve ton panier, indique livraison ou retrait, ton adresse et l'heure souhaitée."],
              ["Envoie", "Ta commande complète s'ouvre dans WhatsApp : appuie sur Envoyer, le restaurant te la confirme."],
            ].map(([t, d], i) => (
              <Reveal key={t} delay={i * 0.1}>
                <li className="carte-premium p-7 h-full relative overflow-hidden">
                  <span className="absolute -right-2 -top-6 font-display text-[9rem] leading-none text-creme/[.04]">{i + 1}</span>
                  <span className="grid place-items-center size-12 rounded-2xl bg-gradient-to-b from-rouge-vif to-rouge font-display text-2xl">{i + 1}</span>
                  <p className="mt-5 font-display text-3xl uppercase">{t}</p>
                  <p className="mt-2 text-creme/65">{d}</p>
                  {i === 2 && <IconWhatsApp className="absolute right-6 bottom-6 size-8 text-[#25d366]" />}
                </li>
              </Reveal>
            ))}
          </ol>
          <div className="mt-10 text-center"><Link href="/carte" className="btn-primaire text-lg min-h-14 px-8">Commander maintenant <IconFleche /></Link></div>
        </div>
      </section>

      {/* horaires & contact */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-20 grid md:grid-cols-2 gap-5" aria-label="Horaires et contact">
        <Reveal className="carte-premium p-8 h-full">
          <p className="surtitre">Horaires</p>
          <h2 className="titre text-4xl mt-3 mb-6">Quand nous trouver</h2>
          <Horaires config={cfg} className="text-base" />
        </Reveal>
        <Reveal delay={0.1} className="carte-premium p-8 h-full">
          <p className="surtitre">Contact</p>
          <h2 className="titre text-4xl mt-3 mb-6">Banav&apos; Food Cannes</h2>
          <div className="space-y-2 text-creme/75">
            {cfg.restaurant.address && <p>{cfg.restaurant.address}, {cfg.restaurant.postalCode} {cfg.restaurant.city}</p>}
            {cfg.restaurant.phone && <p><a className="text-or font-semibold" href={`tel:${cfg.restaurant.phone.replace(/\s/g, "")}`}>{cfg.restaurant.phone}</a></p>}
            <p>Snapchat : <span className="text-or font-semibold">{cfg.restaurant.snapchat}</span></p>
          </div>
          <Link href="/contact" className="btn-second mt-6">Toutes les infos de contact</Link>
        </Reveal>
      </section>
    </>
  );
}
