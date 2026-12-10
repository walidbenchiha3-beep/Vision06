import { useCallback, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useFocusEffect } from "expo-router";
import * as Haptics from "expo-haptics";
import Animated, { FadeIn, FadeInUp, ZoomIn } from "react-native-reanimated";
import { Btn, Field, Glass, Notice, Screen, Segmented, tap } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { useSession } from "@/lib/session";
import type { Reward, ScannedCard } from "@/lib/types";
import { codeErreur, messageErreur } from "@/lib/errors";
import { idemKey } from "@/lib/format";
import { useTheme, font } from "@/lib/theme";

type Mode = "earn" | "redeem" | "adjust";

export default function Scan() {
  const { t } = useTheme();
  const { api, session } = useSession();
  const [perm, requestPerm] = useCameraPermissions();
  const [active, setActive] = useState(false);
  const [card, setCard] = useState<ScannedCard | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [mode, setMode] = useState<Mode>("earn");
  const [points, setPoints] = useState(1);
  const [reason, setReason] = useState("");
  const [rewardId, setRewardId] = useState<string | undefined>();
  const [manual, setManual] = useState("");
  const [msg, setMsg] = useState<{ text: string; tone: "error" | "success" | "info" } | null>(null);
  const [busy, setBusy] = useState(false);
  const [needForce, setNeedForce] = useState(false);
  const lock = useRef(false);        // évite le traitement multiple d'un même QR par la caméra
  const key = useRef<string>("");     // clé d'idempotence conservée en cas de nouvel essai réseau
  const canManage = session?.role === "owner" || session?.role === "manager";

  useFocusEffect(useCallback(() => { setActive(true); return () => setActive(false); }, []));

  const reset = () => { setCard(null); setMsg(null); setPoints(1); setReason(""); setRewardId(undefined); setMode("earn"); setNeedForce(false); lock.current = false; key.current = ""; };

  const onCode = async (data: string) => {
    if (lock.current) return;
    lock.current = true;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    try {
      const [c, r] = await Promise.all([api.lookup(data), api.rewards()]);
      setCard(c); setRewards(r.filter((x) => x.active)); setMsg(null); key.current = idemKey();
    } catch (e) {
      setMsg({ text: messageErreur(e), tone: "error" });
      setTimeout(() => (lock.current = false), 1500);
    }
  };

  const submit = async (force = false) => {
    if (!card) return;
    setBusy(true); setMsg(null);
    try {
      const pts = mode === "earn" ? points : mode === "adjust" ? -Math.abs(points) : null;
      const r = await api.operate(card.card_id, mode, pts, key.current, { reason: reason || undefined, rewardId, force });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setCard({ ...card, balance: r.balance });
      setMsg({ text: r.replayed ? "Opération déjà enregistrée (aucun double crédit)." : mode === "earn" ? `+${r.delta} point(s) · nouveau solde ${r.balance}${r.reward_available ? " · récompense disponible 🎁" : ""}` : mode === "redeem" ? `Récompense validée · solde ${r.balance}` : `Retrait enregistré · solde ${r.balance}`, tone: "success" });
      key.current = idemKey(); setNeedForce(false); setReason("");
    } catch (e) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      if (codeErreur(e) === "SCAN_TROP_RAPPROCHE") setNeedForce(true);
      else key.current = idemKey();
      setMsg({ text: messageErreur(e), tone: "error" });
    } finally { setBusy(false); }
  };

  if (card) {
    const pct = Math.min(1, card.balance / card.threshold);
    return (
      <Screen title="Carte client" right={<Pressable onPress={reset} hitSlop={10} accessibilityLabel="Nouveau scan"><Icon name="x" color={t.texte} /></Pressable>}>
        <Animated.View entering={ZoomIn.springify().damping(16)}>
          <Glass strong style={{ padding: 20 }}>
            <Text style={{ color: t.texte, fontSize: 22, fontWeight: "800" }}>{card.first_name} {card.last_name} {card.vip ? "👑" : ""}</Text>
            <Text style={[font.display, { color: t.texte, fontSize: 52, marginTop: 8 }]}>{card.balance}<Text style={{ fontSize: 18, color: t.texte2 }}> / {card.threshold}</Text></Text>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: t.bord, overflow: "hidden" }}><View style={{ width: `${pct * 100}%`, height: "100%", backgroundColor: t.violet }} /></View>
            <Text style={{ color: t.texte2, marginTop: 10 }}>Récompense : {card.reward_label} · {card.rewards_redeemed} déjà utilisée(s)</Text>
            {card.status !== "active" && <Notice text="Carte bloquée" tone="error" />}
          </Glass>
        </Animated.View>
        <View style={{ height: 16 }} />
        <Segmented value={mode} onChange={(m) => { setMode(m); setMsg(null); setNeedForce(false); key.current = idemKey(); }}
          options={[{ value: "earn", label: "Ajouter" }, { value: "redeem", label: "Récompense" }, ...(canManage ? [{ value: "adjust" as Mode, label: "Retirer" }] : [])]} />
        {msg && <Notice text={msg.text} tone={msg.tone} />}
        {mode !== "redeem" ? (
          <Glass style={{ padding: 18, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Pressable onPress={() => { tap(); setPoints(Math.max(1, points - 1)); }} style={[st.step, { borderColor: t.bord }]} accessibilityLabel="Moins"><Icon name="minus" color={t.texte} /></Pressable>
            <Animated.Text key={points} entering={FadeIn} style={[font.display, { color: t.texte, fontSize: 48 }]}>{mode === "adjust" ? "−" : "+"}{points}</Animated.Text>
            <Pressable onPress={() => { tap(); setPoints(Math.min(mode === "earn" ? 20 : 1000, points + 1)); }} style={[st.step, { borderColor: t.bord }]} accessibilityLabel="Plus"><Icon name="plus" color={t.texte} /></Pressable>
          </Glass>
        ) : (
          <View style={{ gap: 8 }}>
            {(rewards.length ? rewards : [{ id: "", label: card.reward_label, cost: card.threshold, vip_only: false, active: true }]).map((r) => (
              <Glass key={r.id || "default"} onPress={() => setRewardId(r.id || undefined)} style={{ padding: 16, flexDirection: "row", alignItems: "center", gap: 12, borderColor: (rewardId ?? "") === r.id ? t.violet : t.bord }}>
                <Icon name="gift" color={t.violetVif} />
                <Text style={{ color: t.texte, fontWeight: "600", flex: 1 }}>{r.label}{r.vip_only ? " · VIP" : ""}</Text>
                <Text style={{ color: card.balance >= r.cost ? t.succes : t.texte3, fontWeight: "700" }}>{r.cost} pts</Text>
              </Glass>
            ))}
          </View>
        )}
        {mode === "adjust" && <View style={{ marginTop: 14 }}><Field label="Justification (obligatoire)" value={reason} onChangeText={setReason} placeholder="Ex. erreur de saisie" /></View>}
        <Btn label={mode === "earn" ? `Ajouter ${points} point${points > 1 ? "s" : ""}` : mode === "redeem" ? "Valider la récompense" : "Retirer les points"} onPress={() => submit(false)} loading={busy} style={{ marginTop: 16 }} />
        {needForce && canManage && <Btn label="Confirmer quand même (responsable)" variant="danger" onPress={() => submit(true)} style={{ marginTop: 10 }} />}
        <Btn label="Scanner une autre carte" variant="ghost" onPress={reset} style={{ marginTop: 10 }} />
      </Screen>
    );
  }

  const cameraOk = Platform.OS !== "web" && perm?.granted;
  return (
    <Screen title="Scanner" subtitle="Présentez le QR code de la carte Wallet du client.">
      {msg && <Notice text={msg.text} tone={msg.tone} />}
      <Animated.View entering={FadeInUp} style={[st.frame, { borderColor: t.bord }]}>
        {cameraOk && active ? (
          <CameraView style={StyleSheet.absoluteFill} facing="back" barcodeScannerSettings={{ barcodeTypes: ["qr"] }} onBarcodeScanned={(r) => onCode(r.data)} />
        ) : (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24 }}>
            <Icon name="scan" size={46} color={t.violetVif} />
            <Text style={{ color: t.texte2, textAlign: "center", marginTop: 12 }}>
              {Platform.OS === "web" ? "Le scan caméra est disponible dans l'application iOS et Android." : perm?.canAskAgain === false ? "Accès à la caméra refusé. Autorisez-le dans les réglages du téléphone." : "Autorisez la caméra pour scanner les cartes."}
            </Text>
            {Platform.OS !== "web" && perm?.canAskAgain !== false && <Btn label="Autoriser la caméra" onPress={requestPerm} style={{ marginTop: 16 }} />}
          </View>
        )}
        <View pointerEvents="none" style={[st.corner, { top: 18, left: 18, borderTopWidth: 4, borderLeftWidth: 4, borderColor: t.violetVif }]} />
        <View pointerEvents="none" style={[st.corner, { top: 18, right: 18, borderTopWidth: 4, borderRightWidth: 4, borderColor: t.violetVif }]} />
        <View pointerEvents="none" style={[st.corner, { bottom: 18, left: 18, borderBottomWidth: 4, borderLeftWidth: 4, borderColor: t.violetVif }]} />
        <View pointerEvents="none" style={[st.corner, { bottom: 18, right: 18, borderBottomWidth: 4, borderRightWidth: 4, borderColor: t.violetVif }]} />
      </Animated.View>
      <Text style={{ color: t.texte3, fontSize: 13, marginTop: 18, marginBottom: 8 }}>Code illisible ? Saisissez le code imprimé sous le QR :</Text>
      <Field label="Code de la carte" value={manual} onChangeText={setManual} autoCapitalize="characters" placeholder="VL1-…" />
      <Btn label="Rechercher la carte" variant="soft" onPress={() => { lock.current = false; onCode(manual); }} disabled={manual.trim().length < 6} />
      {session?.demo && (
        <Glass style={{ padding: 16, marginTop: 18 }}>
          <Text style={{ color: t.texte, fontWeight: "700" }}>Démo : cartes de test</Text>
          <Text style={{ color: t.texte2, marginTop: 4, marginBottom: 10 }}>Simulez le scan d'une carte de démonstration.</Text>
          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
            {["VL1-DEMO-1000", "VL1-DEMO-1001", "VL1-DEMO-1002"].map((c) => <Btn key={c} label={c.slice(-4)} variant="ghost" onPress={() => { lock.current = false; onCode(c); }} />)}
          </View>
        </Glass>
      )}
    </Screen>
  );
}

const st = StyleSheet.create({
  frame: { aspectRatio: 1, borderRadius: 30, borderWidth: 1, overflow: "hidden", backgroundColor: "rgba(0,0,0,0.35)" },
  corner: { position: "absolute", width: 42, height: 42, borderRadius: 6 },
  step: { width: 56, height: 56, borderRadius: 18, borderWidth: 1, alignItems: "center", justifyContent: "center" },
});
