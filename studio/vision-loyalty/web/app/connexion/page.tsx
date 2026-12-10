import type { Metadata } from "next";
import { Nav, Footer } from "@/components/Chrome";
import { env, publicUrl } from "@/lib/env";
import { MerchantSpace } from "./MerchantSpace";

export const metadata: Metadata = { title: "Espace commerçant", description: "Connectez-vous à votre espace Vision Loyalty : abonnement, QR code d'inscription, accès à l'application." };
export const dynamic = "force-dynamic";

export default function Connexion() {
  const url = env("SUPABASE_URL"), anon = env("SUPABASE_ANON_KEY");
  return (<><Nav cta={false} /><main className="wrap" style={{ maxWidth: 520, padding: "70px 0 90px" }}>
    <span className="eyebrow">Espace commerçant</span>
    <h1 style={{ fontSize: "clamp(34px,6vw,48px)", margin: "14px 0 10px" }}>Connexion</h1>
    <p className="lead">La gestion quotidienne (scanner, clients, carte) se fait dans l&apos;application mobile. Ici : votre abonnement et votre QR code d&apos;inscription.</p>
    {url && anon ? <MerchantSpace url={url} anon={anon} site={publicUrl()} /> : <p className="notice" style={{ marginTop: 24 }}>Le service de connexion n&apos;est pas encore configuré sur ce site. Vous pouvez découvrir l&apos;application en <a href="/app/">mode démonstration</a>.</p>}
  </main><Footer /></>);
}
