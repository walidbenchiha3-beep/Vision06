import type { Metadata } from "next";
import { Nav, Footer } from "@/components/Chrome";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = { title: "Contact", description: "Une question sur Vision Loyalty ? Écrivez-nous, nous répondons sous 24 heures ouvrées." };

export default function Contact() {
  return (<><Nav /><main className="wrap" style={{ maxWidth: 620, padding: "70px 0 90px" }}>
    <span className="eyebrow">Contact</span>
    <h1 style={{ fontSize: "clamp(34px,6vw,52px)", margin: "14px 0 10px" }}>Parlons de votre commerce.</h1>
    <p className="lead">Démonstration, question sur les offres, partenariat : réponse sous 24 heures ouvrées.</p>
    <ContactForm />
    <p className="muted" style={{ marginTop: 18 }}>Ou par e-mail : <a href="mailto:contact@visionloyalty.app">contact@visionloyalty.app</a></p>
  </main><Footer /></>);
}
