import { useCallback, useState } from "react";
import { Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { Empty, Glass, Screen, Segmented } from "@/components/ui";
import { useSession } from "@/lib/session";
import type { Transaction } from "@/lib/types";
import { KIND_LABEL } from "@/lib/format";
import { useTheme } from "@/lib/theme";

export default function History() {
  const { t } = useTheme();
  const { api } = useSession();
  const [tx, setTx] = useState<Transaction[] | null>(null);
  const [f, setF] = useState<"all" | "earn" | "redeem" | "adjust">("all");
  useFocusEffect(useCallback(() => { api.transactions({ limit: 300 }).then(setTx).catch(() => setTx([])); }, [api]));
  const list = (tx ?? []).filter((x) => f === "all" || x.kind === f);
  return (
    <Screen back title="Historique des points" subtitle="Toutes les opérations, horodatées et tracées.">
      <Segmented value={f} onChange={setF} options={[{ value: "all", label: "Tout" }, { value: "earn", label: "Ajouts" }, { value: "redeem", label: "Récompenses" }, { value: "adjust", label: "Retraits" }]} />
      {tx && list.length === 0 ? <Empty icon="history" title="Aucune opération" text="Les opérations apparaîtront après le premier scan." /> : (
        <Glass style={{ paddingHorizontal: 16 }}>
          {list.map((r, i) => (
            <View key={r.id} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 12, borderBottomWidth: i < list.length - 1 ? 1 : 0, borderColor: t.bord }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: t.texte, fontWeight: "600" }} numberOfLines={1}>{r.customer_name} · {KIND_LABEL[r.kind]}</Text>
                <Text style={{ color: t.texte3, fontSize: 12 }} numberOfLines={1}>{new Date(r.created_at).toLocaleString("fr-FR")}{r.reason ? ` · ${r.reason}` : ""}</Text>
              </View>
              <Text style={{ color: r.delta > 0 ? t.succes : t.texte, fontWeight: "800" }}>{r.delta > 0 ? "+" : ""}{r.delta}</Text>
            </View>
          ))}
        </Glass>
      )}
    </Screen>
  );
}
