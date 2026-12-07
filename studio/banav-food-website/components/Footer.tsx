import Image from "next/image";
import Link from "next/link";
import { SNAP_URL } from "@/lib/site";
import type { SiteConfig } from "@/lib/types";
import { IconSnap } from "./Icons";

export function Horaires({ config, className = "" }: { config: SiteConfig; className?: string }) {
  const h = config.restaurant.hours;
  if (!h.length)
    return (
      <p className={`text-creme/60 text-sm ${className}`}>
        Horaires communiqués sur Snapchat : <span className="text-or font-semibold">{config.restaurant.snapchat}</span>
      </p>
    );
  return (
    <dl className={`grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-sm ${className}`}>
      {h.map((x) => (
        <div key={x.day} className="contents">
          <dt className="font-semibold text-creme/85">{x.day}</dt>
          <dd className="text-creme/60">{x.hours}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function Footer({ config }: { config: SiteConfig }) {
  const r = config.restaurant;
  return (
    <footer className="relative mt-24 border-t border-creme/8 bg-encre lueur-fond pb-28 lg:pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Image src="/images/logo-banav-food.webp" alt="Logo Banav' Food" width={110} height={114} className="h-24 w-auto" />
          <p className="mt-4 text-sm text-creme/60 max-w-xs">Les saveurs lyonnaises, à Cannes. Tacos, burgers, smash burgers et pizza boisée.</p>
          <a href={SNAP_URL(r.snapchat)} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#fffc00] text-black font-extrabold px-4 min-h-11">
            <IconSnap className="size-5" /> {r.snapchat}
          </a>
        </div>
        <div>
          <p className="surtitre mb-4">Commander</p>
          <ul className="space-y-2.5 text-creme/75">
            <li><Link href="/carte" className="hover:text-or">Notre carte</Link></li>
            <li><Link href="/composer-tacos" className="hover:text-or">Composer mon tacos</Link></li>
            <li><Link href="/specialites" className="hover:text-or">Nos spécialités lyonnaises</Link></li>
            <li><Link href="/infos/livraison" className="hover:text-or">Livraison et retrait</Link></li>
          </ul>
        </div>
        <div>
          <p className="surtitre mb-4">Horaires</p>
          <Horaires config={config} />
        </div>
        <div>
          <p className="surtitre mb-4">Contact</p>
          <address className="not-italic text-sm text-creme/70 space-y-1.5">
            <p>{r.name} — {r.city}</p>
            {r.address && <p>{r.address}{r.postalCode ? `, ${r.postalCode}` : ""}</p>}
            {r.phone && <p><a href={`tel:${r.phone.replace(/\s/g, "")}`} className="hover:text-or">{r.phone}</a></p>}
            {r.email && <p><a href={`mailto:${r.email}`} className="hover:text-or">{r.email}</a></p>}
          </address>
          <Link href="/contact" className="mt-3 inline-block text-sm font-semibold text-or">Nous contacter →</Link>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-6 border-t border-creme/8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-creme/45">
        <span>© {new Date().getFullYear()} {r.name}</span>
        <Link href="/infos/mentions-legales" className="hover:text-creme">Mentions légales</Link>
        <Link href="/infos/confidentialite" className="hover:text-creme">Confidentialité</Link>
        <Link href="/infos/cgv" className="hover:text-creme">CGV</Link>
        <Link href="/infos/allergenes" className="hover:text-creme">Allergènes</Link>
        <Link href="/infos/livraison" className="hover:text-creme">Livraison</Link>
      </div>
    </footer>
  );
}
