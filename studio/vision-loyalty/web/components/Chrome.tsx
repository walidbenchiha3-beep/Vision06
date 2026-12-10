import Link from "next/link";

export function Nav({ cta = true }: { cta?: boolean }) {
  return (
    <header className="nav">
      <div className="wrap">
        <Link href="/" className="brand"><img src="/icon.png" alt="" width={30} height={30} />Vision Loyalty</Link>
        <nav aria-label="Navigation principale">
          <Link href="/#fonctionnalites">Fonctionnalités</Link>
          <Link href="/#demo">Démo</Link>
          <Link href="/#tarifs">Tarifs</Link>
          <Link href="/#faq">FAQ</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/connexion">Connexion</Link>
        </nav>
        {cta && <Link href="/#tarifs" className="btn primary">Essai gratuit</Link>}
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site">
      <div className="wrap">
        <div>
          <Link href="/" className="brand"><img src="/icon.png" alt="" width={26} height={26} />Vision Loyalty</Link>
          <p style={{ maxWidth: 340, marginTop: 12 }}>Cartes de fidélité numériques pour les commerces de proximité.</p>
        </div>
        <nav aria-label="Liens légaux">
          <Link href="/contact">Contact</Link>
          <Link href="/mentions-legales">Mentions légales</Link>
          <Link href="/confidentialite">Confidentialité</Link>
          <Link href="/cgu">CGU</Link>
          <Link href="/connexion">Espace commerçant</Link>
        </nav>
        <p style={{ width: "100%", margin: 0 }}>© {new Date().getFullYear()} Vision Loyalty. Apple Wallet est une marque d&apos;Apple Inc. Google Wallet est une marque de Google LLC.</p>
      </div>
    </footer>
  );
}
