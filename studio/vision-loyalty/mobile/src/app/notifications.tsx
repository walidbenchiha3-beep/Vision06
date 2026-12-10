import { useCallback, useState } from "react";
import { Switch, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { Btn, Field, Gate, Glass, Label, Notice, Screen, Segmented } from "@/components/ui";
import { useSession } from "@/lib/session";
import type { Campaign, NotificationItem } from "@/lib/types";
import { messageErreur } from "@/lib/errors";
import { timeAgo } from "@/lib/format";
import { useTheme } from "@/lib/theme";

type Kind = "broadcast" | "birthday" | "winback" | "vip";

export default function Notifications() {
  const { t } = useTheme();
  const { api, can } = useSession();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [camps, setCamps] = useState<Campaign[]>([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [kind, setKind] = useState<Kind>("broadcast");
  const [auto, setAuto] = useState(false);
  const [msg, setMsg] = useState<{ text: string; tone: "error" | "success" } | null>(null);
  const load = useCallback(() => { api.notifications().then(setItems).catch(() => {}); api.campaigns().then(setCamps).catch(() => {}); }, [api]);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  const send = async () => {
    try {
      await api.saveCampaign({ name: name.trim(), message: message.trim(), kind, automated: auto });
      setMsg({ text: auto ? "Campagne automatique activée." : "Campagne envoyée sur les cartes Wallet des clients concernés.", tone: "success" }); setName(""); setMessage(""); load();
    } catch (e) { setMsg({ text: messageErreur(e), tone: "error" }); }
  };
  return (
    <Screen back title="Notifications" subtitle="Messages affichés sur les cartes Wallet de vos clients.">
      <Gate feature="wallet_notifications">
        {msg && <Notice text={msg.text} tone={msg.tone} />}
        <Label>Nouvelle campagne</Label>
        <Segmented<Kind> value={kind} onChange={setKind} options={[{ value: "broadcast", label: "Tous" }, { value: "birthday", label: "Anniv." }, { value: "winback", label: "Inactifs" }, { value: "vip", label: "VIP" }]} />
        <Field label="Nom interne" value={name} onChangeText={setName} placeholder="Ex. Relance de mars" />
        <Field label={`Message (${message.length}/300)`} value={message} onChangeText={setMessage} multiline maxLength={300} placeholder="Ex. -20 % sur votre menu ce week-end !" />
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <Text style={{ color: can("automations") ? t.texte : t.texte3 }}>Automatique (récurrente){can("automations") ? "" : " · Elite"}</Text>
          <Switch value={auto} onValueChange={setAuto} disabled={!can("automations")} trackColor={{ true: t.violet }} />
        </View>
        <Text style={{ color: t.texte3, fontSize: 12, marginBottom: 12 }}>Envoyé uniquement aux clients ayant accepté les communications. Apple et Google limitent la fréquence des notifications de pass.</Text>
        <Btn label={auto ? "Activer la campagne" : "Envoyer maintenant"} icon="megaphone" onPress={send} disabled={name.trim().length < 2 || message.trim().length < 3} />
        <Label>Historique</Label>
        {items.length === 0 && camps.length === 0 ? <Text style={{ color: t.texte3 }}>Aucune notification envoyée.</Text> : null}
        {camps.filter((c) => c.automated).map((c) => (
          <Glass key={c.id} style={{ padding: 14, marginBottom: 8 }}><Text style={{ color: t.texte, fontWeight: "700" }}>{c.name} · automatique</Text><Text style={{ color: t.texte2 }}>{c.message}</Text></Glass>
        ))}
        {items.map((n) => (
          <Glass key={n.id} style={{ padding: 14, marginBottom: 8 }}>
            <Text style={{ color: t.texte, fontWeight: "700" }}>{n.title}</Text>
            <Text style={{ color: t.texte2, marginTop: 2 }}>{n.body}</Text>
            <Text style={{ color: t.texte3, fontSize: 12, marginTop: 4 }}>{n.status === "sent" ? "Envoyée" : n.status === "failed" ? "Échec" : "En file"} · {timeAgo(n.created_at)}</Text>
          </Glass>
        ))}
      </Gate>
    </Screen>
  );
}
