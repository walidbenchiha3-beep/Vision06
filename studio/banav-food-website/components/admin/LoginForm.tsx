"use client";

import { useActionState } from "react";
import { connexion } from "@/app/admin/actions";

export default function LoginForm() {
  const [erreur, action, enCours] = useActionState(connexion, null);
  return (
    <form action={action} className="mt-8 carte-premium p-6 space-y-4">
      <label className="block">
        <span className="text-sm font-bold">Mot de passe</span>
        <input name="password" type="password" required autoComplete="current-password" className="champ mt-1.5" />
      </label>
      {erreur && <p className="text-sm font-semibold text-rouge-vif" role="alert">{erreur}</p>}
      <button disabled={enCours} className="btn-primaire w-full min-h-12">{enCours ? "Connexion…" : "Se connecter"}</button>
    </form>
  );
}
