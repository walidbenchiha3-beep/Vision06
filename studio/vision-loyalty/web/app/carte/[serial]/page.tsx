import type { Metadata } from "next";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { Card3D } from "@/components/Interactive";
import { integrations } from "@/lib/env";
import { loadPass } from "@/lib/passdata";
import { DEMO_PROGRAM } from "@/lib/program";
import { WalletButtons } from "./WalletButtons";

export const metadata: Metadata = { title: "Ma carte de fidélité", robots: { index: false } };
export const dynamic = "force-dynamic";

type P = { params: Promise<{ serial: string }>; searchParams: Promise<{ prenom?: string }> };

export default async function CardPage({ params, searchParams }: P) {
  const { serial } = await params;
  const cfg = integrations();
  let view: { name: string; bg: string; fg: string; accent: string; balance: number; threshold: number; reward: string; member: string; scan: string; demo: boolean };
  if (serial === "demo") {
    const prenom = ((await searchParams).prenom ?? "Vous").slice(0, 30);
    const p = DEMO_PROGRAM;
    view = { name: p.business_name, bg: p.color_bg, fg: p.color_fg, accent: p.color_accent, balance: 0, threshold: p.threshold, reward: p.reward_label, member: prenom, scan: "VL1-DEMO-WEB", demo: true };
  } else {
    if (!/^[a-f0-9]{24}$/.test(serial) || !cfg.supabase) notFound();
    const p = await loadPass({ serial });
    if (!p) notFound();
    view = { name: p.program.business_name, bg: p.program.color_bg, fg: p.program.color_fg, accent: p.program.color_accent, balance: p.card.balance, threshold: p.program.threshold,
      reward: p.program.reward_label, member: `${p.customer.first_name} ${p.customer.last_name.charAt(0)}.`, scan: p.card.scan_code, demo: false };
  }
  const qr = await QRCode.toString(view.scan, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#0B0814", light: "#FFFFFF" } });
  return (
    <main className="wrap enroll">
      {view.demo && <p className="notice" style={{ marginBottom: 20 }}>Démonstration : cette carte n&apos;existe pas réellement et ne peut pas être ajoutée au Wallet.</p>}
      <Card3D look={{ name: view.name, bg: `linear-gradient(145deg, ${view.bg}, ${view.bg} 55%, color-mix(in srgb, ${view.bg} 78%, ${view.accent}))`, fg: view.fg, accent: view.accent, balance: view.balance, threshold: view.threshold, reward: view.reward, member: view.member }} width={440} />
      <h1 style={{ fontSize: "clamp(28px,6vw,40px)", marginTop: 30 }}>Votre carte est prête{view.member !== "Vous" ? `, ${view.member.split(" ")[0]}` : ""} !</h1>
      <p className="lead" style={{ marginTop: 10 }}>Ajoutez-la à votre Wallet pour la présenter en caisse et suivre vos points.</p>
      <WalletButtons serial={serial} apple={cfg.apple && !view.demo} google={cfg.google && !view.demo} />
      <div className="glass qrbox">
        <div className="qr" dangerouslySetInnerHTML={{ __html: qr }} />
        <p className="muted" style={{ margin: 0 }}>Vous pouvez aussi présenter ce QR code en caisse. Gardez cette page en favori.</p>
      </div>
    </main>
  );
}
