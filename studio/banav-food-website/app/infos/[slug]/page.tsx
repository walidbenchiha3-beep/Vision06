import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getConfig } from "@/lib/store";
import type { SiteConfig } from "@/lib/types";

const A = ({ children }: { children: React.ReactNode }) => <mark className="bg-or/20 text-or px-1 rounded">[À compléter : {children}]</mark>;
const val = (v: string, label: string) => (v ? v : <A>{label}</A>);

const PAGES: Record<string, { titre: string; corps: (c: SiteConfig) => React.ReactNode }> = {
  "mentions-legales": {
    titre: "Mentions légales",
    corps: (c) => {
      const r = c.restaurant;
      return (
        <>
          <h2>Éditeur du site</h2>
          <p>Raison sociale : {val(r.legal.companyName, "raison sociale")}<br />SIRET : {val(r.legal.siret, "numéro SIRET")}<br />Adresse : {val(r.address && `${r.address}, ${r.postalCode} ${r.city}`, "adresse du siège")}<br />Directeur de la publication : {val(r.legal.publisher, "nom du responsable")}<br />Contact : {val(r.email || r.phone, "e-mail ou téléphone")}</p>
          <h2>Hébergement</h2>
          <p>{val(r.legal.host, "nom, adresse et téléphone de l'hébergeur")}</p>
          <h2>Propriété intellectuelle</h2>
          <p>Les contenus du site (textes, visuels, logo) appartiennent à Banav&apos; Food et ne peuvent être reproduits sans autorisation.</p>
        </>
      );
    },
  },
  confidentialite: {
    titre: "Politique de confidentialité",
    corps: (c) => (
      <>
        <h2>Données collectées</h2>
        <p>Le site ne crée aucun compte client et ne propose aucun paiement en ligne. Les informations saisies au moment de la commande (prénom, téléphone, adresse, instructions) servent uniquement à rédiger le message WhatsApp que vous envoyez vous-même au restaurant.</p>
        <p>Le contenu du panier et vos coordonnées sont conservés uniquement dans votre navigateur (stockage local) pour vous éviter de les ressaisir. Vous pouvez les effacer à tout moment en vidant les données du site dans votre navigateur.</p>
        <h2>WhatsApp</h2>
        <p>L&apos;envoi de la commande passe par WhatsApp, service édité par WhatsApp Ireland Ltd, soumis à sa propre politique de confidentialité.</p>
        <h2>Responsable du traitement et durée de conservation</h2>
        <p>Responsable : {val(c.restaurant.legal.companyName, "raison sociale")}. Durée de conservation des messages de commande : <A>durée</A>.</p>
        <h2>Vos droits</h2>
        <p>Vous disposez d&apos;un droit d&apos;accès, de rectification et de suppression de vos données : {val(c.restaurant.email, "adresse de contact")}. Vous pouvez également saisir la CNIL.</p>
        <h2>Cookies</h2>
        <p>Le site n&apos;utilise pas de cookies publicitaires ni de mesure d&apos;audience. Un cookie technique est utilisé uniquement pour l&apos;espace d&apos;administration.</p>
      </>
    ),
  },
  cgv: {
    titre: "Conditions générales de vente",
    corps: (c) => (
      <>
        <h2>Commande</h2>
        <p>La commande est préparée en ligne puis transmise au restaurant par WhatsApp. Elle n&apos;est définitive qu&apos;après confirmation explicite du restaurant, qui peut la refuser (rupture, fermeture, zone non desservie).</p>
        <h2>Prix</h2>
        <p>Les prix sont indiqués en euros TTC. Les frais de livraison éventuels sont indiqués avant l&apos;envoi ou confirmés par le restaurant.</p>
        <h2>Paiement</h2>
        <p>Aucun paiement n&apos;est effectué sur le site. Moyens de paiement acceptés à la remise de la commande : <A>moyens de paiement</A>.</p>
        <h2>Annulation et réclamation</h2>
        <p>Les denrées périssables préparées à la demande ne bénéficient pas du droit de rétractation (article L221-28 du Code de la consommation). Réclamations : {val(c.restaurant.phone || c.restaurant.email, "contact")}.</p>
        <h2>Vendeur</h2>
        <p>{val(c.restaurant.legal.companyName, "raison sociale")} — SIRET {val(c.restaurant.legal.siret, "SIRET")}.</p>
      </>
    ),
  },
  allergenes: {
    titre: "Informations allergènes",
    corps: (c) => (
      <>
        <p>Nos préparations peuvent contenir ou être en contact avec les 14 allergènes réglementaires : gluten, crustacés, œufs, poissons, arachides, soja, lait, fruits à coque, céleri, moutarde, graines de sésame, sulfites, lupin, mollusques.</p>
        <p>Le détail des allergènes par produit est <A>à fournir par le restaurant</A>. En cas d&apos;allergie, précisez-le dans les informations complémentaires de votre commande et contactez le restaurant{c.restaurant.phone ? ` au ${c.restaurant.phone}` : ""} avant de commander.</p>
      </>
    ),
  },
  livraison: {
    titre: "Livraison et retrait",
    corps: (c) => (
      <>
        <h2>Zones et frais</h2>
        {c.deliveryZones.length ? (
          <ul>{c.deliveryZones.map((z) => <li key={z.id}>{z.name} ({z.postalCodes.join(", ")}) : {z.fee == null ? "frais à confirmer" : `${(z.fee / 100).toFixed(2).replace(".", ",")} €`}{z.minimum != null ? ` — minimum ${(z.minimum / 100).toFixed(2).replace(".", ",")} €` : ""}</li>)}</ul>
        ) : (
          <p>Les zones et frais de livraison sont confirmés par le restaurant à réception de la commande.</p>
        )}
        <h2>Délais</h2>
        <p>L&apos;heure souhaitée est indicative ; le restaurant confirme l&apos;horaire par WhatsApp.</p>
        <h2>À emporter</h2>
        <p>Retrait au restaurant : {val(c.restaurant.address && `${c.restaurant.address}, ${c.restaurant.postalCode} ${c.restaurant.city}`, "adresse du restaurant")}.</p>
      </>
    ),
  },
};

type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => Object.keys(PAGES).map((slug) => ({ slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = PAGES[(await params).slug];
  return p ? { title: p.titre, alternates: { canonical: `/infos/${(await params).slug}` } } : {};
}

export default async function Info({ params }: P) {
  const { slug } = await params;
  const p = PAGES[slug];
  if (!p) notFound();
  const cfg = await getConfig();
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 pt-6 pb-10">
      <h1 className="titre text-5xl sm:text-6xl">{p.titre}</h1>
      <article className="mt-8 space-y-4 text-creme/75 leading-relaxed [&_h2]:font-display [&_h2]:text-2xl [&_h2]:uppercase [&_h2]:text-creme [&_h2]:pt-4 [&_ul]:list-disc [&_ul]:pl-5">{p.corps(cfg)}</article>
      <nav className="mt-12 flex flex-wrap gap-3 text-sm">
        {Object.entries(PAGES).filter(([s]) => s !== slug).map(([s, x]) => <Link key={s} href={`/infos/${s}`} className="puce">{x.titre}</Link>)}
      </nav>
    </div>
  );
}
