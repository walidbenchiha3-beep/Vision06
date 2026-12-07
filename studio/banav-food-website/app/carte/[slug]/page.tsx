import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import ProductCustomizer, { EnteteProduit } from "@/components/ProductCustomizer";
import { euros } from "@/lib/pricing";
import { SITE_URL } from "@/lib/site";
import { getConfig } from "@/lib/store";

type P = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const cfg = await getConfig();
  return cfg.products.filter((p) => p.kind !== "tacos").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getConfig()).products.find((x) => x.slug === slug);
  if (!p) return {};
  const prix = p.price != null ? ` — ${euros(p.price)}` : "";
  return {
    title: `${p.name}${prix} à Cannes`,
    description: `${p.name} chez Banav' Food Cannes : ${p.description}`.slice(0, 160),
    alternates: { canonical: `/carte/${p.slug}` },
    openGraph: { images: [{ url: p.image, alt: p.name }] },
  };
}

export default async function Fiche({ params }: P) {
  const { slug } = await params;
  const cfg = await getConfig();
  const p = cfg.products.find((x) => x.slug === slug);
  if (!p) notFound();
  if (p.kind === "tacos") redirect("/composer-tacos");
  const cat = cfg.categories.find((c) => c.id === p.category);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MenuItem",
    name: p.name,
    description: p.description,
    image: p.image.startsWith("http") ? p.image : `${SITE_URL}${p.image}`,
    ...(p.price != null ? { offers: { "@type": "Offer", price: (p.price / 100).toFixed(2), priceCurrency: "EUR", availability: p.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" } } : {}),
  };
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-6 pb-10 lueur-fond">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav className="text-sm text-creme/50" aria-label="Fil d'Ariane">
        <Link href="/carte" className="hover:text-or">Carte</Link>
        {cat && <> / <Link href={`/carte?categorie=${cat.slug}`} className="hover:text-or">{cat.name}</Link></>}
      </nav>
      <div className="mt-6 grid lg:grid-cols-2 gap-10 items-start">
        <div className="lg:sticky lg:top-28"><EnteteProduit product={p} /></div>
        <div>
          <h1 className="titre text-5xl sm:text-6xl">{p.name}</h1>
          <p className="mt-3 font-display text-3xl text-or">
            {p.price == null ? "Prix à venir" : euros(p.price)}
            {p.priceMenu != null && <span className="ml-3 text-lg text-creme/60 font-sans font-semibold">Menu {euros(p.priceMenu)}</span>}
          </p>
          <p className="mt-4 text-lg text-creme/70">{p.description}</p>
          {!!p.ingredients.length && (
            <div className="mt-5">
              <h2 className="font-extrabold">Ingrédients</h2>
              <ul className="mt-2 flex flex-wrap gap-2">{p.ingredients.map((i) => <li key={i} className="puce">{i}</li>)}</ul>
            </div>
          )}
          <p className="mt-4 text-sm text-creme/50">Allergènes : <Link href="/infos/allergenes" className="underline">informations allergènes</Link>.</p>
          <div className="mt-8 carte-premium p-5 sm:p-6"><ProductCustomizer product={p} /></div>
        </div>
      </div>
    </div>
  );
}
