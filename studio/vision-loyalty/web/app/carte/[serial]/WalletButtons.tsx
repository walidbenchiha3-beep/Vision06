"use client";
import { useEffect, useState } from "react";

export function WalletButtons({ serial, apple, google }: { serial: string; apple: boolean; google: boolean }) {
  const [os, setOs] = useState<"ios" | "android" | "other">("other");
  useEffect(() => { const ua = navigator.userAgent; setOs(/iPhone|iPad|iPod|Macintosh/.test(ua) ? "ios" : /Android/.test(ua) ? "android" : "other"); }, []);
  if (!apple && !google) return <p className="notice" style={{ marginTop: 22 }}>L&apos;ajout à Apple Wallet et Google Wallet n&apos;est pas encore activé sur ce service. Votre carte fonctionne déjà avec le QR code ci-dessous.</p>;
  const a = apple && <a key="a" className="wallet-btn apple" href={`/api/wallet/apple/${serial}`}><span></span>Ajouter à Apple Wallet</a>;
  const g = google && <a key="g" className="wallet-btn google" href={`/api/wallet/google/${serial}`}><span>G</span>Ajouter à Google Wallet</a>;
  return <div className="wallet-row">{os === "android" ? [g, a] : [a, g]}</div>;
}
