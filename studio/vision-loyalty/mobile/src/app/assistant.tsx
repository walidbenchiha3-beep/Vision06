import { useState } from "react";
import { Text } from "react-native";
import { Btn, Field, Gate, Glass, Notice, Screen } from "@/components/ui";
import { useSession } from "@/lib/session";
import { messageErreur } from "@/lib/errors";
import { useTheme } from "@/lib/theme";

const IDEES = ["Rédige une notification pour relancer les clients inactifs", "Propose une offre pour remplir les mardis", "Idée de récompense VIP originale"];

export default function Assistant() {
  const { t } = useTheme();
  const { api } = useSession();
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<{ answer: string; remaining: number } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const ask = async () => {
    setBusy(true); setErr(null);
    try { setRes(await api.askAssistant(q.trim())); } catch (e) { setErr(messageErreur(e)); } finally { setBusy(false); }
  };
  return (
    <Screen back title="Assistant marketing IA" subtitle="Idées de campagnes à partir de vos statistiques réelles.">
      <Gate feature="ai_assistant">
        {IDEES.map((i) => <Glass key={i} onPress={() => setQ(i)} style={{ padding: 12, marginBottom: 8 }}><Text style={{ color: t.texte2 }}>{i}</Text></Glass>)}
        <Field label="Votre demande" value={q} onChangeText={setQ} multiline maxLength={600} />
        <Btn label="Demander" icon="sparkle" onPress={ask} loading={busy} disabled={q.trim().length < 5} />
        {err && <Notice text={err} tone="error" />}
        {res && (
          <Glass style={{ padding: 16, marginTop: 14 }}>
            <Text style={{ color: t.texte, lineHeight: 21 }}>{res.answer}</Text>
            <Text style={{ color: t.texte3, fontSize: 12, marginTop: 10 }}>Requêtes restantes ce mois-ci : {res.remaining}</Text>
          </Glass>
        )}
      </Gate>
    </Screen>
  );
}
