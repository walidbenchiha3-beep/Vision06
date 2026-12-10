import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { Btn, Field, Notice, Screen, tap } from "@/components/ui";
import { useSession } from "@/lib/session";
import { messageErreur } from "@/lib/errors";
import { useTheme } from "@/lib/theme";

const CATS = [["restaurant", "Restaurant"], ["snack", "Snack"], ["barbier", "Barbier"], ["beaute", "Institut de beauté"], ["boulangerie", "Boulangerie"], ["cafe", "Café"], ["autre", "Autre commerce"]] as const;

export default function Setup() {
  const { t } = useTheme();
  const { api, refresh } = useSession();
  const [name, setName] = useState("");
  const [cat, setCat] = useState<string>("restaurant");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const go = async () => {
    if (name.trim().length < 2) return setErr("Indiquez le nom de votre commerce.");
    setBusy(true); setErr("");
    try { await api.createMerchant(name.trim(), cat); await refresh(); router.replace("/plans"); }
    catch (e) { setErr(messageErreur(e)); } finally { setBusy(false); }
  };
  return (
    <Screen title="Votre commerce" subtitle="Ces informations apparaîtront sur la carte de vos clients.">
      {!!err && <Notice text={err} tone="error" />}
      <Field label="Nom du commerce" value={name} onChangeText={setName} placeholder="Ex. Classic Burger 06" maxLength={80} />
      <Text style={{ color: t.texte2, fontSize: 13, fontWeight: "600", marginBottom: 8 }}>Type d'activité</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 26 }}>
        {CATS.map(([v, l]) => (
          <Pressable key={v} onPress={() => { tap(); setCat(v); }} accessibilityRole="radio" accessibilityState={{ selected: cat === v }}
            style={{ paddingHorizontal: 16, minHeight: 42, justifyContent: "center", borderRadius: 14, borderWidth: 1, borderColor: cat === v ? t.violet : t.bord, backgroundColor: cat === v ? "rgba(139,92,255,0.18)" : t.surface }}>
            <Text style={{ color: t.texte, fontWeight: "600" }}>{l}</Text>
          </Pressable>
        ))}
      </View>
      <Btn label="Continuer" onPress={go} loading={busy} />
    </Screen>
  );
}
