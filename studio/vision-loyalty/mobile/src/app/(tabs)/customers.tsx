import { useCallback, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Btn, Empty, Glass, Screen, tap } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { useSession } from "@/lib/session";
import type { Customer } from "@/lib/types";
import { useTheme } from "@/lib/theme";
import { timeAgo } from "@/lib/format";

export default function Customers() {
  const { t } = useTheme();
  const { api } = useSession();
  const [q, setQ] = useState("");
  const [list, setList] = useState<Customer[] | null>(null);
  const [seg, setSeg] = useState<"all" | "reward" | "vip" | "inactive">("all");
  const load = useCallback(() => { api.customers(q).then(setList).catch(() => setList([])); }, [api, q]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const [now] = useState(Date.now);
  const filtered = (list ?? []).filter((c) => seg === "all" || (seg === "vip" && c.vip) || (seg === "reward" && (c.card?.balance ?? 0) >= 10)
    || (seg === "inactive" && Date.parse(c.last_visit_at ?? c.created_at) < now - 30 * 86400000));

  return (
    <Screen title="Clients" subtitle={list ? `${list.length} client${list.length > 1 ? "s" : ""}` : " "}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 16, borderWidth: 1, borderColor: t.bord, backgroundColor: t.surface, paddingHorizontal: 14, marginBottom: 12 }}>
        <Icon name="users" size={18} color={t.texte3} />
        <TextInput value={q} onChangeText={setQ} onSubmitEditing={load} placeholder="Rechercher un client" placeholderTextColor={t.texte3} returnKeyType="search"
          style={{ flex: 1, minHeight: 50, color: t.texte, fontSize: 16 }} accessibilityLabel="Rechercher un client" />
      </View>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
        {([["all", "Tous"], ["reward", "Récompense dispo"], ["vip", "VIP"], ["inactive", "Inactifs 30 j"]] as const).map(([v, l]) => (
          <Pressable key={v} onPress={() => { tap(); setSeg(v); }} style={{ paddingHorizontal: 14, minHeight: 36, justifyContent: "center", borderRadius: 12, backgroundColor: seg === v ? t.violet : t.surface, borderWidth: 1, borderColor: seg === v ? t.violet : t.bord }}>
            <Text style={{ color: seg === v ? "#fff" : t.texte2, fontWeight: "600", fontSize: 13 }}>{l}</Text>
          </Pressable>
        ))}
      </View>
      {list && filtered.length === 0 ? (
        <Empty icon="users" title={list.length ? "Aucun résultat" : "Aucun client pour l'instant"} text={list.length ? "Modifiez la recherche ou le filtre." : "Vos clients s'inscrivent en scannant votre QR code d'inscription."}
          action={!list.length ? <Btn label="Mon QR code d'inscription" onPress={() => router.push("/qr")} /> : undefined} />
      ) : filtered.map((c, i) => (
        <Animated.View key={c.id} entering={FadeInDown.delay(Math.min(i, 10) * 30)}>
          <Glass onPress={() => router.push(`/customer/${c.id}`)} style={{ padding: 14, marginBottom: 10, flexDirection: "row", alignItems: "center", gap: 12 }}>
            <View style={{ width: 44, height: 44, borderRadius: 15, backgroundColor: "rgba(139,92,255,0.18)", alignItems: "center", justifyContent: "center" }}>
              <Text style={{ color: t.violetVif, fontWeight: "800", fontSize: 16 }}>{c.first_name[0]}{c.last_name[0]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: t.texte, fontWeight: "700", fontSize: 16 }} numberOfLines={1}>{c.first_name} {c.last_name} {c.vip ? "👑" : ""}</Text>
              <Text style={{ color: t.texte3, fontSize: 12 }}>{c.last_visit_at ? `Dernière visite ${timeAgo(c.last_visit_at)}` : `Inscrit ${timeAgo(c.created_at)}`}</Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={{ color: t.texte, fontWeight: "800", fontSize: 18 }}>{c.card?.balance ?? 0}</Text>
              <Text style={{ color: t.texte3, fontSize: 11 }}>points</Text>
            </View>
          </Glass>
        </Animated.View>
      ))}
    </Screen>
  );
}
