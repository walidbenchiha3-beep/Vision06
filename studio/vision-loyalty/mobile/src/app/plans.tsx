import { useEffect, useState } from "react";
import { Platform, Text, View } from "react-native";
import { router } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import type { PurchasesPackage } from "react-native-purchases";
import { Btn, Glass, Notice, Screen, Segmented } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { PLANS, type PlanCode } from "@/lib/plans";
import { useSession } from "@/lib/session";
import { buy, initPurchases, packages, purchasesAvailable, restore } from "@/lib/purchases";
import { messageErreur } from "@/lib/errors";
import { useTheme, font } from "@/lib/theme";

export default function Plans() {
  const { t } = useTheme();
  const { session, api, refresh } = useSession();
  const [sel, setSel] = useState<PlanCode>("pro");
  const [pkgs, setPkgs] = useState<Partial<Record<PlanCode, PurchasesPackage>>>({});
  const [msg, setMsg] = useState<{ text: string; tone: "error" | "success" | "info" } | null>(null);
  const [busy, setBusy] = useState(false);
  const demo = !!session?.demo;
  const current = session?.sub?.plan;

  useEffect(() => {
    if (demo || !session?.merchant) return;
    initPurchases(session.merchant.id).then((ok) => { if (ok) packages().then(setPkgs); }).catch(() => {});
  }, [demo, session?.merchant]);

  const waitForServer = async () => {
    // le webhook RevenueCat met à jour le serveur ; on attend la confirmation serveur, jamais l'app seule
    for (let i = 0; i < 10; i++) {
      const s = await refresh();
      if (s?.sub && ["active", "trialing"].includes(s.sub.status)) return true;
      await new Promise((r) => setTimeout(r, 1500));
    }
    return false;
  };

  const subscribe = async () => {
    setMsg(null);
    if (demo) {
      await api.setDemoPlan?.(sel); await refresh();
      setMsg({ text: `Offre ${PLANS.find((p) => p.code === sel)!.name} activée en démonstration (aucun paiement).`, tone: "success" });
      setTimeout(() => router.replace("/(tabs)"), 700);
      return;
    }
    const pkg = pkgs[sel];
    if (!pkg) return setMsg({ text: purchasesAvailable() ? "Offres indisponibles pour le moment. Réessayez." : "Les achats intégrés sont disponibles dans l'application iOS ou Android.", tone: "error" });
    setBusy(true);
    try {
      await buy(pkg);
      setMsg({ text: "Paiement validé par le store. Activation en cours…", tone: "info" });
      if (await waitForServer()) router.replace("/(tabs)");
      else setMsg({ text: "Achat enregistré. L'activation peut prendre quelques instants : utilisez « Restaurer mes achats » si besoin.", tone: "info" });
    } catch (e) {
      if ((e as { userCancelled?: boolean }).userCancelled) return;
      setMsg({ text: messageErreur(e), tone: "error" });
    } finally { setBusy(false); }
  };

  const doRestore = async () => {
    setBusy(true);
    try { await restore(); setMsg({ text: (await waitForServer()) ? "Abonnement restauré." : "Aucun abonnement actif trouvé pour ce compte store.", tone: "info" }); }
    catch (e) { setMsg({ text: messageErreur(e), tone: "error" }); } finally { setBusy(false); }
  };

  const plan = PLANS.find((p) => p.code === sel)!;
  const pkg = pkgs[sel];
  const intro = pkg?.product.introPrice;

  return (
    <Screen title="Choisissez votre offre" subtitle="Sans engagement, résiliable à tout moment depuis votre compte store." back={!!current}>
      {msg && <Notice text={msg.text} tone={msg.tone} />}
      <Segmented value={sel} onChange={setSel} options={PLANS.map((p) => ({ value: p.code, label: p.name }))} />
      <Animated.View key={sel} entering={FadeInDown.springify().damping(16)}>
        <Glass strong style={{ padding: 22 }}>
          {sel === "pro" && (
            <LinearGradient colors={[t.violetVif, t.violetProfond]} style={{ position: "absolute", top: 0, right: 0, paddingHorizontal: 12, paddingVertical: 6, borderBottomLeftRadius: 14 }}>
              <Text style={{ color: "#fff", fontWeight: "800", fontSize: 11, letterSpacing: 1 }}>LE PLUS CHOISI</Text>
            </LinearGradient>
          )}
          <Text style={[font.label, { color: t.violetVif }]}>{plan.name}</Text>
          <Text style={[font.display, { color: t.texte, fontSize: 44, marginTop: 6 }]}>{pkg?.product.priceString ?? plan.price}<Text style={{ fontSize: 16, color: t.texte2, fontWeight: "600" }}> / mois</Text></Text>
          <Text style={{ color: t.texte2, marginBottom: 16 }}>
            {intro ? `Essai : ${intro.priceString} pendant ${intro.periodNumberOfUnits} ${intro.periodUnit === "DAY" ? "jours" : intro.periodUnit.toLowerCase()} (nouveaux abonnés éligibles)` : "7 jours d'essai gratuit pour les nouveaux abonnés éligibles"}
          </Text>
          {plan.highlights.map((h) => (
            <View key={h} style={{ flexDirection: "row", gap: 10, alignItems: "center", paddingVertical: 6 }}>
              <Icon name="check" size={18} color={t.succes} />
              <Text style={{ color: t.texte, fontSize: 15 }}>{h}</Text>
            </View>
          ))}
          {sel === "elite" && <Text style={{ color: t.texte3, fontSize: 12, marginTop: 6 }}>* Sous réserve d'une politique d'utilisation raisonnable.</Text>}
        </Glass>
      </Animated.View>
      <Btn label={current === sel ? "Offre actuelle" : demo ? `Activer ${plan.name} (démo)` : `S'abonner à ${plan.name}`} onPress={subscribe} loading={busy} disabled={current === sel} style={{ marginTop: 18 }} />
      {!demo && <Btn label="Restaurer mes achats" variant="ghost" onPress={doRestore} style={{ marginTop: 10 }} />}
      <Text style={{ color: t.texte3, fontSize: 12, lineHeight: 18, marginTop: 18 }}>
        {Platform.OS === "ios" ? "Le paiement est débité sur votre compte Apple à la confirmation. L'abonnement se renouvelle automatiquement sauf résiliation au moins 24 h avant la fin de la période en cours, depuis les réglages de votre compte Apple." : Platform.OS === "android" ? "Le paiement est géré par Google Play. L'abonnement se renouvelle automatiquement sauf résiliation depuis Google Play > Abonnements." : "L'abonnement s'achète dans l'application iPhone ou Android (App Store ou Google Play). Renouvellement automatique sauf résiliation depuis votre compte store."}
      </Text>
      <View style={{ flexDirection: "row", gap: 18, marginTop: 10 }}>
        <Text style={{ color: t.violetVif, fontWeight: "600" }} onPress={() => router.push("/terms")}>Conditions d'utilisation</Text>
        <Text style={{ color: t.violetVif, fontWeight: "600" }} onPress={() => router.push("/privacy")}>Confidentialité</Text>
      </View>
    </Screen>
  );
}
