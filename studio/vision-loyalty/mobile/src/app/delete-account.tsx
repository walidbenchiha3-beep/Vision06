import { useState } from "react";
import { Text } from "react-native";
import { router } from "expo-router";
import { Btn, Field, Glass, Notice, Screen } from "@/components/ui";
import { useSession } from "@/lib/session";
import { messageErreur } from "@/lib/errors";
import { useTheme } from "@/lib/theme";

export default function DeleteAccount() {
  const { t } = useTheme();
  const { api, session, refresh } = useSession();
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const owner = session?.role === "owner";
  const del = async () => {
    setBusy(true); setErr(null);
    try { await api.deleteAccount(); await refresh(); router.replace("/login"); }
    catch (e) { setErr(messageErreur(e)); setBusy(false); }
  };
  return (
    <Screen back title="Supprimer le compte">
      <Glass style={{ padding: 16, marginBottom: 14 }}>
        <Text style={{ color: t.texte, lineHeight: 21 }}>
          {owner
            ? "La suppression efface définitivement votre compte, votre commerce, vos cartes, vos clients et leur historique. Les cartes Wallet de vos clients seront désactivées."
            : "La suppression efface votre compte employé. Le commerce et ses données ne sont pas affectés."}
        </Text>
        <Text style={{ color: t.alerte, marginTop: 10, lineHeight: 20 }}>
          Important : un abonnement App Store ou Google Play ne s'arrête pas automatiquement. Résiliez-le d'abord depuis Abonnement → Gérer.
        </Text>
      </Glass>
      <Field label='Tapez « SUPPRIMER » pour confirmer' value={confirm} onChangeText={setConfirm} autoCapitalize="characters" />
      {err && <Notice text={err} tone="error" />}
      <Btn label="Supprimer définitivement" variant="danger" icon="trash" onPress={del} loading={busy} disabled={confirm.trim() !== "SUPPRIMER"} />
    </Screen>
  );
}
