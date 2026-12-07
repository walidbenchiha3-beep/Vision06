import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import CartDrawer from "@/components/CartDrawer";
import { CartProvider } from "@/components/CartProvider";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { SITE_DESC, SITE_NAME, SITE_URL, SNAP_URL } from "@/lib/site";
import { getConfig } from "@/lib/store";
import "./globals.css";

const anton = localFont({ src: "./fonts/Anton-400-normal.woff2", variable: "--font-anton", display: "swap" });
const inter = localFont({
  src: [
    { path: "./fonts/Inter-500-normal.woff2", weight: "500" },
    { path: "./fonts/Inter-600-normal.woff2", weight: "600" },
    { path: "./fonts/Inter-800-normal.woff2", weight: "800" },
  ],
  variable: "--font-inter",
  display: "swap",
});
const playfair = localFont({ src: "./fonts/PlayfairDisplay-700-italic.woff2", variable: "--font-playfair", style: "italic", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Banav' Food Cannes — Spécialités lyonnaises, tacos, smash burgers et pizza boisée", template: "%s | Banav' Food Cannes" },
  description: SITE_DESC,
  applicationName: SITE_NAME,
  keywords: ["Banav Food", "Banav Food Cannes", "Banav Food 06", "Pizza boisée Cannes", "Spécialités lyonnaises Cannes", "Tacos Cannes", "Smash burger Cannes", "livraison Cannes"],
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "fr_FR", siteName: SITE_NAME, url: SITE_URL, title: "Banav' Food Cannes", description: SITE_DESC, images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Banav' Food Cannes — la pizza boisée" }] },
  twitter: { card: "summary_large_image", title: "Banav' Food Cannes", description: SITE_DESC, images: ["/og.jpg"] },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const revalidate = 300;

export const viewport: Viewport = { themeColor: "#0b0706", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const config = await getConfig();
  const r = config.restaurant;
  // Données structurées Schema.org (référencement local) — uniquement les informations connues
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "@id": `${SITE_URL}/#restaurant`,
    name: r.name,
    alternateName: ["Banav Food", "Banav Food Cannes", "Banav Food 06", "Banav'Food"],
    url: SITE_URL,
    logo: `${SITE_URL}/images/logo-banav-food.webp`,
    image: `${SITE_URL}/og.jpg`,
    servesCuisine: ["Spécialités lyonnaises", "Tacos", "Burgers", "Smash burgers", "Pizza"],
    hasMenu: `${SITE_URL}/carte`,
    acceptsReservations: false,
    address: { "@type": "PostalAddress", addressLocality: r.city || "Cannes", addressRegion: "Alpes-Maritimes", addressCountry: "FR", ...(r.address ? { streetAddress: r.address } : {}), ...(r.postalCode ? { postalCode: r.postalCode } : {}) },
    ...(r.phone ? { telephone: r.phone } : {}),
    sameAs: [SNAP_URL(r.snapchat)],
  };
  return (
    <html lang="fr" className={`${anton.variable} ${inter.variable} ${playfair.variable}`}>
      <body className="min-h-dvh antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        <CartProvider config={config}>
          <Header />
          <main>{children}</main>
          <Footer config={config} />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
