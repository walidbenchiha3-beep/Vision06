import { Text, View } from "react-native";
import { router } from "expo-router";
import { Glass, Label, Row, Screen } from "@/components/ui";
import { useSession } from "@/lib/session";
import { planOf } from "@/lib/plans";
import { useTheme, font } from "@/lib/theme";

export default function More() {
  const { t } = useTheme();
  const { session, can, leave } = useSession();
  const plan = planOf(session?.sub?.plan);
  const go = (p: string) => () => router.push(p as never);
  return (
    <Screen title="Plus">
      <Glass onPress={go("/subscription")} strong style={{ padding: 18, marginBottom: 8 }}>
        <Text style={[font.label, { color: t.violetVif }]}>Votre offre</Text>
        <Text style={[font.titre, { color: t.texte, fontSize: 22, marginTop: 4 }]}>{plan ? `${plan.name} · ${plan.price}/mois` : "Aucune offre active"}</Text>
        <Text style={{ color: t.texte2, marginTop: 2 }}>Gérer l'abonnement</Text>
      </Glass>
      <Label>Fidélité</Label>
      <Row icon="gift" label="Récompenses" onPress={go("/rewards")} />
      <Row icon="history" label="Historique des points" onPress={go("/history")} />
      <Row icon="qr" label="QR code d'inscription" onPress={go("/qr")} />
      <Row icon="wallet" label="Aperçu Apple et Google Wallet" onPress={go("/wallet-preview")} />
      <Label>Marketing</Label>
      <Row icon="tag" label="Promotions" onPress={go("/promotions")} locked={!can("promotions")} />
      <Row icon="megaphone" label="Notifications et campagnes" onPress={go("/notifications")} locked={!can("wallet_notifications")} />
      <Row icon="sparkle" label="Assistant marketing IA" onPress={go("/assistant")} locked={!can("ai_assistant")} />
      <Row icon="chart" label="Statistiques" onPress={go("/stats")} />
      <Label>Commerce</Label>
      <Row icon="team" label="Employés" onPress={go("/staff")} />
      <Row icon="store" label="Établissements" onPress={go("/locations")} />
      <Row icon="settings" label="Paramètres" onPress={go("/settings")} />
      <Label>Aide</Label>
      <Row icon="help" label="Assistance" onPress={go("/support")} />
      <Row icon="shield" label="Politique de confidentialité" onPress={go("/privacy")} />
      <Row icon="doc" label="Conditions générales" onPress={go("/terms")} />
      <View style={{ height: 10 }} />
      <Row icon="logout" label={session?.demo ? "Quitter la démonstration" : "Se déconnecter"} onPress={async () => { await leave(); router.replace("/login"); }} />
      <Row icon="trash" label="Supprimer mon compte" danger onPress={go("/delete-account")} />
      <Text style={{ color: t.texte3, fontSize: 12, textAlign: "center", marginTop: 20 }}>Vision Loyalty 1.0.0</Text>
    </Screen>
  );
}
