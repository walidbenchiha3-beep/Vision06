import { useCallback, useState } from "react";
import { Text, useWindowDimensions, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Btn, Empty, Glass, Label, Screen, Segmented, Stat } from "@/components/ui";
import { AreaChart } from "@/components/Chart";
import { Icon } from "@/components/Icon";
import { useSession } from "@/lib/session";
import type { Stats, Transaction } from "@/lib/types";
import { useTheme, font } from "@/lib/theme";
import { KIND_LABEL, timeAgo } from "@/lib/format";

export default function Dashboard() {
  const { t } = useTheme();
  const { width } = useWindowDimensions();
  const { api, session } = useSession();
  const [days, setDays] = useState<"7" | "30" | "90">("30");
  const [stats, setStats] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try { const [s, r] = await Promise.all([api.stats(Number(days)), api.transactions({ limit: 6 })]); setStats(s); setRecent(r); }
    catch { /* affiché vide */ } finally { setLoading(false); }
  }, [api, days]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const pct = (v: number | null) => (v === null ? "—" : `${v.toLocaleString("fr-FR")} %`);
  const chartW = Math.min(width, 820) - 40 - 36;

  return (
    <Screen title={`Bonjour 👋`} subtitle={session?.merchant?.name}
      right={<Glass onPress={() => router.push("/notifications")} style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 15 }}><Icon name="bell" size={20} color={t.texte} /></Glass>}>
      <Segmented value={days} onChange={setDays} options={[{ value: "7", label: "7 jours" }, { value: "30", label: "30 jours" }, { value: "90", label: "90 jours" }]} />
      {stats?.empty ? (
        <Empty icon="sparkle" title="Votre activité apparaîtra ici" text="Aucune transaction pour l'instant. Partagez votre QR code et scannez la première carte : les statistiques sont calculées uniquement sur vos données réelles."
          action={<Btn label="Afficher mon QR code" onPress={() => router.push("/qr")} />} />
      ) : (
        <>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
            <Stat icon="users" label="Clients" value={String(stats?.customers ?? "…")} hint={`+${stats?.new_customers ?? 0} nouveaux`} />
            <Stat icon="flash" label="Clients actifs" value={String(stats?.active_customers ?? "…")} hint="Activité sur 90 jours" delay={60} />
            <Stat icon="star" label="Points distribués" value={(stats?.points_distributed ?? 0).toLocaleString("fr-FR")} delay={120} />
            <Stat icon="gift" label="Récompenses utilisées" value={String(stats?.rewards_redeemed ?? "…")} delay={180} />
            <Stat icon="history" label="Taux de fidélisation" value={pct(stats?.retention_rate ?? null)} hint="Clients revenus au moins 2 fois" delay={240} />
            <Stat icon="chart" label="Fréquence des visites" value={stats?.visit_frequency ? `${stats.visit_frequency.toLocaleString("fr-FR")}×` : "—"} hint="Visites par client actif" delay={300} />
          </View>
          {!!stats && stats.daily.length > 1 && (
            <Animated.View entering={FadeInDown.delay(200)}>
              <Glass style={{ padding: 18, marginTop: 14 }}>
                <Text style={[font.titre, { color: t.texte, fontSize: 17, marginBottom: 8 }]}>Visites</Text>
                <AreaChart width={chartW} data={stats.daily.map((d) => ({ label: new Date(d.day).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }), value: d.visits }))} />
              </Glass>
            </Animated.View>
          )}
        </>
      )}
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 22 }}>
        <Label>Activité récente</Label>
        <Text style={{ color: t.violetVif, fontWeight: "600" }} onPress={() => router.push("/history")}>Tout voir</Text>
      </View>
      {recent.length === 0 ? <Text style={{ color: t.texte3 }}>{loading ? "Chargement…" : "Aucune opération."}</Text> : (
        <Glass style={{ paddingHorizontal: 16 }}>
          {recent.map((r, i) => (
            <View key={r.id} style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 13, borderBottomWidth: i < recent.length - 1 ? 1 : 0, borderColor: t.bord }}>
              <View style={{ width: 34, height: 34, borderRadius: 11, alignItems: "center", justifyContent: "center", backgroundColor: r.delta > 0 ? "rgba(52,211,153,0.14)" : "rgba(139,92,255,0.14)" }}>
                <Icon name={r.kind === "redeem" ? "gift" : r.delta > 0 ? "plus" : "minus"} size={16} color={r.delta > 0 ? t.succes : t.violetVif} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: t.texte, fontWeight: "600" }} numberOfLines={1}>{r.customer_name || "Client"}</Text>
                <Text style={{ color: t.texte3, fontSize: 12 }}>{KIND_LABEL[r.kind]} · {timeAgo(r.created_at)}</Text>
              </View>
              <Text style={{ color: r.delta > 0 ? t.succes : t.texte, fontWeight: "800" }}>{r.delta > 0 ? "+" : ""}{r.delta}</Text>
            </View>
          ))}
        </Glass>
      )}
    </Screen>
  );
}
