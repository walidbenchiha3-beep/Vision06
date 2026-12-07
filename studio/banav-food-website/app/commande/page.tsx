import type { Metadata } from "next";
import Checkout from "@/components/Checkout";

export const metadata: Metadata = { title: "Finaliser ma commande", robots: { index: false, follow: false } };

export default function Commande() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-6 pb-10 lueur-fond">
      <p className="surtitre">Dernière étape</p>
      <h1 className="titre text-5xl sm:text-7xl mt-2">Finaliser <span className="text-or">ma commande</span></h1>
      <p className="mt-3 text-creme/60 max-w-2xl">Sans compte, sans paiement en ligne. Ta commande est envoyée au restaurant par WhatsApp ; elle n&apos;est validée qu&apos;après confirmation du restaurant.</p>
      <div className="mt-8"><Checkout /></div>
    </div>
  );
}
