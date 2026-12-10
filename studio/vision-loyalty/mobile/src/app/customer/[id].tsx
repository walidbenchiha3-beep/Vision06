import { useCallback, useState } from "react";
import { Switch, Text, View, useWindowDimensions } from "react-native";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import { Glass, Label, Notice, Screen } from "@/components/ui";
import { LoyaltyCard } from "@/components/LoyaltyCard";
import { useSession } from "@/lib/session";
import type { Customer, Program, Transaction } from "@/lib/types";
import { KIND_LABEL, timeAgo } from "@/lib/format";
import { messageErreur } from "@/lib/errors";
import { useTheme } from "@/lib/theme";

export default function CustomerDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTheme();
  const { width } = useWindowDimensions();
  const { api, can } = useSession();
  const [c, setC] = useState<Customer | null>(null);
  const [p, setP] = useState<Program | null>(null);
  const [tx, setTx] = useState<Transaction[]>([]);
  const [err, setErr] = useState("");
  useFocusEffect(useCallback(() => {
    (async () => {
      try {
        const [cu, pr] = await Promise.all([api.customer(id), api.program()]);
        setC(cu); setP(pr);
        if (cu.card) setTx(await api.transactions({ cardId: cu.card.id, limit: 200 }));
      } catch (e) { setErr(messageErreur(e)); }
    })();
  }, [api, id]));
  if (!c || !p) return <Screen back title="Client">{err ? <Notice text={err} tone="error" /> : <Text style={{ color: t.texte3 }}>Chargement…</Text>}</Screen>;
  const info: [string, string][] = [["Inscription", new Date(c.created_at).toLocaleDateString("fr-FR")], ["Dernière visite", c.last_visit_at ? timeAgo(c.last_visit_at) : "—"],
    ["Points cumulés", String(c.card?.lifetime_points ?? 0)], ["Récompenses utilisées", String(c.card?.rewards_redeemed ?? 0)], ["E-mail", c.email ?? "—"],
    ["Anniversaire", c.birthday ? new Date(c.birthday).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) : "—"], ["Marketing", c.marketing_consent ? "Accepté" : "Refusé"]];
  return (
    <Screen back title={`${c.first_name} ${c.last_name}`} subtitle={c.card ? `Carte n° ${c.card.serial.slice(0, 8)}…` : undefined}>
      {!!err && <Notice text={err} tone="error" />}
      <LoyaltyCard p={p} balance={c.card?.balance ?? 0} name={`${c.first_name} ${c.last_name[0]}.`} width={Math.min(360, width - 56)} branding={!can("no_branding")} />
      <Glass style={{ paddingHorizontal: 16, marginTop: 20 }}>
        {info.map(([k, v], i) => (
          <View key={k} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 12, borderBottomWidth: i < info.length - 1 ? 1 : 0, borderColor: t.bord }}>
            <Text style={{ color: t.texte2 }}>{k}</Text><Text style={{ color: t.texte, fontWeight: "600" }}>{v}</Text>
          </View>
        ))}
        {can("vip") && (
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 10, borderTopWidth: 1, borderColor: t.bord }}>
            <Text style={{ color: t.texte, fontWeight: "600" }}>Client VIP 👑</Text>
            <Switch value={c.vip} onValueChange={async (v) => { try { await api.setVip(c.id, v); setC({ ...c, vip: v }); } catch (e) { setErr(messageErreur(e)); } }} trackColor={{ true: t.violet }} />
          </View>
        )}
      </Glass>
      <Label>Historique des points</Label>
      {tx.length === 0 ? <Text style={{ color: t.texte3 }}>Aucune opération.</Text> : (
        <Glass style={{ paddingHorizontal: 16 }}>
          {tx.map((r, i) => (
            <View key={r.id} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 12, borderBottomWidth: i < tx.length - 1 ? 1 : 0, borderColor: t.bord }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: t.texte, fontWeight: "600" }}>{KIND_LABEL[r.kind]}</Text>
                <Text style={{ color: t.texte3, fontSize: 12 }}>{new Date(r.created_at).toLocaleString("fr-FR")}{r.reason ? ` · ${r.reason}` : ""}</Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text style={{ color: r.delta > 0 ? t.succes : t.texte, fontWeight: "800" }}>{r.delta > 0 ? "+" : ""}{r.delta}</Text>
                <Text style={{ color: t.texte3, fontSize: 11 }}>solde {r.balance_after}</Text>
              </View>
            </View>
          ))}
        </Glass>
      )}
    </Screen>
  );
}
