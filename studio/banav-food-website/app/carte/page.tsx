import type { Metadata } from "next";
import MenuBrowser from "@/components/MenuBrowser";
import { SITE_URL } from "@/lib/site";
import { getConfig } from "@/lib/store";

export const metadata: Metadata = {
  title: "Notre carte — tacos, burgers, smash burgers, pizza boisée",
  description: "La carte Banav' Food Cannes avec les prix : tacos lyonnais M, L, XL, 12 burgers à la carte, smash burgers et pizza boisée. Commande en ligne.",
  alternates: { canonical: "/carte" },
};

export default async function Carte({ searchParams }: { searchParams: Promise<{ categorie?: string }> }) {
  const cfg = await getConfig();
  const { categorie = "" } = await searchParams;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Menu",
    name: "Carte Banav' Food Cannes",
    url: `${SITE_URL}/carte`,
    hasMenuSection: cfg.categories.map((c) => ({
      "@type": "MenuSection",
      name: c.name,
      hasMenuItem: cfg.products
        .filter((p) => p.category === c.id && p.price != null)
        .map((p) => ({ "@type": "MenuItem", name: p.name, description: p.description, offers: { "@type": "Offer", price: (p.price! / 100).toFixed(2), priceCurrency: "EUR" } })),
    })).filter((s) => s.hasMenuItem.length),
  };
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-6 pb-10 lueur-fond">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <p className="surtitre">Banav&apos; Food · Cannes</p>
      <h1 className="titre text-6xl sm:text-7xl mt-2">Notre <span className="text-or">carte</span></h1>
      <p className="mt-3 text-creme/60 max-w-2xl">Tacos lyonnais, burgers, smash burgers et pizza boisée : les produits et les prix de la carte officielle.</p>
      <div className="mt-6"><MenuBrowser config={cfg} initial={categorie} /></div>
    </div>
  );
}
