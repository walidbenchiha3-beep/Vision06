import Link from "next/link";
export default function NotFound() {
  return <main className="wrap" style={{ padding: "120px 0", textAlign: "center" }}><span className="eyebrow">404</span><h1 style={{ fontSize: 44, margin: "14px 0" }}>Page introuvable</h1><p className="lead" style={{ margin: "0 auto 24px" }}>Ce lien n&apos;existe pas ou a expiré.</p><Link className="btn primary" href="/">Retour à l&apos;accueil</Link></main>;
}
