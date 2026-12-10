import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";
import { TERMS } from "@/lib/legal";
export const metadata: Metadata = { title: "Conditions générales d'utilisation" };
export default function Page() { return <LegalPage title="Conditions générales d'utilisation" sections={TERMS} />; }
