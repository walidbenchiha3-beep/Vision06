"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { IconFleche } from "./Icons";

/** Ingrédients en lévitation autour de la pizza, à des profondeurs différentes (parallaxe). */
const FLOTTANTS = [
  { src: "/images/escalope.webp", alt: "Morceaux de poulet", cls: "left-[2%] top-[14%] w-28 sm:w-40", prof: 60, rot: -18, delai: 0.9 },
  { src: "/images/escalope.webp", alt: "", cls: "right-[1%] top-[6%] w-16 sm:w-24", prof: 35, rot: 12, delai: 1.05, flou: true },
  { src: "/images/escalope.webp", alt: "", cls: "right-[4%] bottom-[10%] w-24 sm:w-32", prof: 75, rot: 20, delai: 1.2 },
  { src: "/images/escalope.webp", alt: "", cls: "left-[10%] bottom-[2%] w-20 sm:w-28", prof: 95, rot: 40, delai: 1.35, flou: true },
];

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduit = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [16, -16]), { stiffness: 80, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-18, 18]), { stiffness: 80, damping: 18 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const pizzaY = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const pizzaS = useTransform(scrollYProgress, [0, 1], [1, 0.82]);
  const texteY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const opac = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const bouge = (e: React.PointerEvent) => {
    if (reduit || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <section ref={ref} onPointerMove={bouge} className="relative -mt-18 sm:-mt-20 pt-20 sm:pt-28 min-h-[100svh] overflow-hidden flex items-center">
      {/* lumières rouges et dorées, faisceaux volumétriques */}
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70rem_50rem_at_70%_40%,rgba(227,38,43,.35),transparent_60%),radial-gradient(40rem_30rem_at_15%_80%,rgba(247,194,26,.16),transparent_60%),radial-gradient(90rem_60rem_at_50%_-10%,#2a120d,#0b0706_70%)]" />
      <div aria-hidden className="absolute -top-40 left-1/2 w-[140%] h-[160%] -translate-x-1/2 opacity-60 bg-[conic-gradient(from_170deg_at_50%_0%,transparent_0deg,rgba(255,190,110,.12)_8deg,transparent_16deg,rgba(227,38,43,.10)_24deg,transparent_32deg)]" />

      <div className="relative mx-auto max-w-7xl w-full px-4 sm:px-6 grid lg:grid-cols-[1.05fr_1fr] gap-2 lg:gap-4 items-center">
        <motion.div style={reduit ? undefined : { y: texteY, opacity: opac }} className="relative z-10 order-2 lg:order-1 text-center lg:text-left pb-32 lg:pb-0">
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="surtitre">De Lyon à Cannes</motion.p>
          <h1 className="titre mt-4 text-[clamp(2.9rem,8.5vw,6.6rem)]">
            {["Découvrez", "les vraies saveurs", "lyonnaises"].map((l, i) => (
              <span key={l} className="block overflow-hidden pb-1 pt-[0.18em] -mt-[0.18em]">
                <motion.span className={`block ${i === 2 ? "text-or" : ""}`} initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ delay: 0.3 + i * 0.12, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
                  {l}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }} className="mt-3 lg:mt-5 font-serif italic text-2xl sm:text-3xl text-creme">
            La pizza boisée, <span className="text-or">notre spécialité</span>
          </motion.p>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="mt-3 text-creme/65 max-w-xl mx-auto lg:mx-0">
            Banav&apos; Food Cannes : tacos lyonnais à composer, burgers, smash burgers et pizza boisée. Commandez en quelques clics, en livraison ou à emporter.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }} className="mt-6 lg:mt-8 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
            <Link href="/carte" className="btn-primaire text-lg min-h-14 px-8">Commander maintenant <IconFleche /></Link>
            <Link href="/composer-tacos" className="btn-second min-h-14 px-8">Composer mon tacos</Link>
          </motion.div>
        </motion.div>

        <motion.div style={reduit ? undefined : { y: pizzaY, scale: pizzaS }} className="relative order-1 lg:order-2 mx-auto w-[min(78vw,40svh)] lg:w-[min(92vw,620px)] aspect-square -mb-2 lg:mb-0 [perspective:1400px]">
          <motion.div style={reduit ? undefined : { rotateX: rx, rotateY: ry }} className="absolute inset-0 [transform-style:preserve-3d]">
            <div aria-hidden className="absolute inset-[6%] rounded-full bg-[radial-gradient(closest-side,rgba(247,140,40,.55),rgba(227,38,43,.2)_60%,transparent)] blur-2xl" />
            <div aria-hidden className="absolute left-[12%] right-[12%] -bottom-[4%] h-[14%] rounded-[50%] bg-black/80 blur-2xl [transform:translateZ(-40px)]" />
            <motion.div initial={{ opacity: 0, scale: 0.6, rotate: -60 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }} className="absolute inset-[8%] [transform:translateZ(30px)]">
              <div className="relative size-full rounded-full anim-tourne shadow-[0_40px_80px_rgba(0,0,0,.75),0_0_0_10px_rgba(0,0,0,.25),inset_0_-20px_50px_rgba(0,0,0,.4)]">
                <Image src="/images/pizza-boisee.webp" alt="La pizza boisée Banav' Food, garnie de poulet, poivrons et fromage fondant" fill priority sizes="(max-width:1024px) 85vw, 560px" className="object-contain rounded-full" />
              </div>
            </motion.div>
            <div aria-hidden className="vapeur absolute left-[30%] top-[2%] w-[40%] h-[30%] rounded-full bg-white/25 blur-3xl" />
            <div aria-hidden className="vapeur absolute left-[45%] top-[8%] w-[30%] h-[25%] rounded-full bg-white/20 blur-3xl [animation-delay:2.4s]" />
            {FLOTTANTS.map((f, i) => (
              <motion.div key={i} aria-hidden={!f.alt} initial={{ opacity: 0, scale: 0.3, y: 40 }} animate={{ opacity: 1, scale: 1, y: [0, -14, 0] }} transition={{ opacity: { delay: f.delai, duration: 0.6 }, scale: { delay: f.delai, type: "spring", stiffness: 120 }, y: { delay: f.delai + 0.6, duration: 4 + i, repeat: Infinity, ease: "easeInOut" } }} className={`absolute ${f.cls}`} style={{ transform: `translateZ(${f.prof}px)` }}>
                <Image src={f.src} alt={f.alt} width={220} height={160} className={`w-full h-auto drop-shadow-[0_24px_24px_rgba(0,0,0,.7)] ${f.flou ? "blur-[1.5px]" : ""}`} style={{ rotate: `${f.rot}deg` }} />
              </motion.div>
            ))}
            <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.5 }} className="absolute right-0 sm:-right-4 top-[58%] rounded-3xl border border-creme/15 bg-encre/70 backdrop-blur-xl px-5 py-3 shadow-2xl [transform:translateZ(110px)]">
              <p className="text-[11px] font-extrabold tracking-[.25em] uppercase text-or">Notre incontournable</p>
              <p className="font-serif italic text-2xl">Pizza boisée</p>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
