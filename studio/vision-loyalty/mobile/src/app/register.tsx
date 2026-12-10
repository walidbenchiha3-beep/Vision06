import { useState } from "react";
import { Text, View } from "react-native";
import { Link, router } from "expo-router";
import { Btn, Field, Notice, Screen } from "@/components/ui";
import { useSession } from "@/lib/session";
import { backendConfigured } from "@/lib/config";
import { messageErreur } from "@/lib/errors";
import { useTheme, font } from "@/lib/theme";

export default function Register() {
  const { t } = useTheme();
  const { toProd, refresh } = useSession();
  const [f, setF] = useState({ name: "", email: "", pw: "", pw2: "" });
  const [accept, setAccept] = useState(false);
  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });

  const go = async () => {
    setErr("");
    if (f.name.trim().length < 2) return setErr("Indiquez votre nom.");
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setErr("Adresse e-mail invalide.");
    if (f.pw.length < 10 || !/[0-9]/.test(f.pw) || !/[A-Za-z]/.test(f.pw)) return setErr("Mot de passe : 10 caractères minimum, avec lettres et chiffres.");
    if (f.pw !== f.pw2) return setErr("Les mots de passe ne correspondent pas.");
    if (!accept) return setErr("Veuillez accepter les conditions générales et la politique de confidentialité.");
    setBusy(true);
    try {
      const api = toProd();
      const r = await api.signUp(f.email.trim(), f.pw, f.name.trim());
      if (r.needsConfirmation) setInfo("Un e-mail de confirmation vous a été envoyé. Cliquez sur le lien puis connectez-vous.");
      else { await refresh(api); router.replace("/setup"); }
    } catch (e) { setErr(messageErreur(e)); } finally { setBusy(false); }
  };

  return (
    <Screen back>
      <Text style={[font.display, { color: t.texte, fontSize: 34 }]}>Créer mon compte</Text>
      <Text style={{ color: t.texte2, fontSize: 16, marginTop: 6, marginBottom: 24 }}>7 jours d'essai gratuit pour les nouveaux abonnés éligibles.</Text>
      {!backendConfigured() && <Notice text="Serveur non configuré sur cette version : utilisez la démonstration depuis l'écran de connexion." />}
      {!!err && <Notice text={err} tone="error" />}
      {!!info && <Notice text={info} tone="success" />}
      <Field label="Nom et prénom" value={f.name} onChangeText={set("name")} autoComplete="name" textContentType="name" />
      <Field label="E-mail professionnel" value={f.email} onChangeText={set("email")} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
      <Field label="Mot de passe" value={f.pw} onChangeText={set("pw")} secureTextEntry textContentType="newPassword" autoComplete="new-password" />
      <Field label="Confirmer le mot de passe" value={f.pw2} onChangeText={set("pw2")} secureTextEntry textContentType="newPassword" />
      <View style={{ flexDirection: "row", gap: 10, alignItems: "flex-start", marginBottom: 20 }}>
        <Text onPress={() => setAccept(!accept)} accessibilityRole="checkbox" accessibilityState={{ checked: accept }}
          style={{ width: 24, height: 24, borderRadius: 7, borderWidth: 1.5, borderColor: accept ? t.violet : t.texte3, backgroundColor: accept ? t.violet : "transparent", color: "#fff", textAlign: "center", fontWeight: "900" }}>{accept ? "✓" : ""}</Text>
        <Text style={{ color: t.texte2, flex: 1, lineHeight: 20 }}>
          J'accepte les <Link href="/terms" style={{ color: t.violetVif, fontWeight: "600" }}>conditions générales</Link> et la <Link href="/privacy" style={{ color: t.violetVif, fontWeight: "600" }}>politique de confidentialité</Link>.
        </Text>
      </View>
      <Btn label="Créer mon compte" onPress={go} loading={busy} disabled={!backendConfigured()} />
    </Screen>
  );
}
