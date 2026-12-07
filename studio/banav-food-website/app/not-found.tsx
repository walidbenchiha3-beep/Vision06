import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="font-display text-8xl text-or">404</p>
      <h1 className="titre text-4xl mt-4">Page introuvable</h1>
      <p className="mt-3 text-creme/60">Cette page n&apos;existe pas ou plus.</p>
      <Link href="/carte" className="btn-primaire mt-8">Voir la carte</Link>
    </div>
  );
}
