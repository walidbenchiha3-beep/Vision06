import { redirect } from "next/navigation";
import AdminEditor from "@/components/admin/AdminEditor";
import { estAdmin } from "@/lib/auth";
import { getConfig, supabaseActif } from "@/lib/store";

export default async function Admin() {
  if (!(await estAdmin())) redirect("/admin/login");
  const cfg = await getConfig();
  return <AdminEditor initial={cfg} stockage={supabaseActif ? "Supabase" : "fichier local (développement)"} />;
}
