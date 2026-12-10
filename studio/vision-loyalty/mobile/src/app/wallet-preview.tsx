import { useCallback, useState } from "react";
import { Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import QRCode from "react-native-qrcode-svg";
import { Glass, Label, Screen, Segmented } from "@/components/ui";
import { useSession } from "@/lib/session";
import type { Program } from "@/lib/types";
import { useTheme } from "@/lib/theme";

/** Aperçu fidèle de la mise en page des passes (champs identiques à ceux générés côté serveur). */
export default function WalletPreview() {
  const { t } = useTheme();
  const { api, can } = useSession();
  const [p, setP] = useState<Program | null>(null);
  const [os, setOs] = useState<"apple" | "google">("apple");
  useFocusEffect(useCallback(() => { api.program().then(setP).catch(() => {}); }, [api]));
  if (!p) return <Screen back title="Aperçu Wallet"><Text style={{ color: t.texte3 }}>Chargement…</Text></Screen>;
  const unit = p.type === "stamps" ? "TAMPONS" : "POINTS";
  return (
    <Screen back title="Aperçu Wallet" subtitle="Rendu de la carte telle que vos clients la verront.">
      <Segmented value={os} onChange={setOs} options={[{ value: "apple", label: "Apple Wallet" }, { value: "google", label: "Google Wallet" }]} />
      {os === "apple" ? (
        <View style={{ backgroundColor: p.color_bg, borderRadius: 18, padding: 18, alignSelf: "center", width: "100%", maxWidth: 360 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ color: p.color_fg, fontWeight: "700", fontSize: 16 }}>{p.business_name}</Text>
            <View style={{ alignItems: "flex-end" }}><Text style={{ color: p.color_accent, fontSize: 10, fontWeight: "700" }}>{unit}</Text><Text style={{ color: p.color_fg, fontSize: 20 }}>7</Text></View>
          </View>
          <View style={{ height: 110, borderRadius: 8, marginVertical: 14, backgroundColor: p.color_accent + "33", justifyContent: "center", paddingHorizontal: 16 }}>
            <Text style={{ color: p.color_fg, fontSize: 34, fontWeight: "300" }}>7 / {p.threshold}</Text>
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <View><Text style={{ color: p.color_accent, fontSize: 10, fontWeight: "700" }}>RÉCOMPENSE</Text><Text style={{ color: p.color_fg }}>{p.reward_label}</Text></View>
            <View style={{ alignItems: "flex-end" }}><Text style={{ color: p.color_accent, fontSize: 10, fontWeight: "700" }}>MEMBRE</Text><Text style={{ color: p.color_fg }}>Sarah M.</Text></View>
          </View>
          <View style={{ alignSelf: "center", backgroundColor: "#fff", padding: 10, borderRadius: 8, marginTop: 18 }}><QRCode value="VL1-APERCU" size={120} /></View>
          <Text style={{ color: p.color_fg, opacity: 0.6, textAlign: "center", fontSize: 11, marginTop: 6 }}>VL1-…</Text>
        </View>
      ) : (
        <View style={{ backgroundColor: p.color_bg, borderRadius: 26, overflow: "hidden", alignSelf: "center", width: "100%", maxWidth: 360 }}>
          <View style={{ padding: 18, flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: p.color_accent }} />
            <Text style={{ color: p.color_fg, fontWeight: "500", fontSize: 15 }}>{p.business_name}</Text>
          </View>
          <View style={{ paddingHorizontal: 18 }}>
            <Text style={{ color: p.color_fg, fontSize: 24, fontWeight: "500" }}>Carte de fidélité</Text>
            <View style={{ flexDirection: "row", gap: 30, marginVertical: 16 }}>
              <View><Text style={{ color: p.color_fg, opacity: 0.7, fontSize: 12 }}>{unit.toLowerCase()}</Text><Text style={{ color: p.color_fg, fontSize: 18 }}>7</Text></View>
              <View><Text style={{ color: p.color_fg, opacity: 0.7, fontSize: 12 }}>récompense</Text><Text style={{ color: p.color_fg, fontSize: 18 }}>{p.threshold} {unit.toLowerCase()}</Text></View>
            </View>
          </View>
          <View style={{ alignSelf: "center", backgroundColor: "#fff", padding: 12, borderRadius: 14, marginBottom: 18 }}><QRCode value="VL1-APERCU" size={130} /></View>
          <View style={{ height: 80, backgroundColor: p.color_accent + "44" }} />
        </View>
      )}
      <Label>Comportement</Label>
      <Glass style={{ padding: 16 }}>
        {["Le solde du pass est mis à jour automatiquement après chaque scan.", "Le QR contient un code unique non devinable, inutilisable dans un autre commerce.",
          can("wallet_notifications") ? "Vos campagnes s'affichent en notification sur l'écran verrouillé (selon les règles Apple et Google)." : "Notifications promotionnelles Wallet : offre Pro."].map((x) => (
          <Text key={x} style={{ color: t.texte2, marginBottom: 8, lineHeight: 20 }}>• {x}</Text>
        ))}
      </Glass>
    </Screen>
  );
}
