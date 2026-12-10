import Link from "next/link";
import { Nav, Footer } from "@/components/Chrome";
import { Card3D, DemoSim, Reveal, Theme } from "@/components/Interactive";
import { PLANS } from "@/lib/plans";

const STEPS = [
  { n: "01", t: "Créez votre carte", d: "Logo, couleurs, récompense, règles : l'aperçu se met à jour en direct dans l'application." },
  { n: "02", t: "Affichez le QR code", d: "Au comptoir, sur la vitrine ou le ticket. Le client le scanne, saisit son prénom et son nom." },
  { n: "03", t: "La carte rejoint son Wallet", d: "Apple Wallet ou Google Wallet, en dix secondes. Sans télécharger d'application." },
  { n: "04", t: "Scannez, fidélisez", d: "À chaque passage, vous scannez sa carte depuis votre téléphone. Le solde se met à jour sur son écran." },
];

const FEATURES = [
  { t: "Scanner anti-fraude", d: "Protection contre les doubles scans, plafond par passage, retraits justifiés et tracés. Vos clients ne peuvent jamais se créditer eux-mêmes." },
  { t: "Notifications sur l'écran verrouillé", d: "Une promotion, un anniversaire, un client absent depuis un mois : le message arrive directement sur sa carte Wallet." },
  { t: "Statistiques réelles", d: "Clients actifs, fréquence des visites, taux de retour, récompenses utilisées. Calculés sur votre activité, jamais estimés." },
  { t: "Points, tampons ou montant", d: "Choisissez la mécanique qui colle à votre commerce : 1 achat = 1 tampon, 1 € = 1 point, ou un programme VIP." },
  { t: "Équipe et établissements", d: "Comptes caissiers et responsables avec des droits distincts, jusqu'à 3 établissements avec l'offre Elite." },
  { t: "Vos données vous appartiennent", d: "Hébergement sécurisé, commerces strictement cloisonnés, export CSV, suppression du compte en un geste." },
];

