import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card3D } from "@/components/Interactive";
import { programByCode } from "@/lib/program";
import { EnrollForm } from "./EnrollForm";

type P = { params: Promise<{ code: string }>; searchParams: Promise<{ ref?: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { program } = await programByCode((await params).code);
  return { title: program ? `Carte de fidélité ${program.business_name}` : "Carte introuvable", robots: { index: false } };
}

export default async function Enroll({ params, searchParams }: P) {
  const { code } = await params;
  const { ref } = await searchParams;
  const { program, demo } = await programByCode(code);
  if (!program) notFound();
  return (
    <main className="wrap enroll">
      {demo && <p className="notice" style={{ marginBottom: 20 }}>Démonstration : aucune donnée n&apos;est enregistrée et aucune carte réelle n&apos;est créée.</p>}
      <Card3D look={{ name: program.business_name, bg: `linear-gradient(145deg, ${program.color_bg}, ${program.color_bg} 55%, color-mix(in srgb, ${program.color_bg} 78%, ${program.color_accent}))`, fg: program.color_fg, accent: program.color_accent,
        balance: 0, threshold: program.threshold, reward: program.reward_label, member: "Vous" }} width={440} />
      <h1 style={{ fontSize: "clamp(30px,6vw,44px)", marginTop: 34 }}>Rejoignez le programme de fidélité</h1>
      <p className="lead" style={{ marginTop: 10 }}>{program.earn_rule}. {program.reward_label} dès {program.threshold} points.</p>
      <EnrollForm code={code} referrer={ref ?? null} demo={demo} business={program.business_name} />
      <p className="muted" style={{ marginTop: 26 }}>Service Vision Loyalty. Vos données sont utilisées uniquement par {program.business_name} pour gérer votre fidélité. <a href="/confidentialite">Confidentialité</a></p>
    </main>
  );
}
