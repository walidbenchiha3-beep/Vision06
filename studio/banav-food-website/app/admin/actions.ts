"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { adminConfigure, estAdmin, fermerSession, motDePasseValide, ouvrirSession, tentativeAutorisee } from "@/lib/auth";
import { configSchema } from "@/lib/schema";
import { saveConfig, saveImage } from "@/lib/store";
import type { SiteConfig } from "@/lib/types";

export async function connexion(_: string | null, form: FormData): Promise<string | null> {
  if (!adminConfigure()) return "Espace administrateur non configuré (variables ADMIN_PASSWORD et ADMIN_SESSION_SECRET).";
  if (!(await tentativeAutorisee())) return "Trop de tentatives. Réessayez dans 15 minutes.";
  const mdp = String(form.get("password") ?? "");
  if (!mdp || mdp.length > 200 || !motDePasseValide(mdp)) return "Mot de passe incorrect.";
  await ouvrirSession();
  redirect("/admin");
}

export async function deconnexion() {
  await fermerSession();
  redirect("/admin/login");
}

/** Toute action d'écriture revérifie la session côté serveur. */
export async function enregistrer(cfg: SiteConfig): Promise<{ ok: boolean; message: string }> {
  if (!(await estAdmin())) return { ok: false, message: "Session expirée : reconnectez-vous." };
  const r = configSchema.safeParse(cfg);
  if (!r.success) {
    const i = r.error.issues[0];
    return { ok: false, message: `Donnée invalide (${i.path.join(" › ")}) : ${i.message}` };
  }
  try {
    await saveConfig(r.data as SiteConfig);
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Erreur d'enregistrement" };
  }
  revalidatePath("/", "layout");
  return { ok: true, message: "Modifications enregistrées et publiées sur le site." };
}

export async function televerser(form: FormData): Promise<{ ok: boolean; url?: string; message?: string }> {
  if (!(await estAdmin())) return { ok: false, message: "Session expirée : reconnectez-vous." };
  const f = form.get("file");
  if (!(f instanceof File)) return { ok: false, message: "Aucun fichier" };
  try {
    return { ok: true, url: await saveImage(f) };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Échec du téléversement" };
  }
}
