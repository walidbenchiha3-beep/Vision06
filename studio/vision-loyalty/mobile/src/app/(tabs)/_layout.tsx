import { Tabs, Redirect } from "expo-router";
import { Platform, StyleSheet, View } from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Icon, type IconName } from "@/components/Icon";
import { useTheme } from "@/lib/theme";
import { useSession } from "@/lib/session";

export default function TabsLayout() {
  const { t } = useTheme();
  const { session, ready } = useSession();
  if (ready && !session) return <Redirect href="/login" />;
  // eslint-disable-next-line react/display-name -- fabrique de rendus d'icônes pour la barre d'onglets
  const icon = (name: IconName) => ({ color: c, focused }: { color: unknown; focused: boolean }) => {
    const color = String(c);
    return name === "scan" ? (
      <LinearGradient colors={[t.violetVif, t.violetProfond]} style={{ width: 54, height: 54, borderRadius: 19, alignItems: "center", justifyContent: "center", marginTop: -18, shadowColor: t.violet, shadowOpacity: 0.6, shadowRadius: 14 }}>
        <Icon name="scan" color="#fff" size={26} />
      </LinearGradient>
    ) : <Icon name={name} color={color} size={23} stroke={focused ? 2.2 : 1.8} />;
  };
  return (
    <Tabs screenOptions={{
      headerShown: false, tabBarActiveTintColor: t.violetVif, tabBarInactiveTintColor: t.texte3,
      tabBarStyle: { position: "absolute", borderTopColor: t.bord, backgroundColor: Platform.OS === "android" ? t.bg2 : "transparent", height: 84, paddingTop: 8 },
      tabBarBackground: () => (Platform.OS === "android" ? <View style={[StyleSheet.absoluteFill, { backgroundColor: t.bg2 }]} /> : <BlurView intensity={40} tint={t.mode === "dark" ? "dark" : "light"} style={StyleSheet.absoluteFill} />),
      tabBarLabelStyle: { fontWeight: "600", fontSize: 11 },
    }}>
      <Tabs.Screen name="index" options={{ title: "Accueil", tabBarIcon: icon("home") }} />
      <Tabs.Screen name="customers" options={{ title: "Clients", tabBarIcon: icon("users") }} />
      <Tabs.Screen name="scan" options={{ title: "Scanner", tabBarIcon: icon("scan") }} />
      <Tabs.Screen name="card" options={{ title: "Carte", tabBarIcon: icon("card") }} />
      <Tabs.Screen name="more" options={{ title: "Plus", tabBarIcon: icon("grid") }} />
    </Tabs>
  );
}
