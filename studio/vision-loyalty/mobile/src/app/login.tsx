import { useState } from "react";
import { Text, View } from "react-native";
import { Link, router } from "expo-router";
import { Btn, Field, Glass, Notice, Screen } from "@/components/ui";
import { useSession } from "@/lib/session";
import { backendConfigured } from "@/lib/config";
import { messageErreur } from "@/lib/errors";
import { useTheme, font } from "@/lib/theme";

export default function Login() {
  const { t } = useTheme();
  const { toProd, refresh, enterDemo } = useSession();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const prod = backendConfigured();

  const go = async () => {
    setErr("");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr("Adresse e-mail invalide.");
    if (pw.length < 8) return setErr("Mot de passe : 8 caractères minimum.");
    setBusy(true);
    try {
      const api = toProd();
      await api.signIn(email.trim(), pw);
      await refresh(api);
      router.replace("/");
    } catch (e) { setErr(messageErreur(e)); } finally { setBusy(false); }
  };
  const demo = async () => { await enterDemo(); router.replace("/(tabs)"); };

  return (
    <Screen>
      <Text style={[font.display, { color: t.texte, fontSize: 38, marginTop: 30 }]}>Bon retour</Text>
      <Text style={{ color: t.texte2, fontSize: 16, marginTop: 6, marginBottom: 28 }}>Connectez-vous à votre espace commerçant.</Text>
      {!!err && <Notice text={err} tone="error" />}
      {prod ? (
        <>
          <Field label="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" textContentType="emailAddress" placeholder="vous@commerce.fr" />
          <Field label="Mot de passe" value={pw} onChangeText={setPw} secureTextEntry autoComplete="password" textContentType="password" placeholder="••••••••" />
          <Link href="/forgot" style={{ color: t.violetVif, fontWeight: "600", marginBottom: 20, alignSelf: "flex-end" }}>Mot de passe oublié ?</Link>
          <Btn label="Se connecter" onPress={go} loading={busy} />
          <View style={{ flexDirection: "row", justifyContent: "center", marginTop: 18 }}>
            <Text style={{ color: t.texte2 }}>Pas encore de compte ? </Text>
            <Link href="/register" style={{ color: t.violetVif, fontWeight: "700" }}>Créer un compte</Link>
          </View>
        </>
      ) : (
        <Notice text="Serveur non configuré sur cette version : seule la démonstration est disponible." />
      )}
      <Glass style={{ padding: 18, marginTop: 30 }}>
        <Text style={{ color: t.texte, fontWeight: "700", fontSize: 16 }}>Découvrir sans engagement</Text>
        <Text style={{ color: t.texte2, marginTop: 4, marginBottom: 14 }}>Testez tout le parcours avec Classic Burger 06, sans compte ni paiement.</Text>
        <Btn label="Essayer la démo" variant="soft" icon="sparkle" onPress={demo} />
      </Glass>
    </Screen>
  );
}
