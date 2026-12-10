import { useState } from "react";
import { Linking, Text } from "react-native";
import { Btn, Field, Notice, Screen } from "@/components/ui";
import { useSession } from "@/lib/session";
import { messageErreur } from "@/lib/errors";
import { useTheme } from "@/lib/theme";

export default function Support() {
  const { t } = useTheme();
  const { api, can } = useSession();
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; tone: "error" | "success" } | null>(null);
  const send = async () => {
    setBusy(true);
    try {
      await api.support(subject.trim(), body.trim());
      setMsg({ text: api.demo ? "Mode démonstration : la demande n'a pas été transmise." : "Demande envoyée. Réponse par e-mail.", tone: api.demo ? "error" : "success" });
      setSubject(""); setBody("");
    } catch (e) { setMsg({ text: messageErreur(e), tone: "error" }); } finally { setBusy(false); }
  };
  return (
    <Screen back title="Assistance" subtitle={can("priority_support") ? "Support prioritaire Elite : traitement en premier." : "Nous répondons par e-mail."}>
      {msg && <Notice text={msg.text} tone={msg.tone} />}
      <Field label="Sujet" value={subject} onChangeText={setSubject} maxLength={120} />
      <Field label="Message" value={body} onChangeText={setBody} multiline maxLength={4000} style={{ minHeight: 140 }} />
      <Btn label="Envoyer" icon="mail" onPress={send} loading={busy} disabled={subject.trim().length < 3 || body.trim().length < 10} />
      <Text onPress={() => Linking.openURL("mailto:support@visionloyalty.app")} style={{ color: t.violetVif, textAlign: "center", marginTop: 18 }}>support@visionloyalty.app</Text>
    </Screen>
  );
}
