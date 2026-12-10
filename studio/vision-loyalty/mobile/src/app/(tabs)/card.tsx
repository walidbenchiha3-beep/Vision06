import { useCallback, useState } from "react";
import { Pressable, Text, useWindowDimensions, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Btn, Field, Glass, Label, Notice, Screen, Segmented, tap } from "@/components/ui";
import { LoyaltyCard } from "@/components/LoyaltyCard";
import { Icon } from "@/components/Icon";
import { useSession } from "@/lib/session";
import type { Program, ProgramType } from "@/lib/types";
import { messageErreur } from "@/lib/errors";
import { useTheme } from "@/lib/theme";

const PALETTES = [
  ["#0B0814", "#FFFFFF", "#8B5CFF"], ["#120A06", "#FFF6E8", "#FFB020"], ["#04121A", "#E8FBFF", "#22D3EE"], ["#160509", "#FFF1F2", "#FF4D6D"],
  ["#06140C", "#ECFDF3", "#34D399"], ["#F7F4EE", "#1B1410", "#B4532A"], ["#111111", "#F5F5F5", "#D4AF37"], ["#0A0F2C", "#EEF2FF", "#6366F1"],
];
const HEX = /^#[0-9A-Fa-f]{6}$/;

export default function CardCreator() {
  const { t } = useTheme();
  const { width } = useWindowDimensions();
  const { api, can } = useSession();
  const [p, setP] = useState<Program | null>(null);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState<{ text: string; tone: "error" | "success" } | null>(null);
  const [busy, setBusy] = useState(false);

  useFocusEffect(useCallback(() => { if (!dirty) api.program().then(setP).catch((e) => setMsg({ text: messageErreur(e), tone: "error" })); }, [api, dirty]));
  if (!p) return <Screen title="Ma carte"><Text style={{ color: t.texte3 }}>Chargement…</Text></Screen>;

  const set = <K extends keyof Program>(k: K, v: Program[K]) => { setP({ ...p, [k]: v }); setDirty(true); setMsg(null); };
  const pick = async (kind: "logo" | "background") => {
    if (kind === "background" && !can("custom_advanced")) return router.push("/plans");
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: kind === "logo" ? [1, 1] : [16, 10], quality: 0.8 });
    if (r.canceled) return;
    try { const url = await api.uploadImage(kind, r.assets[0].uri); set(kind === "logo" ? "logo_path" : "background_path", url); }
    catch (e) { setMsg({ text: messageErreur(e), tone: "error" }); }
  };
  const save = async () => {
    if (!HEX.test(p.color_bg) || !HEX.test(p.color_fg) || !HEX.test(p.color_accent)) return setMsg({ text: "Couleurs : format #RRGGBB attendu.", tone: "error" });
    if (!p.business_name.trim() || !p.reward_label.trim()) return setMsg({ text: "Nom du commerce et récompense obligatoires.", tone: "error" });
    setBusy(true);
    try { setP(await api.saveProgram(p)); setDirty(false); setMsg({ text: "Carte enregistrée. Les cartes Wallet de vos clients seront mises à jour.", tone: "success" }); }
    catch (e) { setMsg({ text: messageErreur(e), tone: "error" }); } finally { setBusy(false); }
  };

  return (
    <Screen title="Ma carte" subtitle="Aperçu en temps réel · inclinez la carte du doigt">
      <View style={{ marginVertical: 8 }}><LoyaltyCard p={p} balance={Math.min(p.threshold - 3, 7)} name="Sarah M." width={Math.min(360, width - 56)} branding={!can("no_branding")} /></View>
      <View style={{ flexDirection: "row", gap: 10, marginTop: 18 }}>
        <Btn label="QR code" icon="qr" variant="soft" onPress={() => router.push("/qr")} style={{ flex: 1 }} />
        <Btn label="Aperçu Wallet" icon="wallet" variant="soft" onPress={() => router.push("/wallet-preview")} style={{ flex: 1 }} />
      </View>
      {msg && <View style={{ marginTop: 16 }}><Notice text={msg.text} tone={msg.tone} /></View>}

      <Label>Programme</Label>
      <Segmented<ProgramType> value={p.type} onChange={(v) => set("type", v)} options={[{ value: "points", label: "Points" }, { value: "stamps", label: "Tampons" }, { value: "amount", label: "Montant dépensé" }]} />
      <Field label={p.type === "amount" ? "Points nécessaires (1 € = 1 point par défaut)" : `Nombre de ${p.type === "stamps" ? "tampons" : "points"} nécessaires`} value={String(p.threshold)} keyboardType="number-pad"
        onChangeText={(v) => set("threshold", Math.max(1, Math.min(100000, parseInt(v.replace(/\D/g, "")) || 1)))} />
      {p.type === "amount" && <Field label="Points par euro dépensé" value={String(p.points_per_euro)} keyboardType="decimal-pad" onChangeText={(v) => set("points_per_euro", Math.max(0.01, parseFloat(v.replace(",", ".")) || 1))} />}
      <Field label="Récompense offerte" value={p.reward_label} onChangeText={(v) => set("reward_label", v)} maxLength={80} />
      <Field label="Règle d'attribution (affichée au client)" value={p.earn_rule} onChangeText={(v) => set("earn_rule", v)} maxLength={120} />
      <Field label="Conditions d'utilisation" value={p.terms} onChangeText={(v) => set("terms", v)} multiline maxLength={800} />

      <Label>Identité</Label>
      <Field label="Nom du commerce" value={p.business_name} onChangeText={(v) => set("business_name", v)} maxLength={80} />
      <View style={{ flexDirection: "row", gap: 10, marginBottom: 14 }}>
        <Btn label={p.logo_path ? "Changer le logo" : "Ajouter un logo"} icon="plus" variant="ghost" onPress={() => pick("logo")} style={{ flex: 1 }} />
        <Btn label="Image de fond" icon={can("custom_advanced") ? "plus" : "lock"} variant="ghost" onPress={() => pick("background")} style={{ flex: 1 }} />
      </View>
      <Text style={{ color: t.texte2, fontSize: 13, fontWeight: "600", marginBottom: 8 }}>Couleurs</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
        {PALETTES.map(([bg, fg, ac]) => {
          const on = p.color_bg === bg && p.color_accent === ac;
          return (
            <Pressable key={bg + ac} onPress={() => { tap(); setP({ ...p, color_bg: bg, color_fg: fg, color_accent: ac }); setDirty(true); }} accessibilityLabel={`Palette ${ac}`}
              style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: bg, borderWidth: on ? 3 : 1, borderColor: on ? t.violetVif : t.bord, alignItems: "center", justifyContent: "center" }}>
              <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: ac }} />
            </Pressable>
          );
        })}
      </View>
      {can("custom_advanced") ? (
        <View style={{ flexDirection: "row", gap: 8 }}>
          {(["color_bg", "color_fg", "color_accent"] as const).map((k) => (
            <View key={k} style={{ flex: 1 }}><Field label={k === "color_bg" ? "Fond" : k === "color_fg" ? "Texte" : "Accent"} value={p[k]} onChangeText={(v) => set(k, v.startsWith("#") ? v : `#${v}`)} autoCapitalize="characters" maxLength={7} error={HEX.test(p[k]) ? undefined : "#RRGGBB"} /></View>
          ))}
        </View>
      ) : <Text style={{ color: t.texte3, fontSize: 12, marginBottom: 12 }}><Icon name="lock" size={11} color={t.texte3} /> Couleurs libres et image de fond : offre Pro.</Text>}

      <Label>Coordonnées affichées au dos</Label>
      <Field label="Adresse" value={p.address} onChangeText={(v) => set("address", v)} />
      <Field label="Téléphone, e-mail ou site" value={p.contact} onChangeText={(v) => set("contact", v)} />
      <Field label="Horaires" value={p.hours} onChangeText={(v) => set("hours", v)} multiline />

      <Label>Sécurité</Label>
      <Glass style={{ padding: 16, marginBottom: 16 }}>
        <Field label="Points maximum par scan" value={String(p.max_earn_per_scan)} keyboardType="number-pad" onChangeText={(v) => set("max_earn_per_scan", Math.max(1, Math.min(1000, parseInt(v) || 1)))} />
        <Field label="Délai minimum entre deux crédits (secondes)" value={String(p.scan_cooldown_seconds)} keyboardType="number-pad" onChangeText={(v) => set("scan_cooldown_seconds", Math.max(0, Math.min(3600, parseInt(v) || 0)))} />
        <Text style={{ color: t.texte3, fontSize: 12 }}>Un nouveau crédit dans ce délai exige la confirmation d'un responsable.</Text>
      </Glass>
      <Btn label="Enregistrer la carte" onPress={save} loading={busy} disabled={!dirty} />
    </Screen>
  );
}
