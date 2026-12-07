import type { Metadata } from "next";
import { Horaires } from "@/components/Footer";
import { IconSnap, IconWhatsApp } from "@/components/Icons";
import { SNAP_URL } from "@/lib/site";
import { getConfig } from "@/lib/store";

export const metadata: Metadata = {
  title: "Contact et horaires — Banav' Food Cannes",
  description: "Contacter Banav' Food à Cannes : horaires, Snapchat banavfood06, commande par WhatsApp.",
  alternates: { canonical: "/contact" },
};

export default async function Contact() {
  const cfg = await getConfig();
  const r = cfg.restaurant;
  const adresse = [r.address, `${r.postalCode} ${r.city}`.trim()].filter(Boolean).join(", ");
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-6 pb-10 lueur-fond">
      <p className="surtitre">Banav&apos; Food · Cannes</p>
      <h1 className="titre text-6xl sm:text-7xl mt-2"><span className="text-or">Contact</span></h1>
      <div className="mt-10 grid md:grid-cols-2 gap-5">
        <section className="carte-premium p-6">
          <h2 className="font-display text-2xl uppercase">Horaires</h2>
          <Horaires config={cfg} className="mt-4" />
        </section>
        <section className="carte-premium p-6 space-y-4">
          <h2 className="font-display text-2xl uppercase">Nous joindre</h2>
          <p><span className="text-creme/55">Ville : </span>{r.city || "Cannes"}</p>
          {r.address && <p><span className="text-creme/55">Adresse : </span>{adresse}</p>}
          {r.phone && <p><span className="text-creme/55">Téléphone : </span><a href={`tel:${r.phone.replace(/\s/g, "")}`} className="underline">{r.phone}</a></p>}
          {r.email && <p><span className="text-creme/55">E-mail : </span><a href={`mailto:${r.email}`} className="underline">{r.email}</a></p>}
          <div className="flex flex-wrap gap-3 pt-2">
            {r.snapchat && <a href={SNAP_URL(r.snapchat)} target="_blank" rel="noopener noreferrer" className="btn-second"><IconSnap className="size-5" /> {r.snapchat}</a>}
            {r.whatsapp && <a href={`https://wa.me/${r.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn-second"><IconWhatsApp className="size-5" /> WhatsApp</a>}
          </div>
        </section>
      </div>
    </div>
  );
}
