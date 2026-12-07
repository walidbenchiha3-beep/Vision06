import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { adminConfigure, estAdmin } from "@/lib/auth";

export default async function Login() {
  if (await estAdmin()) redirect("/admin");
  return (
    <div className="mx-auto max-w-md px-4 py-20">
      <h1 className="titre text-5xl">Espace <span className="text-or">gérant</span></h1>
      {adminConfigure() ? (
        <LoginForm />
      ) : (
        <div className="mt-8 carte-premium p-6 text-sm text-creme/75 space-y-2">
          <p className="font-bold text-creme">Espace administrateur non configuré.</p>
          <p>Définissez sur l&apos;hébergeur (ou dans <code>.env.local</code>) les variables <code>ADMIN_PASSWORD</code> et <code>ADMIN_SESSION_SECRET</code> (32 caractères minimum), puis redémarrez le site. Voir le fichier README.</p>
        </div>
      )}
    </div>
  );
}
