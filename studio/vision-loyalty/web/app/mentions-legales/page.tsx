import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";
export const metadata: Metadata = { title: "Mentions légales" };
const S = [
  { h: "Éditeur", p: "[Raison sociale], [forme juridique] au capital de [montant] €, immatriculée au RCS de [ville] sous le numéro [SIREN]. Siège : [adresse]. TVA intracommunautaire : [numéro]. Directeur de la publication : [nom]. Contact : contact@visionloyalty.app." },
  { h: "Hébergement", p: "Site et API : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis. Base de données : Supabase Inc. (région Union européenne)." },
  { h: "Propriété intellectuelle", p: "La marque Vision Loyalty, son logo, le site et l'application sont protégés. Toute reproduction sans autorisation est interdite. Apple Wallet est une marque d'Apple Inc. Google Wallet est une marque de Google LLC." },
  { h: "Données personnelles", p: "Voir la politique de confidentialité. Délégué / contact : privacy@visionloyalty.app." },
];
export default function Page() { return <LegalPage title="Mentions légales" sections={S} intro="Les mentions entre crochets doivent être complétées par l'éditeur avant la mise en ligne publique." />; }
