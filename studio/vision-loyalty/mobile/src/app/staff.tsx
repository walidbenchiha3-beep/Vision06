import { useCallback, useState } from "react";
import { Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { Btn, Field, Glass, Label, Notice, Screen, Segmented } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { useSession } from "@/lib/session";
import { planOf } from "@/lib/plans";
import type { Role, StaffMember } from "@/lib/types";
import { messageErreur } from "@/lib/errors";
import { useTheme } from "@/lib/theme";

const ROLE: Record<Role, string> = { owner: "Propriétaire", manager: "Responsable", cashier: "Caissier" };

export default function Staff() {
  const { t } = useTheme();
  const { api, session } = useSession();
  const [list, setList] = useState<StaffMember[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"cashier" | "manager">("cashier");
  const [msg, setMsg] = useState<{ text: string; tone: "error" | "success" } | null>(null);
  const load = useCallback(() => { api.staff().then(setList).catch(() => {}); }, [api]);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  const max = planOf(session?.sub?.plan)?.maxEmployees;
  const isOwner = session?.role === "owner";
  const invite = async () => {
    try { const code = await api.invite(email.trim().toLowerCase(), role); setMsg({ text: `Invitation créée. Code à transmettre : ${code}`, tone: "success" }); setEmail(""); load(); }
    catch (e) { setMsg({ text: messageErreur(e), tone: "error" }); }
  };
  return (
    <Screen back title="Employés" subtitle={max === undefined ? "" : max === null ? "Comptes employés illimités." : max === 0 ? "Aucun compte employé dans l'offre Starter." : `Comptes employés inclus : ${max}.`}>
      {msg && <Notice text={msg.text} tone={msg.tone} />}
      {list.map((m) => (
        <Glass key={m.user_id} style={{ padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Icon name={m.role === "owner" ? "crown" : "team"} color={t.violetVif} />
          <View style={{ flex: 1 }}><Text style={{ color: t.texte, fontWeight: "700" }}>{m.label}</Text><Text style={{ color: t.texte3, fontSize: 12 }}>{ROLE[m.role]}</Text></View>
          {isOwner && m.role !== "owner" && <Text onPress={async () => { try { await api.removeStaff(m.user_id); load(); } catch (e) { setMsg({ text: messageErreur(e), tone: "error" }); } }} style={{ color: t.danger, fontWeight: "700" }}>Retirer</Text>}
        </Glass>
      ))}
      {isOwner ? (
        <>
          <Label>Inviter un employé</Label>
          <Field label="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
          <Segmented value={role} onChange={setRole} options={[{ value: "cashier", label: "Caissier" }, { value: "manager", label: "Responsable" }]} />
          <Text style={{ color: t.texte3, fontSize: 12, marginBottom: 12 }}>Caissier : scanner et créditer. Responsable : corrections avec justification, récompenses, campagnes.</Text>
          <Btn label="Envoyer l'invitation" icon="mail" onPress={invite} disabled={!/^\S+@\S+\.\S+$/.test(email.trim())} />
        </>
      ) : <Notice text="Seul le propriétaire peut gérer les employés." />}
    </Screen>
  );
}
