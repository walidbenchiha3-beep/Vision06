import type { Metadata } from "next";
import TacosBuilder from "@/components/TacosBuilder";

export const metadata: Metadata = {
  title: "Composer mon tacos lyonnais — tacos Cannes",
  description: "Compose ton tacos lyonnais chez Banav' Food Cannes : taille M, L ou XL, viandes, garniture, sauces, suppléments et gratinage. Prix calculé en direct.",
  alternates: { canonical: "/composer-tacos" },
};

export default function ComposerTacos() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-6 pb-10 lueur-fond">
      <p className="surtitre">Configurateur</p>
      <h1 className="titre text-6xl sm:text-7xl mt-2">Compose <span className="text-or">ton tacos</span></h1>
      <p className="mt-3 mb-8 text-creme/60 max-w-2xl">Le tacos lyonnais à ta façon. Le prix s&apos;ajuste automatiquement à chaque choix.</p>
      <TacosBuilder />
    </div>
  );
}
