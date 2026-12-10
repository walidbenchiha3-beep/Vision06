import { useRef, useState } from "react";
import { FlatList, Text, useWindowDimensions, View } from "react-native";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Animated, { FadeIn } from "react-native-reanimated";
import { Backdrop, Btn } from "@/components/ui";
import { LoyaltyCard } from "@/components/LoyaltyCard";
import { Icon, type IconName } from "@/components/Icon";
import { useTheme, font } from "@/lib/theme";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { seedState } from "@/lib/demoApi";

const SLIDES: { icon: IconName; title: string; text: string }[] = [
  { icon: "card", title: "Votre carte de fidélité, dans le Wallet de vos clients", text: "Ils scannent votre QR code, saisissent leur nom et ajoutent la carte à Apple Wallet ou Google Wallet. Sans télécharger d'application." },
  { icon: "scan", title: "Un scan, des points", text: "Scannez la carte en caisse : points, récompenses et historique sont mis à jour instantanément, avec protection contre les doubles scans." },
  { icon: "chart", title: "Pilotez avec de vraies données", text: "Clients actifs, fréquence des visites, fidélisation : des statistiques calculées sur votre activité réelle." },
];

export default function Onboarding() {
  const { t } = useTheme();
  const { width } = useWindowDimensions();
  const ins = useSafeAreaInsets();
  const [i, setI] = useState(0);
  const ref = useRef<FlatList>(null);
  const demo = seedState().program;
  const finish = async (to: "/register" | "/login") => { await AsyncStorage.setItem("vl-onboarded", "1"); router.replace(to); };

  return (
    <View style={{ flex: 1, paddingTop: ins.top + 20, paddingBottom: ins.bottom + 20 }}>
      <Backdrop />
      <View style={{ height: Math.min(260, width * 0.72), justifyContent: "center", marginTop: 10 }}>
        <LoyaltyCard p={demo} balance={7} name="Sarah M." width={Math.min(340, width - 60)} />
      </View>
      <FlatList ref={ref} data={SLIDES} horizontal pagingEnabled showsHorizontalScrollIndicator={false} keyExtractor={(s) => s.title}
        onScroll={(e) => setI(Math.round(e.nativeEvent.contentOffset.x / width))} scrollEventThrottle={32}
        getItemLayout={(_, k) => ({ length: width, offset: width * k, index: k })}
        renderItem={({ item }) => (
          <Animated.View entering={FadeIn} style={{ width, paddingHorizontal: 28, paddingTop: 34 }}>
            <View style={{ width: 46, height: 46, borderRadius: 15, backgroundColor: "rgba(139,92,255,0.16)", alignItems: "center", justifyContent: "center" }}><Icon name={item.icon} color={t.violetVif} /></View>
            <Text style={[font.display, { color: t.texte, fontSize: 30, marginTop: 18, lineHeight: 34 }]}>{item.title}</Text>
            <Text style={{ color: t.texte2, fontSize: 16, lineHeight: 23, marginTop: 12 }}>{item.text}</Text>
          </Animated.View>
        )} />
      <View style={{ flexDirection: "row", justifyContent: "center", gap: 6, marginBottom: 20 }}>
        {SLIDES.map((_, k) => <View key={k} style={{ height: 6, width: k === i ? 22 : 6, borderRadius: 3, backgroundColor: k === i ? t.violet : t.bord }} />)}
      </View>
      <View style={{ paddingHorizontal: 24, gap: 10 }}>
        {i < SLIDES.length - 1 ? (
          <Btn label="Continuer" onPress={() => { ref.current?.scrollToIndex({ index: i + 1 }); setI(i + 1); }} />
        ) : (
          <Btn label="Créer mon compte commerçant" onPress={() => finish("/register")} />
        )}
        <Btn label="J'ai déjà un compte" variant="ghost" onPress={() => finish("/login")} />
      </View>
    </View>
  );
}
