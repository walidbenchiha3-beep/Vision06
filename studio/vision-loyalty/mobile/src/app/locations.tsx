import { useCallback, useState } from "react";
import { Text } from "react-native";
import { useFocusEffect } from "expo-router";
import { Btn, Field, Glass, Label, Notice, Screen } from "@/components/ui";
import { useSession } from "@/lib/session";
import type { Location } from "@/lib/types";
import { messageErreur } from "@/lib/errors";
import { useTheme } from "@/lib/theme";

export default function Locations() {
  const { t } = useTheme();
  const { api } = useSession();
  const [list, setList] = useState<Location[]>([]);
  const [edit, setEdit] = useState<Partial<Location>>({});
  const [msg, setMsg] = useState<{ text: string; tone: "error" | "success" } | null>(null);
  const load = useCallback(() => { api.locations().then(setList).catch(() => {}); }, [api]);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  const save = async () => {
    try { await api.saveLocation(edit); setEdit({}); setMsg({ text: "Établissement enregistré.", tone: "success" }); load(); }
    catch (e) { setMsg({ text: messageErreur(e), tone: "error" }); }
  };
  return (
    <Screen back title="Établissements" subtitle="Starter et Pro : 1 établissement · Elite : jusqu'à 3.">
      {msg && <Notice text={msg.text} tone={msg.tone} />}
      {list.map((l) => (
        <Glass key={l.id} onPress={() => setEdit(l)} style={{ padding: 14, marginBottom: 8 }}>
          <Text style={{ color: t.texte, fontWeight: "700" }}>{l.name}</Text>
          <Text style={{ color: t.texte2 }}>{l.address || "Adresse non renseignée"}</Text>
          {!!l.hours && <Text style={{ color: t.texte3, fontSize: 12 }}>{l.hours}</Text>}
        </Glass>
      ))}
      <Label>{edit.id ? "Modifier" : "Ajouter un établissement"}</Label>
      <Field label="Nom" value={edit.name ?? ""} onChangeText={(v) => setEdit({ ...edit, name: v })} />
      <Field label="Adresse" value={edit.address ?? ""} onChangeText={(v) => setEdit({ ...edit, address: v })} />
      <Field label="Téléphone" value={edit.phone ?? ""} onChangeText={(v) => setEdit({ ...edit, phone: v })} keyboardType="phone-pad" />
      <Field label="Horaires" value={edit.hours ?? ""} onChangeText={(v) => setEdit({ ...edit, hours: v })} />
      <Btn label="Enregistrer" onPress={save} disabled={(edit.name ?? "").trim().length < 2} />
      {edit.id && <Btn label="Annuler" variant="ghost" onPress={() => setEdit({})} style={{ marginTop: 8 }} />}
    </Screen>
  );
}
