import { useCallback, useState } from "react";
import { Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { Btn, Field, Gate, Glass, Label, Notice, Screen, Segmented } from "@/components/ui";
import { useSession } from "@/lib/session";
import type { Promotion } from "@/lib/types";
import { messageErreur } from "@/lib/errors";
import { useTheme } from "@/lib/theme";

export default function Promotions() {
  const { t } = useTheme();
  const { api } = useSession();
  const [list, setList] = useState<Promotion[]>([]);
  const [title, setTitle] = useState("");
  const [mult, setMult] = useState<"1.5" | "2" | "3">("2");
  const [days, setDays] = useState("7");
  const [msg, setMsg] = useState<{ text: string; tone: "error" | "success" } | null>(null);
  const load = useCallback(() => { api.promotions().then(setList).catch(() => {}); }, [api]);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  const [now] = useState(Date.now);
  const create = async () => {
    try {
      await api.savePromotion({ title: title.trim(), multiplier: Number(mult), starts_at: new Date().toISOString(), ends_at: new Date(Date.now() + (parseInt(days) || 1) * 86400000).toISOString() });
      setTitle(""); setMsg({ text: "Promotion créée : le multiplicateur est appliqué par le serveur à chaque scan.", tone: "success" }); load();
    } catch (e) { setMsg({ text: messageErreur(e), tone: "error" }); }
  };
  return (
    <Screen back title="Promotions" subtitle="Points multipliés pendant une période limitée.">
      <Gate feature="promotions">
        {msg && <Notice text={msg.text} tone={msg.tone} />}
        {list.map((p) => {
          const live = p.active && Date.parse(p.starts_at) <= now && Date.parse(p.ends_at) >= now;
          return (
            <Glass key={p.id} style={{ padding: 16, marginBottom: 10 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Text style={{ color: t.texte, fontWeight: "700", flex: 1 }}>{p.title}</Text>
                <Text style={{ color: live ? t.succes : t.texte3, fontWeight: "700" }}>{live ? "En cours" : Date.parse(p.ends_at) < now ? "Terminée" : "Programmée"}</Text>
              </View>
              <Text style={{ color: t.texte2, marginTop: 4 }}>Points ×{p.multiplier} · jusqu'au {new Date(p.ends_at).toLocaleDateString("fr-FR")}</Text>
              {live && <Text onPress={async () => { await api.savePromotion({ ...p, active: false }); load(); }} style={{ color: t.danger, marginTop: 8, fontWeight: "600" }}>Arrêter</Text>}
            </Glass>
          );
        })}
        <Label>Nouvelle promotion</Label>
        <Field label="Titre" value={title} onChangeText={setTitle} placeholder="Ex. Double points le week-end" />
        <Segmented value={mult} onChange={setMult} options={[{ value: "1.5", label: "×1,5" }, { value: "2", label: "×2" }, { value: "3", label: "×3" }]} />
        <Field label="Durée (jours)" value={days} onChangeText={(v) => setDays(v.replace(/\D/g, ""))} keyboardType="number-pad" />
        <Btn label="Lancer la promotion" onPress={create} disabled={title.trim().length < 3} />
      </Gate>
    </Screen>
  );
}
