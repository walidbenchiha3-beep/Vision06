"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "./CartProvider";
import { IconMaison, IconMenu, IconSac, IconTacos, IconX } from "./Icons";

const LIENS = [
  { href: "/", label: "Accueil" },
  { href: "/carte", label: "Notre carte" },
  { href: "/specialites", label: "Nos spécialités" },
  { href: "/contact", label: "Contact" },
];

function BoutonPanier({ className = "" }: { className?: string }) {
  const { count, setOpen, bump } = useCart();
  return (
    <button onClick={() => setOpen(true)} className={`relative grid place-items-center size-12 rounded-2xl border border-creme/12 bg-creme/5 hover:border-or/60 transition ${className}`} aria-label={`Ouvrir le panier (${count} article${count > 1 ? "s" : ""})`}>
      <IconSac />
      <AnimatePresence>
        {count > 0 && (
          <motion.span key={bump} initial={{ scale: 0.4 }} animate={{ scale: [1.5, 1] }} transition={{ duration: 0.4 }} className="absolute -top-1.5 -right-1.5 min-w-6 h-6 px-1.5 rounded-full bg-rouge text-white text-xs font-extrabold grid place-items-center shadow-lg shadow-rouge/40">
            {count}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

export default function Header() {
  const path = usePathname();
  const [ouvert, setOuvert] = useState(false);
  const [defile, setDefile] = useState(false);
  const { count, setOpen, config } = useCart();
  useEffect(() => {
    const f = () => setDefile(window.scrollY > 24);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  useEffect(() => setOuvert(false), [path]);
  if (path.startsWith("/admin")) return null;

  return (
    <>
      {config.ordering.closed && (
        <div className="bg-or text-noir text-center text-sm font-bold px-4 py-2">{config.ordering.closedMessage}</div>
      )}
      <header className={`sticky top-0 z-40 transition-all duration-300 ${defile ? "bg-noir/80 backdrop-blur-xl border-b border-creme/8" : "bg-transparent"}`}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-18 sm:h-20 flex items-center gap-4">
          <Link href="/" className="flex items-center gap-3 shrink-0" aria-label="Banav' Food — accueil">
            <Image src="/images/logo-banav-food.webp" alt="Logo Banav' Food" width={58} height={60} priority className="h-12 sm:h-14 w-auto drop-shadow-[0_6px_14px_rgba(0,0,0,.6)]" />
            <span className="hidden sm:block leading-tight">
              <span className="block font-display text-xl tracking-wide">BANAV&apos; FOOD</span>
              <span className="block text-[11px] tracking-[.28em] uppercase text-creme/55 font-semibold">Cannes · 06</span>
            </span>
          </Link>
          <nav className="hidden lg:flex items-center gap-1 mx-auto" aria-label="Navigation principale">
            {LIENS.map((l) => {
              const actif = l.href === "/" ? path === "/" : path.startsWith(l.href);
              return (
                <Link key={l.href} href={l.href} className={`relative px-4 py-2 rounded-xl font-semibold transition ${actif ? "text-or" : "text-creme/80 hover:text-creme"}`}>
                  {l.label}
                  {actif && <motion.span layoutId="nav-actif" className="absolute left-4 right-4 -bottom-0.5 h-0.5 rounded bg-gradient-to-r from-rouge to-or" />}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto lg:ml-0 flex items-center gap-2 sm:gap-3">
            <BoutonPanier />
            <Link href="/carte" className="btn-primaire hidden sm:inline-flex">Commander</Link>
            <button className="lg:hidden grid place-items-center size-12 rounded-2xl border border-creme/12 bg-creme/5" onClick={() => setOuvert(true)} aria-label="Ouvrir le menu" aria-expanded={ouvert}>
              <IconMenu />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {ouvert && (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setOuvert(false)} />
            <motion.nav initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 30, stiffness: 300 }} className="absolute right-0 top-0 bottom-0 w-[86%] max-w-sm bg-encre border-l border-creme/10 p-6 flex flex-col lueur-fond" aria-label="Menu mobile">
              <div className="flex justify-between items-center mb-8">
                <Image src="/images/logo-banav-food.webp" alt="" width={58} height={60} className="h-14 w-auto" />
                <button onClick={() => setOuvert(false)} className="grid place-items-center size-12 rounded-2xl bg-creme/5 border border-creme/10" aria-label="Fermer le menu"><IconX /></button>
              </div>
              {[...LIENS, { href: "/composer-tacos", label: "Composer mon tacos" }].map((l, i) => (
                <motion.div key={l.href} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i + 0.1 }}>
                  <Link href={l.href} className="block py-4 font-display text-3xl uppercase border-b border-creme/8">{l.label}</Link>
                </motion.div>
              ))}
              <Link href="/carte" className="btn-primaire mt-auto">Commander maintenant</Link>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* barre de navigation mobile, toujours à portée de pouce */}
      <nav className="lg:hidden fixed bottom-3 inset-x-3 z-30 h-16 rounded-3xl bg-encre/85 backdrop-blur-xl border border-creme/10 shadow-2xl shadow-black/60 grid grid-cols-4 pb-[env(safe-area-inset-bottom)]" aria-label="Navigation rapide">
        {[
          { href: "/", label: "Accueil", icon: <IconMaison className="size-6" /> },
          { href: "/carte", label: "La carte", icon: <IconMenu className="size-6" /> },
          { href: "/composer-tacos", label: "Tacos", icon: <IconTacos className="size-6" /> },
        ].map((l) => {
          const actif = l.href === "/" ? path === "/" : path.startsWith(l.href);
          return (
            <Link key={l.href} href={l.href} className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${actif ? "text-or" : "text-creme/60"}`}>
              {l.icon}
              {l.label}
            </Link>
          );
        })}
        <button onClick={() => setOpen(true)} className="relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-creme/60">
          <IconSac className="size-6" />
          Panier
          {count > 0 && <span className="absolute top-1.5 right-[calc(50%-22px)] min-w-5 h-5 px-1 rounded-full bg-rouge text-white text-[10px] font-extrabold grid place-items-center">{count}</span>}
        </button>
      </nav>
    </>
  );
}
