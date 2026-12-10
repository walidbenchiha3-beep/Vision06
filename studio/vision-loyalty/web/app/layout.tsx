import type { Metadata, Viewport } from "next";
import "./globals.css";

const url = process.env.PUBLIC_URL ?? "https://visionloyalty.app";

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: { default: "Vision Loyalty — La carte de fidélité dans Apple Wallet et Google Wallet", template: "%s · Vision Loyalty" },
  description: "Créez la carte de fidélité numérique de votre restaurant, snack, salon ou boulangerie. Vos clients l'ajoutent à Apple Wallet ou Google Wallet en 10 secondes, sans application. Essai gratuit 7 jours.",
  keywords: ["carte de fidélité", "carte de fidélité numérique", "Apple Wallet", "Google Wallet", "programme de fidélité restaurant", "fidélité commerce", "carte à tampons digitale"],
  applicationName: "Vision Loyalty",
  openGraph: { type: "website", locale: "fr_FR", siteName: "Vision Loyalty", images: [{ url: "/icon.png", width: 512, height: 512 }] },
  twitter: { card: "summary" },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#07060B", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <div className="aura" aria-hidden />
        <div className="grain" aria-hidden />
        {children}
      </body>
    </html>
  );
}
