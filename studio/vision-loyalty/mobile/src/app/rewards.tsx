import { useCallback, useState } from "react";
import { Switch, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { Btn, Field, Glass, Label, Notice, Screen } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { useSession } from "@/lib/session";
import type { Reward } from "@/lib/types";
import { messageErreur } from "@/lib/errors";
import { useTheme } from "@/lib/theme";

export default function Rewards() {
  const { t } = useTheme();
  const { api, can } = useSession();
  const [list, setList] = useState<Reward[]>([]);
  const [label, setLabel] = useState("");
  const [cost, setCost] = useState("10");
  const [vip, setVip] = useState(false);
  const [msg, setMsg] = useState<{ text: string; tone: "error" | "success" } | null>(null);
  const load = useCallback(() => { api.rewards().then(setList).catch(() => {}); }, [api]);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  const run = async (f: () => Promise<void>, ok: string) => { try { await f(); setMsg({ text: ok, tone: "success" }); load(); } catch (e) { setMsg({ text: messageErreur(e), tone: "error" }); } };
  return (
    <Screen back title="Récompenses" subtitle="Ce que vos clients peuvent obtenir avec leurs points.">
      {msg && <Notice text={msg.text} tone={msg.tone} />}
      {list.map((r) => (
        <Glass key={r.id} style={{ padding: 16, marginBottom: 10, flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Icon name={r.vip_only ? "crown" : "gift"} color={t.violetVif} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: t.texte, fontWeight: "700" }}>{r.label}</Text>
            <Text style={{ color: t.texte3, fontSize: 12 }}>{r.cost} points{r.vip_only ? " · réservé VIP" : ""}</Text>
          </View>
          <Switch value={r.active} onValueChange={(v) => run(() => api.saveReward({ ...r, active: v }), v ? "Récompense activée." : "Récompense désactivée.")} trackColor={{ true: t.violet }} />
          <Text onPress={() => run(() => api.deleteReward(r.id), "Récompense supprimée.")} style={{ color: t.danger, fontWeight: "700", marginLeft: 6 }} accessibilityRole="button">Suppr.</Text>
        </Glass>
      ))}
      <Label>Nouvelle récompense</Label>
      <Field label="Intitulé" value={label} onChangeText={setLabel} placeholder="Ex. 1 boisson offerte" maxLength={80} />
      <Field label="Coût en points" value={cost} onChangeText={(v) => setCost(v.replace(/\D/g, ""))} keyboardType="number-pad" />
      {can("vip") && <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}><Text style={{ color: t.texte }}>Réservée aux clients VIP</Text><Switch value={vip} onValueChange={setVip} trackColor={{ true: t.violet }} /></View>}
      <Btn label="Ajouter" onPress={() => run(async () => { await api.saveReward({ label: label.trim(), cost: parseInt(cost) || 0, vip_only: vip }); setLabel(""); }, "Récompense ajoutée.")} disabled={label.trim().length < 2 || !parseInt(cost)} />
    </Screen>
  );
}
