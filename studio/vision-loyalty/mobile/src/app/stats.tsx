import { useCallback, useState } from "react";
import { Platform, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import * as Sharing from "expo-sharing";
import { File, Paths } from "expo-file-system";
import { Btn, Gate, Glass, Label, Notice, Screen, Segmented, Stat } from "@/components/ui";
import { AreaChart } from "@/components/Chart";
import { useSession } from "@/lib/session";
import type { Stats } from "@/lib/types";
import { messageErreur } from "@/lib/errors";
import { useTheme } from "@/lib/theme";

const pct = (v: number | null) => (v == null ? "—" : `${v.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %`);

export default function StatsScreen() {
  const { t } = useTheme();
  const { api, can } = useSession();
  const [days, setDays] = useState<"7" | "30" | "90">("30");
  const [s, setS] = useState<Stats | null>(null);
  const [msg, setMsg] = useState<{ text: string; tone: "error" | "success" } | null>(null);
  useFocusEffect(useCallback(() => { api.stats(Number(days)).then(setS).catch((e) => setMsg({ text: messageErreur(e), tone: "error" })); }, [api, days]));

  const exportCsv = async () => {
    try {
      const csv = await api.exportCsv();
      if (Platform.OS === "web") {
        const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv" })); a.download = "clients.csv"; a.click();
      } else {
        const f = new File(Paths.cache, `clients-${Date.now()}.csv`); f.write("﻿" + csv);
        await Sharing.shareAsync(f.uri, { mimeType: "text/csv", dialogTitle: "Exporter les clients" });
      }
      setMsg({ text: "Export généré.", tone: "success" });
    } catch (e) { setMsg({ text: messageErreur(e), tone: "error" }); }
  };

  return (
    <Screen back title="Statistiques" subtitle="Calculées par le serveur à partir de vos transactions.">
      <Segmented value={days} onChange={setDays} options={[{ value: "7", label: "7 j" }, { value: "30", label: "30 j" }, { value: "90", label: "90 j" }]} />
      {msg && <Notice text={msg.text} tone={msg.tone} />}
      {s && s.empty && <Notice text="Pas encore de données : les statistiques apparaîtront après les premières inscriptions et les premiers scans." />}
      {s && (
        <>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            <Stat icon="users" label="Clients" value={String(s.customers)} />
            <Stat icon="plus" label="Nouveaux" value={String(s.new_customers)} delay={60} />
            <Stat icon="flash" label="Actifs (90 j)" value={String(s.active_customers)} delay={120} />
            <Stat icon="scan" label="Visites" value={String(s.visits)} delay={180} />
          </View>
          <Glass style={{ padding: 14, marginTop: 14 }}>
            <Text style={{ color: t.texte2, marginBottom: 8 }}>Visites par jour</Text>
            <AreaChart data={s.daily.map((d) => ({ label: d.day.slice(5), value: d.visits }))} />
          </Glass>
          <Label>Analyse avancée</Label>
          <Gate feature="stats_advanced">
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
              <Stat icon="history" label="Taux de retour" value={pct(s.retention_rate)} hint="clients revenus ≥ 2 fois" />
              <Stat icon="chart" label="Fréquence" value={s.visit_frequency == null ? "—" : `${s.visit_frequency.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} visites`} hint="par client actif" />
              <Stat icon="star" label="Points distribués" value={String(s.points_distributed)} />
              <Stat icon="gift" label="Récompenses" value={String(s.rewards_redeemed)} />
            </View>
            <Glass style={{ padding: 14, marginTop: 14 }}>
              <Text style={{ color: t.texte2, marginBottom: 8 }}>Nouveaux clients par jour</Text>
              <AreaChart data={s.daily.map((d) => ({ label: d.day.slice(5), value: d.new }))} />
            </Glass>
          </Gate>
          <Label>Export</Label>
          {can("csv_export") ? <Btn label="Exporter les clients (CSV)" icon="download" variant="soft" onPress={exportCsv} /> : <Gate feature="csv_export"><View /></Gate>}
        </>
      )}
    </Screen>
  );
}
