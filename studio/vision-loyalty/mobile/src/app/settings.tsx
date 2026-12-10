import { Alert, Platform, Text } from "react-native";
import { router } from "expo-router";
import { Btn, Glass, Label, Row, Screen, Segmented } from "@/components/ui";
import { useSession } from "@/lib/session";
import { useTheme, type Preference } from "@/lib/theme";

export default function Settings() {
  const { t, pref, setPref } = useTheme();
  const { api, session, leave } = useSession();
  const resetDemo = async () => {
    const go = async () => { await api.resetDemo?.(); router.replace("/(tabs)"); };
    if (Platform.OS === "web") { if (confirm("Réinitialiser les données de démonstration ?")) await go(); }
    else Alert.alert("Réinitialiser la démo ?", "Les données fictives seront régénérées.", [{ text: "Annuler", style: "cancel" }, { text: "Réinitialiser", style: "destructive", onPress: go }]);
  };
  return (
    <Screen back title="Paramètres">
      <Label>Apparence</Label>
      <Segmented<Preference> value={pref} onChange={setPref} options={[{ value: "system", label: "Système" }, { value: "dark", label: "Sombre" }, { value: "light", label: "Clair" }]} />
      <Label>Compte</Label>
      <Glass style={{ padding: 14, marginBottom: 10 }}>
        <Text style={{ color: t.texte, fontWeight: "700" }}>{session?.email}</Text>
        <Text style={{ color: t.texte3 }}>{session?.merchant?.name}</Text>
      </Glass>
      <Row icon="star" label="Abonnement" onPress={() => router.push("/subscription")} />
      <Row icon="shield" label="Confidentialité" onPress={() => router.push("/privacy")} />
      <Row icon="doc" label="Conditions générales" onPress={() => router.push("/terms")} />
      {api.demo && <Row icon="history" label="Réinitialiser la démo" onPress={resetDemo} />}
      <Row icon="trash" label="Supprimer mon compte" danger onPress={() => router.push("/delete-account")} />
      <Btn label="Se déconnecter" icon="logout" variant="ghost" style={{ marginTop: 18 }} onPress={async () => { await leave(); router.replace("/login"); }} />
      <Text style={{ color: t.texte3, textAlign: "center", marginTop: 18, fontSize: 12 }}>Vision Loyalty · version 1.0.0</Text>
    </Screen>
  );
}