const FAQ = [
  ["Mes clients doivent-ils installer une application ?", "Non. Ils scannent votre QR code, saisissent leur prénom et leur nom, puis ajoutent la carte à Apple Wallet (iPhone) ou Google Wallet (Android). Seul le commerçant utilise l'application Vision Loyalty."],
  ["Comment fonctionne l'essai gratuit ?", "Les nouveaux abonnés éligibles profitent de 7 jours gratuits. L'abonnement est géré par l'App Store ou Google Play : vous pouvez le résilier à tout moment depuis les réglages de votre téléphone, au moins 24 heures avant la fin de l'essai pour ne pas être débité."],
  ["Un client peut-il tricher et s'ajouter des points ?", "Non. Les points ne peuvent être ajoutés que par votre équipe, depuis l'application, après authentification. Le serveur bloque les doubles scans, plafonne les points par passage et journalise chaque opération."],
  ["Que se passe-t-il si mon client change de téléphone ?", "Sa carte Wallet se restaure avec son compte Apple ou Google. Son solde est conservé sur nos serveurs et la carte se met à jour automatiquement."],
  ["Puis-je changer d'offre ?", "Oui, à tout moment depuis l'application. Le changement est appliqué par l'App Store ou Google Play selon leurs règles de proratisation."],
  ["Mes données sont-elles en sécurité ?", "Chaque commerce est isolé au niveau de la base de données. Les cartes Wallet sont signées cryptographiquement, l'administration exige une double authentification et chaque action sensible est journalisée."],
];

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <section className="hero">
          <div className="wrap hero-grid">
            <div>
              <Reveal><span className="eyebrow">Fidélité nouvelle génération</span></Reveal>
              <Reveal delay={80}><h1>La carte de fidélité qui vit dans <span className="grad">le Wallet</span> de vos clients.</h1></Reveal>
              <Reveal delay={160}><p className="lead" style={{ marginTop: 22 }}>Restaurants, snacks, barbiers, salons, boulangeries : remplacez les cartons perdus par une carte numérique élégante, mise à jour à chaque passage. Sans application pour vos clients.</p></Reveal>
              <Reveal delay={240}>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 32 }}>
                  <Link href="#tarifs" className="btn primary lg">Essayer gratuitement 7 jours</Link>
                  <Link href="#demo" className="btn ghost lg">Voir la démo</Link>
                  <Theme />
                </div>
                <p className="muted" style={{ marginTop: 14 }}>Sans engagement · Apple Wallet et Google Wallet · 100 % en français</p>
              </Reveal>
            </div>
            <Reveal delay={200} className="hero-card">
              <Card3D look={{ name: "Maison Lumen", bg: "linear-gradient(145deg,#2a1b52,#0d0a1a 55%,#1a0f3a)", fg: "#FFFFFF", accent: "#A47BFF", balance: 8, threshold: 10, reward: "Le soin offert", member: "Inès B.", initial: "L" }} width={460} />
            </Reveal>
          </div>
        </section>

        <section id="fonctionnalites" style={{ paddingTop: 40 }}>
          <div className="wrap">
            <Reveal><span className="eyebrow">Comment ça marche</span></Reveal>
            <Reveal delay={60}><h2 style={{ marginTop: 14, maxWidth: 760 }}>Quatre étapes. Aucune carte en carton.</h2></Reveal>
            <ol className="steps">
              {STEPS.map((s, i) => (
                <Reveal key={s.n} as="li" delay={i * 90} className="glass step"><b>{s.n}</b><h3>{s.t}</h3><p>{s.d}</p></Reveal>
              ))}
            </ol>
            <div className="features">
              {FEATURES.map((f, i) => (
                <Reveal key={f.t} delay={(i % 3) * 80} className="feature"><h3>{f.t}</h3><p>{f.d}</p></Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="demo" className="band">
          <div className="wrap">
            <Reveal><span className="eyebrow">Démonstration interactive</span></Reveal>
            <Reveal delay={60}><h2 style={{ marginTop: 14 }}>Classic Burger 06, en direct.</h2></Reveal>
            <Reveal delay={120}><p className="lead" style={{ marginTop: 16 }}>Jouez le rôle du caissier : scannez, tentez un double scan, débloquez le burger offert. L&apos;application complète est aussi testable en mode démonstration.</p></Reveal>
            <DemoSim />
            <div style={{ textAlign: "center", marginTop: 40 }}>
              <a href="/app/" className="btn ghost lg">Ouvrir l&apos;application en mode démo</a>
            </div>
          </div>
        </section>

        <section id="tarifs">
          <div className="wrap">
            <Reveal><span className="eyebrow">Tarifs</span></Reveal>
            <Reveal delay={60}><h2 style={{ marginTop: 14 }}>Une offre pour chaque comptoir.</h2></Reveal>
            <Reveal delay={120}><p className="lead" style={{ marginTop: 16 }}>Prix TTC par mois. 7 jours d&apos;essai gratuit pour les nouveaux abonnés éligibles. Abonnement souscrit dans l&apos;application via l&apos;App Store ou Google Play.</p></Reveal>
            <div className="plans">
              {PLANS.map((p, i) => (
                <Reveal key={p.code} delay={i * 100} className={`glass plan ${p.code === "pro" ? "featured" : ""}`}>
                  {p.code === "pro" && <span className="tag">Le plus choisi</span>}
                  <span className="eyebrow">{p.name}</span>
                  <div className="price">{p.price}<small>/mois</small></div>
                  <ul>{p.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
                  <a href="#telecharger" className={`btn ${p.code === "pro" ? "primary" : "ghost"}`} style={{ width: "100%" }}>Commencer l&apos;essai</a>
                </Reveal>
              ))}
            </div>
            <p className="muted" style={{ marginTop: 18 }}>* Clients illimités sous réserve d&apos;un usage raisonnable correspondant à l&apos;activité normale de 3 établissements au plus.</p>
          </div>
        </section>

        <section id="faq" className="band">
          <div className="wrap faq">
            <div>
              <Reveal><span className="eyebrow">Questions fréquentes</span></Reveal>
              <Reveal delay={60}><h2 style={{ marginTop: 14 }}>Tout ce qu&apos;il faut savoir.</h2></Reveal>
              <Reveal delay={120}><p className="lead" style={{ marginTop: 16 }}>Une autre question ? <Link href="/contact">Écrivez-nous</Link>.</p></Reveal>
            </div>
            <div>
              {FAQ.map(([q, a], i) => (
                <Reveal key={q} delay={i * 50}><details className="qa"><summary>{q}</summary><p>{a}</p></details></Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="telecharger">
          <div className="wrap">
            <Reveal className="glass cta">
              <h2>Votre première carte en cinq minutes.</h2>
              <p className="lead" style={{ margin: "16px auto 28px" }}>Téléchargez Vision Loyalty sur l&apos;iPhone ou Android du commerce, créez votre carte et affichez votre QR code dès aujourd&apos;hui.</p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <span className="btn primary lg" aria-disabled>App Store · bientôt disponible</span>
                <span className="btn ghost lg" aria-disabled>Google Play · bientôt disponible</span>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "SoftwareApplication", name: "Vision Loyalty", applicationCategory: "BusinessApplication", operatingSystem: "iOS, Android",
        offers: PLANS.map((p) => ({ "@type": "Offer", name: p.name, price: (p.priceCents / 100).toFixed(2), priceCurrency: "EUR" })),
      }) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      }) }} />
    </>
  );
}
