import { useState } from "react";
import { Text } from "react-native";
import { Btn, Field, Notice, Screen } from "@/components/ui";
import { useSession } from "@/lib/session";
import { backendConfigured } from "@/lib/config";
import { messageErreur } from "@/lib/errors";
import { useTheme } from "@/lib/theme";

export default function Forgot() {
  const { t } = useTheme();
  const { toProd } = useSession();
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<{ text: string; tone: "error" | "success" } | null>(null);
  const [busy, setBusy] = useState(false);
  const go = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email)) return setMsg({ text: "Adresse e-mail invalide.", tone: "error" });
    setBusy(true);
    try {
      await toProd().resetPassword(email.trim());
      // message identique que le compte existe ou non (pas d'énumération des comptes)
      setMsg({ text: "Si un compte existe pour cette adresse, un lien de réinitialisation vient d'être envoyé.", tone: "success" });
    } catch (e) { setMsg({ text: messageErreur(e), tone: "error" }); } finally { setBusy(false); }
  };
  return (
    <Screen back title="Mot de passe oublié" subtitle="Recevez un lien sécurisé par e-mail.">
      {msg && <Notice text={msg.text} tone={msg.tone} />}
      <Field label="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
      <Btn label="Envoyer le lien" onPress={go} loading={busy} disabled={!backendConfigured()} />
      <Text style={{ color: t.texte3, marginTop: 16, fontSize: 13 }}>Le lien expire après 1 heure.</Text>
    </Screen>
  );
}
