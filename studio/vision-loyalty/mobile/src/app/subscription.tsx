import { useState } from "react";
import { Linking, Platform, Text } from "react-native";
import { router } from "expo-router";
import { Btn, Field, Glass, Label, Notice, Screen } from "@/components/ui";
import { useSession } from "@/lib/session";
import { planOf } from "@/lib/plans";
import { manageUrl, restore } from "@/lib/purchases";
import { messageErreur } from "@/lib/errors";
import { useTheme, font } from "@/lib/theme";

const STATUS: Record<string, string> = { none: "Aucun abonnement", trialing: "Période d'essai", active: "Actif", grace: "Délai de grâce (paiement à régulariser)", past_due: "Paiement en échec", canceled: "Résilié", expired: "Expiré" };

export default function Subscription() {
  const { t } = useTheme();
  const { session, api, refresh } = useSession();
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<{ text: string; tone: "error" | "success" | "info" } | null>(null);
  const sub = session?.sub;
  const plan = planOf(sub?.plan);

  const manage = async () => {
    const url = (await manageUrl().catch(() => null)) ?? (Platform.OS === "ios" ? "https://apps.apple.com/account/subscriptions" : "https://play.google.com/store/account/subscriptions");
    Linking.openURL(url);
  };
  const promo = async () => {
    try { setMsg({ text: await api.redeemPromo(code), tone: "success" }); await refresh(); } catch (e) { setMsg({ text: messageErreur(e), tone: "error" }); }
  };

  return (
    <Screen back title="Abonnement">
      {msg && <Notice text={msg.text} tone={msg.tone} />}
      <Glass strong style={{ padding: 20 }}>
        <Text style={[font.label, { color: t.violetVif }]}>Offre actuelle</Text>
        <Text style={[font.display, { color: t.texte, fontSize: 34, marginTop: 4 }]}>{plan ? `${plan.name} · ${plan.price}` : "—"}</Text>
        <Text style={{ color: t.texte2, marginTop: 4 }}>{STATUS[sub?.status ?? "none"]}{sub?.current_period_end ? ` · jusqu'au ${new Date(sub.current_period_end).toLocaleDateString("fr-FR")}` : ""}</Text>
        {session?.demo && <Text style={{ color: t.alerte, marginTop: 8 }}>Démonstration : aucun paiement réel.</Text>}
      </Glass>
      <Btn label="Changer d'offre" onPress={() => router.push("/plans")} style={{ marginTop: 16 }} />
      {!session?.demo && (
        <>
          <Btn label="Gérer ou résilier dans le store" variant="ghost" onPress={manage} style={{ marginTop: 10 }} />
          <Btn label="Restaurer mes achats" variant="ghost" onPress={async () => { try { await restore(); await refresh(); setMsg({ text: "Achats restaurés.", tone: "success" }); } catch (e) { setMsg({ text: messageErreur(e), tone: "error" }); } }} style={{ marginTop: 10 }} />
          <Label>Code promotionnel</Label>
          <Field label="Code" value={code} onChangeText={(v) => setCode(v.toUpperCase())} autoCapitalize="characters" />
          <Btn label="Appliquer" variant="soft" onPress={promo} disabled={code.length < 3} />
        </>
      )}
    </Screen>
  );
}
