import type { Metadata } from "next";
import PanierVue from "@/components/PanierVue";

export const metadata: Metadata = { title: "Mon panier", robots: { index: false, follow: false } };

export default function Panier() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-6 pb-10 lueur-fond">
      <p className="surtitre">Ta commande</p>
      <h1 className="titre text-6xl sm:text-7xl mt-2">Mon <span className="text-or">panier</span></h1>
      <div className="mt-8"><PanierVue /></div>
    </div>
  );
}
