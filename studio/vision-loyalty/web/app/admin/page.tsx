import type { Metadata } from "next";
import { env } from "@/lib/env";
import { AdminApp } from "./AdminApp";

export const metadata: Metadata = { title: "Administration", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function Admin() {
  const url = env("SUPABASE_URL"), anon = env("SUPABASE_ANON_KEY");
  if (!url || !anon) return <main className="wrap" style={{ padding: "80px 0" }}><h1 style={{ fontSize: 36 }}>Administration</h1><p className="notice" style={{ marginTop: 20 }}>Backend non configuré : renseignez SUPABASE_URL et SUPABASE_ANON_KEY.</p></main>;
  return <AdminApp url={url} anon={anon} />;
}
